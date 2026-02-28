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
import { Repeat } from "lucide-react";
import { getAccounts } from "@/actions/accounts";
import { getCategories } from "@/actions/categories";
import { DynamicIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";
import type { Account, Category } from "@/db/schema";

export interface TransactionData {
  accountId: number;
  categoryId: number | null;
  amount: number;
  type: "income" | "expense";
  description: string;
  date: string;
  isRecurring: boolean;
  recurringInterval: "weekly" | "monthly" | "yearly" | null;
}

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: {
    id: number;
    accountId: number;
    categoryId: number | null;
    amount: number;
    type: string;
    description: string;
    date: string;
    isRecurring?: boolean | null;
    recurringInterval?: string | null;
  } | null;
  onSubmit: (data: TransactionData) => Promise<void>;
}

export function TransactionForm({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: TransactionFormProps) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<"income" | "expense">(
    (initialData?.type as "income" | "expense") ?? "expense"
  );
  const [accountId, setAccountId] = useState(
    initialData?.accountId?.toString() ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId?.toString() ?? ""
  );
  const [amount, setAmount] = useState(
    initialData ? (initialData.amount / 100).toFixed(2) : ""
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [date, setDate] = useState(
    initialData?.date ?? new Date().toISOString().split("T")[0]
  );
  const [isRecurring, setIsRecurring] = useState(
    initialData?.isRecurring ?? false
  );
  const [recurringInterval, setRecurringInterval] = useState<string>(
    initialData?.recurringInterval ?? "monthly"
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [accs, cats] = await Promise.all([
        getAccounts(),
        getCategories(),
      ]);
      setAccounts(accs);
      setCategories(cats);
      if (!accountId && accs.length > 0) {
        setAccountId(accs[0].id.toString());
      }
    };
    if (open) load();
  }, [open]);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        accountId: parseInt(accountId),
        categoryId: categoryId ? parseInt(categoryId) : null,
        amount: Math.round(parseFloat(amount) * 100),
        type,
        description,
        date,
        isRecurring,
        recurringInterval: isRecurring
          ? (recurringInterval as "weekly" | "monthly" | "yearly")
          : null,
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
            {initialData ? "Edit Transaction" : "New Transaction"}
          </DialogTitle>
          <DialogDescription>
            {initialData
              ? "Update transaction details."
              : "Record a new transaction."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === "expense" ? "default" : "outline"}
              className="flex-1"
              onClick={() => {
                setType("expense");
                setCategoryId("");
              }}
            >
              Expense
            </Button>
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              className="flex-1"
              onClick={() => {
                setType("income");
                setCategoryId("");
              }}
            >
              Income
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tx-amount">Amount</Label>
            <Input
              id="tx-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="text-lg tabular-nums"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tx-desc">Description</Label>
            <Input
              id="tx-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Supermarket"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tx-account">Account</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => (
                    <SelectItem key={a.id} value={a.id.toString()}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tx-category">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCategories.map((c) => (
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="tx-date">Date</Label>
            <Input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setIsRecurring(!isRecurring)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors cursor-pointer",
                isRecurring
                  ? "border-foreground/20 bg-secondary"
                  : "border-border hover:bg-secondary/50"
              )}
            >
              <Repeat className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">Recurring transaction</span>
              <div
                className={cn(
                  "h-4 w-7 rounded-full transition-colors relative",
                  isRecurring ? "bg-foreground" : "bg-muted"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 h-3 w-3 rounded-full transition-transform",
                    isRecurring
                      ? "translate-x-3.5 bg-background"
                      : "translate-x-0.5 bg-muted-foreground"
                  )}
                />
              </div>
            </button>
            {isRecurring && (
              <Select
                value={recurringInterval}
                onValueChange={setRecurringInterval}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Interval" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            )}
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
              disabled={loading || !amount || !accountId}
            >
              {loading
                ? "Saving..."
                : initialData
                  ? "Update"
                  : "Add Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
