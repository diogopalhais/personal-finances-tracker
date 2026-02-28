"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { getCategoriesByType } from "@/actions/categories";
import { DynamicIcon } from "@/lib/icons";
import type { Category } from "@/db/schema";

interface BudgetFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: {
    id: number;
    categoryId: number;
    amount: number;
    period: string;
  } | null;
  onSubmit: (data: {
    categoryId: number;
    amount: number;
    period: "monthly" | "weekly" | "yearly";
  }) => Promise<void>;
}

export function BudgetForm({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: BudgetFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId?.toString() ?? ""
  );
  const [amount, setAmount] = useState(
    initialData ? (initialData.amount / 100).toFixed(2) : ""
  );
  const [period, setPeriod] = useState<"monthly" | "weekly" | "yearly">(
    (initialData?.period as "monthly" | "weekly" | "yearly") ?? "monthly"
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      getCategoriesByType("expense").then(setCategories);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        categoryId: parseInt(categoryId),
        amount: Math.round(parseFloat(amount) * 100),
        period,
      });
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Edit Budget" : "New Budget"}
          </DialogTitle>
          <DialogDescription>
            Set a spending limit for a category.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget-cat">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="Select expense category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>
                    <span className="flex items-center gap-2">
                      <DynamicIcon name={c.icon} className="h-3.5 w-3.5" />
                      {c.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-amount">Budget Amount</Label>
            <Input
              id="budget-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="tabular-nums"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-period">Period</Label>
            <Select
              value={period}
              onValueChange={(v) =>
                setPeriod(v as "monthly" | "weekly" | "yearly")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !categoryId || !amount}
            >
              {loading ? "Saving..." : initialData ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
