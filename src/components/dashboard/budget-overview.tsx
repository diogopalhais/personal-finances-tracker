import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DynamicIcon } from "@/lib/icons";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

interface BudgetOverviewProps {
  budgets: {
    id: number;
    categoryName: string | null;
    categoryColor: string | null;
    categoryIcon: string | null;
    amount: number;
    spent: number;
  }[];
}

export function BudgetOverview({ budgets }: BudgetOverviewProps) {
  const getColor = (pct: number) => {
    if (pct >= 100) return "bg-destructive";
    if (pct >= 80) return "bg-foreground/60";
    return "bg-foreground/30";
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Budget Progress</CardTitle>
        <Link
          href="/budgets"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Manage
        </Link>
      </CardHeader>
      <CardContent>
        {budgets.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No budgets set.{" "}
            <Link href="/budgets" className="text-foreground hover:underline">
              Create one
            </Link>
          </p>
        ) : (
          <div className="space-y-4">
            {budgets.slice(0, 5).map((budget) => {
              const pct =
                budget.amount > 0
                  ? (budget.spent / budget.amount) * 100
                  : 0;
              return (
                <div key={budget.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <DynamicIcon
                        name={budget.categoryIcon ?? "tag"}
                        className="h-3.5 w-3.5 text-muted-foreground"
                      />
                      <span className="text-xs font-medium">
                        {budget.categoryName}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {formatCurrency(budget.spent)} /{" "}
                      {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(pct, 100)}
                    indicatorClassName={getColor(pct)}
                    className="h-1.5"
                  />
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
