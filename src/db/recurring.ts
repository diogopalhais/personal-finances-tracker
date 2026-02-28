import { db } from "./index";
import { transactions } from "./schema";
import { eq, and, sql, isNull } from "drizzle-orm";
import { addWeeks, addMonths, addYears, format, isBefore, startOfDay } from "date-fns";

function getNextDate(
  dateStr: string,
  interval: "weekly" | "monthly" | "yearly"
): Date {
  const date = new Date(dateStr + "T00:00:00");
  switch (interval) {
    case "weekly":
      return addWeeks(date, 1);
    case "monthly":
      return addMonths(date, 1);
    case "yearly":
      return addYears(date, 1);
  }
}

/**
 * Scans all recurring transactions and generates missing entries up to today.
 * Each generated entry stores recurringParentId pointing to the template.
 * The "latest" entry for a recurring chain is the one with the most recent date.
 */
export async function processRecurringTransactions() {
  const today = startOfDay(new Date());
  const todayStr = format(today, "yyyy-MM-dd");

  const recurringTemplates = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.isRecurring, true),
        isNull(transactions.recurringParentId)
      )
    );

  for (const template of recurringTemplates) {
    if (!template.recurringInterval) continue;

    const existingChildren = await db
      .select({ date: transactions.date })
      .from(transactions)
      .where(eq(transactions.recurringParentId, template.id))
      .orderBy(sql`${transactions.date} DESC`);

    const lastDate =
      existingChildren.length > 0
        ? existingChildren[0].date
        : template.date;

    let nextDate = getNextDate(
      lastDate,
      template.recurringInterval as "weekly" | "monthly" | "yearly"
    );

    const toInsert: {
      accountId: number;
      categoryId: number | null;
      amount: number;
      type: "income" | "expense" | "transfer";
      description: string;
      date: string;
      isRecurring: boolean;
      recurringInterval: "weekly" | "monthly" | "yearly" | null;
      recurringParentId: number;
    }[] = [];

    while (isBefore(nextDate, today) || format(nextDate, "yyyy-MM-dd") === todayStr) {
      toInsert.push({
        accountId: template.accountId,
        categoryId: template.categoryId,
        amount: template.amount,
        type: template.type as "income" | "expense" | "transfer",
        description: template.description,
        date: format(nextDate, "yyyy-MM-dd"),
        isRecurring: true,
        recurringInterval: template.recurringInterval as "weekly" | "monthly" | "yearly",
        recurringParentId: template.id,
      });

      nextDate = getNextDate(
        format(nextDate, "yyyy-MM-dd"),
        template.recurringInterval as "weekly" | "monthly" | "yearly"
      );
    }

    if (toInsert.length > 0) {
      await db.insert(transactions).values(toInsert);
    }
  }
}
