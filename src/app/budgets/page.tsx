"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BudgetForm } from "@/components/budgets/budget-form";
import {
  getBudgetsWithSpending,
  createBudget,
  updateBudget,
  deleteBudget,
} from "@/actions/budgets";
import { DynamicIcon } from "@/lib/icons";
import { formatCurrency, getMonthRange } from "@/lib/utils";
import { toast } from "sonner";

type BudgetRow = Awaited<ReturnType<typeof getBudgetsWithSpending>>[number];

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<BudgetRow[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editBudget, setEditBudget] = useState<BudgetRow | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loadBudgets = async () => {
    const { start, end } = getMonthRange();
    const data = await getBudgetsWithSpending(start, end);
    setBudgets(data);
  };

  useEffect(() => {
    loadBudgets();
  }, []);

  const handleCreate = async (data: {
    categoryId: number;
    amount: number;
    period: "monthly" | "weekly" | "yearly";
  }) => {
    await createBudget(data);
    toast.success("Budget created");
    loadBudgets();
  };

  const handleUpdate = async (data: {
    categoryId: number;
    amount: number;
    period: "monthly" | "weekly" | "yearly";
  }) => {
    if (!editBudget) return;
    await updateBudget(editBudget.id, data);
    toast.success("Budget updated");
    setEditBudget(null);
    loadBudgets();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteBudget(deleteId);
    toast.success("Budget deleted");
    setDeleteId(null);
    loadBudgets();
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return "bg-destructive";
    if (percentage >= 80) return "bg-foreground/60";
    return "bg-foreground/30";
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  return (
    <div className="p-6 pt-20 lg:pt-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Budgets</h1>
          <p className="text-sm text-muted-foreground">
            Set spending limits and track your progress
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Budget
        </Button>
      </div>

      {budgets.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-muted-foreground">
                Overall Budget Usage
              </p>
              <p className="text-sm tabular-nums">
                <span className={totalPercentage >= 100 ? "text-destructive" : "text-foreground"}>
                  {formatCurrency(totalSpent)}
                </span>
                {" / "}
                {formatCurrency(totalBudget)}
              </p>
            </div>
            <Progress
              value={Math.min(totalPercentage, 100)}
              indicatorClassName={getProgressColor(totalPercentage)}
              className="h-3"
            />
            <p className="mt-2 text-xs text-muted-foreground tabular-nums">
              {totalPercentage.toFixed(0)}% used
            </p>
          </CardContent>
        </Card>
      )}

      {budgets.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border">
          <p className="text-muted-foreground">No budgets set</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setFormOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Set your first budget
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => {
            const percentage =
              budget.amount > 0
                ? (budget.spent / budget.amount) * 100
                : 0;
            const remaining = budget.amount - budget.spent;
            return (
              <Card key={budget.id} className="group relative">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor:
                          (budget.categoryColor ?? "#64748b") + "20",
                      }}
                    >
                      <DynamicIcon
                        name={budget.categoryIcon ?? "tag"}
                        className="h-4 w-4"
                      />
                    </div>
                    <div>
                      <CardTitle className="text-sm">
                        {budget.categoryName}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground capitalize">
                        {budget.period}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setEditBudget(budget)}
                      aria-label={`Edit ${budget.categoryName} budget`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(budget.id)}
                      aria-label={`Delete ${budget.categoryName} budget`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-lg font-semibold tabular-nums">
                      {formatCurrency(budget.spent)}
                    </span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      / {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <Progress
                    value={Math.min(percentage, 100)}
                    indicatorClassName={getProgressColor(percentage)}
                  />
                  <p
                    className={`mt-2 text-xs tabular-nums ${remaining < 0 ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    {remaining >= 0
                      ? `${formatCurrency(remaining)} remaining`
                      : `${formatCurrency(Math.abs(remaining))} over budget`}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <BudgetForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
      />

      {editBudget && (
        <BudgetForm
          open={true}
          onOpenChange={(open) => !open && setEditBudget(null)}
          initialData={editBudget}
          onSubmit={handleUpdate}
        />
      )}

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete budget?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the spending limit for this category.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
