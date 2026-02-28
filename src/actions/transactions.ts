"use server";

import { db } from "@/db";
import {
  transactions,
  accounts,
  categories,
  type NewTransaction,
} from "@/db/schema";
import { eq, sql, and, gte, lte, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { initDb, ensureRecurring } from "@/db/init";

export async function getTransactions(filters?: {
  accountId?: number;
  categoryId?: number;
  type?: "income" | "expense";
  startDate?: string;
  endDate?: string;
  search?: string;
}) {
  await initDb();
  await ensureRecurring();
  const conditions = [];

  if (filters?.accountId) {
    conditions.push(eq(transactions.accountId, filters.accountId));
  }
  if (filters?.categoryId) {
    conditions.push(eq(transactions.categoryId, filters.categoryId));
  }
  if (filters?.type) {
    conditions.push(eq(transactions.type, filters.type));
  }
  if (filters?.startDate) {
    conditions.push(gte(transactions.date, filters.startDate));
  }
  if (filters?.endDate) {
    conditions.push(lte(transactions.date, filters.endDate));
  }
  if (filters?.search) {
    conditions.push(
      sql`${transactions.description} LIKE ${"%" + filters.search + "%"}`
    );
  }

  const result = await db
    .select({
      id: transactions.id,
      accountId: transactions.accountId,
      categoryId: transactions.categoryId,
      amount: transactions.amount,
      type: transactions.type,
      description: transactions.description,
      date: transactions.date,
      isRecurring: transactions.isRecurring,
      recurringInterval: transactions.recurringInterval,
      recurringParentId: transactions.recurringParentId,
      createdAt: transactions.createdAt,
      updatedAt: transactions.updatedAt,
      accountName: accounts.name,
      accountColor: accounts.color,
      categoryName: categories.name,
      categoryColor: categories.color,
      categoryIcon: categories.icon,
    })
    .from(transactions)
    .leftJoin(accounts, eq(transactions.accountId, accounts.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(transactions.date), desc(transactions.id));

  return result;
}

export async function createTransaction(
  data: Omit<NewTransaction, "id" | "createdAt" | "updatedAt">
) {
  await db.insert(transactions).values(data);
  revalidatePath("/transactions");
  revalidatePath("/accounts");
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function updateTransaction(
  id: number,
  data: Partial<Omit<NewTransaction, "id" | "createdAt" | "updatedAt">>
) {
  await db
    .update(transactions)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(transactions.id, id));

  // If this is a recurring template, update future children that haven't passed yet
  const [txn] = await db
    .select({
      isRecurring: transactions.isRecurring,
      recurringParentId: transactions.recurringParentId,
    })
    .from(transactions)
    .where(eq(transactions.id, id));

  if (txn?.isRecurring && !txn.recurringParentId) {
    const today = new Date().toISOString().split("T")[0];
    const { isRecurring, recurringInterval, ...childUpdates } = data;
    if (Object.keys(childUpdates).length > 0) {
      await db
        .update(transactions)
        .set({ ...childUpdates, updatedAt: new Date().toISOString() })
        .where(
          and(
            eq(transactions.recurringParentId, id),
            gte(transactions.date, today)
          )
        );
    }
  }

  revalidatePath("/transactions");
  revalidatePath("/accounts");
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function deleteTransaction(id: number) {
  const [txn] = await db
    .select({
      isRecurring: transactions.isRecurring,
      recurringParentId: transactions.recurringParentId,
    })
    .from(transactions)
    .where(eq(transactions.id, id));

  if (txn?.isRecurring && !txn.recurringParentId) {
    // Deleting a recurring template: remove all generated children too
    await db
      .delete(transactions)
      .where(eq(transactions.recurringParentId, id));
  }

  await db.delete(transactions).where(eq(transactions.id, id));
  revalidatePath("/transactions");
  revalidatePath("/accounts");
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function stopRecurring(id: number) {
  await db
    .update(transactions)
    .set({
      isRecurring: false,
      recurringInterval: null,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(transactions.id, id));
  revalidatePath("/transactions");
  revalidatePath("/");
}

export async function getRecentTransactions(limit = 10) {
  await initDb();
  await ensureRecurring();
  return db
    .select({
      id: transactions.id,
      amount: transactions.amount,
      type: transactions.type,
      description: transactions.description,
      date: transactions.date,
      isRecurring: transactions.isRecurring,
      recurringInterval: transactions.recurringInterval,
      recurringParentId: transactions.recurringParentId,
      accountName: accounts.name,
      categoryName: categories.name,
      categoryColor: categories.color,
      categoryIcon: categories.icon,
    })
    .from(transactions)
    .leftJoin(accounts, eq(transactions.accountId, accounts.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .orderBy(desc(transactions.date), desc(transactions.id))
    .limit(limit);
}
