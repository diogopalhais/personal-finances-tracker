"use server";

import { db } from "@/db";
import { accounts, transactions, type NewAccount } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { initDb } from "@/db/init";

export async function getAccounts() {
  await initDb();
  const allAccounts = await db.select().from(accounts).orderBy(accounts.name);
  return allAccounts;
}

export async function getAccountsWithBalance() {
  await initDb();
  const allAccounts = await db.select().from(accounts).orderBy(accounts.name);

  const balances = await Promise.all(
    allAccounts.map(async (account) => {
      const [income] = await db
        .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
        .from(transactions)
        .where(
          sql`${transactions.accountId} = ${account.id} AND ${transactions.type} = 'income'`
        );
      const [expense] = await db
        .select({ total: sql<number>`COALESCE(SUM(amount), 0)` })
        .from(transactions)
        .where(
          sql`${transactions.accountId} = ${account.id} AND ${transactions.type} = 'expense'`
        );
      const balance =
        account.initialBalance + (income?.total ?? 0) - (expense?.total ?? 0);
      return { ...account, balance };
    })
  );

  return balances;
}

export async function createAccount(data: Omit<NewAccount, "id" | "createdAt" | "updatedAt">) {
  await db.insert(accounts).values(data);
  revalidatePath("/accounts");
  revalidatePath("/");
}

export async function updateAccount(
  id: number,
  data: Partial<Omit<NewAccount, "id" | "createdAt" | "updatedAt">>
) {
  await db
    .update(accounts)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(accounts.id, id));
  revalidatePath("/accounts");
  revalidatePath("/");
}

export async function deleteAccount(id: number) {
  await db.delete(accounts).where(eq(accounts.id, id));
  revalidatePath("/accounts");
  revalidatePath("/");
}
