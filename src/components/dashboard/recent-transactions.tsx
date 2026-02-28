import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DynamicIcon } from "@/lib/icons";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, Repeat } from "lucide-react";
import Link from "next/link";

interface RecentTransactionsProps {
  transactions: {
    id: number;
    amount: number;
    type: string;
    description: string;
    date: string;
    isRecurring: boolean;
    recurringInterval: string | null;
    accountName: string | null;
    categoryName: string | null;
    categoryColor: string | null;
    categoryIcon: string | null;
  }[];
}

export function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Transactions</CardTitle>
        <Link
          href="/transactions"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No transactions yet.
          </p>
        ) : (
          <div className="space-y-1">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                    style={{
                      backgroundColor:
                        (txn.categoryColor ?? "#52525b") + "20",
                    }}
                  >
                    {txn.categoryIcon ? (
                      <DynamicIcon
                        name={txn.categoryIcon}
                        className="h-4 w-4"
                      />
                    ) : txn.type === "income" ? (
                      <ArrowDownRight className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium truncate max-w-[140px]">
                        {txn.description || txn.categoryName || "Uncategorized"}
                      </p>
                      {txn.isRecurring && (
                        <Repeat className="h-3 w-3 text-muted-foreground shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(txn.date)}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-medium tabular-nums">
                  {txn.type === "income" ? "+" : "-"}
                  {formatCurrency(txn.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
