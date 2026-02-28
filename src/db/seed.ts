import { db } from "./index";
import { categories, accounts } from "./schema";
import { count } from "drizzle-orm";

const defaultExpenseCategories = [
  { name: "Housing", color: "#e5e5e5", icon: "home" },
  { name: "Food & Groceries", color: "#a1a1aa", icon: "shopping-cart" },
  { name: "Transport", color: "#d4d4d8", icon: "car" },
  { name: "Health", color: "#71717a", icon: "heart-pulse" },
  { name: "Entertainment", color: "#a3a3a3", icon: "gamepad-2" },
  { name: "Subscriptions", color: "#9ca3af", icon: "repeat" },
  { name: "Shopping", color: "#78716c", icon: "shopping-bag" },
  { name: "Education", color: "#6b7280", icon: "graduation-cap" },
  { name: "Utilities", color: "#d6d3d1", icon: "zap" },
  { name: "Insurance", color: "#52525b", icon: "shield" },
  { name: "Personal", color: "#fafafa", icon: "user" },
  { name: "Other", color: "#3f3f46", icon: "more-horizontal" },
];

const defaultIncomeCategories = [
  { name: "Salary", color: "#e5e5e5", icon: "briefcase" },
  { name: "Freelance", color: "#a1a1aa", icon: "laptop" },
  { name: "Investments", color: "#d4d4d8", icon: "trending-up" },
  { name: "Dividends", color: "#71717a", icon: "coins" },
  { name: "Other Income", color: "#52525b", icon: "plus-circle" },
];

export async function seed() {
  const [result] = await db.select({ value: count() }).from(categories);
  if (result.value > 0) return;

  await db.insert(categories).values(
    defaultExpenseCategories.map((c) => ({ ...c, type: "expense" as const }))
  );

  await db.insert(categories).values(
    defaultIncomeCategories.map((c) => ({ ...c, type: "income" as const }))
  );

  const [accountCount] = await db.select({ value: count() }).from(accounts);
  if (accountCount.value === 0) {
    await db.insert(accounts).values({
      name: "Main Account",
      type: "checking",
      currency: "EUR",
      initialBalance: 0,
      color: "#e5e5e5",
      icon: "wallet",
    });
  }
}
