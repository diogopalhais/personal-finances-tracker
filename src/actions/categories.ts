"use server";

import { db } from "@/db";
import { categories, type NewCategory } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { initDb } from "@/db/init";

export async function getCategories() {
  await initDb();
  return db.select().from(categories).orderBy(categories.type, categories.name);
}

export async function getCategoriesByType(type: "income" | "expense") {
  await initDb();
  return db
    .select()
    .from(categories)
    .where(eq(categories.type, type))
    .orderBy(categories.name);
}

export async function createCategory(
  data: Omit<NewCategory, "id" | "createdAt">
) {
  await db.insert(categories).values(data);
  revalidatePath("/categories");
  revalidatePath("/transactions");
}

export async function updateCategory(
  id: number,
  data: Partial<Omit<NewCategory, "id" | "createdAt">>
) {
  await db.update(categories).set(data).where(eq(categories.id, id));
  revalidatePath("/categories");
  revalidatePath("/transactions");
}

export async function deleteCategory(id: number) {
  await db.delete(categories).where(eq(categories.id, id));
  revalidatePath("/categories");
  revalidatePath("/transactions");
}
