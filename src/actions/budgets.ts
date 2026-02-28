"use server";

import { db } from "@/db";
import {
  budgets,
  categories,
  transactions,
  type NewBudget,
} from "@/db/schema";
import { eq, sql, and, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { initDb } from "@/db/init";

export async function getBudgets() {
  await initDb();
  return db
    .select({
      id: budgets.id,
      categoryId: budgets.categoryId,
      amount: budgets.amount,
      period: budgets.period,
      categoryName: categories.name,
      categoryColor: categories.color,
      categoryIcon: categories.icon,
    })
    .from(budgets)
    .leftJoin(categories, eq(budgets.categoryId, categories.id))
    .orderBy(categories.name);
}

export async function getBudgetsWithSpending(startDate: string, endDate: string) {
  await initDb();
  const allBudgets = await getBudgets();

  const result = await Promise.all(
    allBudgets.map(async (budget) => {
      const [spent] = await db
        .select({
          total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
        })
        .from(transactions)
        .where(
          and(
            eq(transactions.categoryId, budget.categoryId),
            eq(transactions.type, "expense"),
            gte(transactions.date, startDate),
            lte(transactions.date, endDate)
          )
        );
      return { ...budget, spent: spent?.total ?? 0 };
    })
  );

  return result;
}

export async function createBudget(
  data: Omit<NewBudget, "id" | "createdAt" | "updatedAt">
) {
  await db.insert(budgets).values(data);
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function updateBudget(
  id: number,
  data: Partial<Omit<NewBudget, "id" | "createdAt" | "updatedAt">>
) {
  await db
    .update(budgets)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(budgets.id, id));
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function deleteBudget(id: number) {
  await db.delete(budgets).where(eq(budgets.id, id));
  revalidatePath("/budgets");
  revalidatePath("/");
}
