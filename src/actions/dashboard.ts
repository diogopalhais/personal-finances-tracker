"use server";

import { db } from "@/db";
import { transactions, categories, accounts } from "@/db/schema";
import { sql, eq, and, gte, lte, desc } from "drizzle-orm";
import { initDb, ensureRecurring } from "@/db/init";

export async function getDashboardData(startDate: string, endDate: string) {
  await initDb();
  await ensureRecurring();

  const [totalIncome] = await db
    .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
    .from(transactions)
    .where(
      and(
        eq(transactions.type, "income"),
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    );

  const [totalExpenses] = await db
    .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
    .from(transactions)
    .where(
      and(
        eq(transactions.type, "expense"),
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    );

  const spendingByCategory = await db
    .select({
      name: categories.name,
      color: categories.color,
      total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.type, "expense"),
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    )
    .groupBy(categories.name, categories.color)
    .orderBy(sql`COALESCE(SUM(${transactions.amount}), 0) DESC`);

  return {
    totalIncome: totalIncome?.total ?? 0,
    totalExpenses: totalExpenses?.total ?? 0,
    netFlow: (totalIncome?.total ?? 0) - (totalExpenses?.total ?? 0),
    spendingByCategory,
  };
}

export async function getMonthlyTrend(months: number = 6) {
  await initDb();
  const results = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = date.toISOString().split("T")[0];
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    const [income] = await db
      .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
      .from(transactions)
      .where(
        and(
          eq(transactions.type, "income"),
          gte(transactions.date, start),
          lte(transactions.date, end)
        )
      );

    const [expense] = await db
      .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
      .from(transactions)
      .where(
        and(
          eq(transactions.type, "expense"),
          gte(transactions.date, start),
          lte(transactions.date, end)
        )
      );

    const monthLabel = date.toLocaleDateString("en-US", {
      month: "short",
    });

    results.push({
      month: monthLabel,
      income: (income?.total ?? 0) / 100,
      expenses: (expense?.total ?? 0) / 100,
    });
  }

  return results;
}
