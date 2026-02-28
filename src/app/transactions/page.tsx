"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  Repeat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { TransactionForm } from "@/components/transactions/transaction-form";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "@/actions/transactions";
import { getAccounts } from "@/actions/accounts";
import { getCategories } from "@/actions/categories";
import { DynamicIcon } from "@/lib/icons";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { Account, Category } from "@/db/schema";

type TransactionRow = Awaited<ReturnType<typeof getTransactions>>[number];

export default function TransactionsPage() {
  const [txns, setTxns] = useState<TransactionRow[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editTxn, setEditTxn] = useState<TransactionRow | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filterAccount, setFilterAccount] = useState("all");
  const [filterType, setFilterType] = useState("all");

  const loadData = useCallback(async () => {
    const filters: Parameters<typeof getTransactions>[0] = {};
    if (search) filters.search = search;
    if (filterAccount !== "all")
      filters.accountId = parseInt(filterAccount);
    if (filterType !== "all")
      filters.type = filterType as "income" | "expense";

    const [data, accs, cats] = await Promise.all([
      getTransactions(filters),
      getAccounts(),
      getCategories(),
    ]);
    setTxns(data);
    setAccounts(accs);
    setCategories(cats);
  }, [search, filterAccount, filterType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (data: {
    accountId: number;
    categoryId: number | null;
    amount: number;
    type: "income" | "expense";
    description: string;
    date: string;
    isRecurring: boolean;
    recurringInterval: "weekly" | "monthly" | "yearly" | null;
  }) => {
    await createTransaction(data);
    toast.success("Transaction added");
    loadData();
  };

  const handleUpdate = async (data: {
    accountId: number;
    categoryId: number | null;
    amount: number;
    type: "income" | "expense";
    description: string;
    date: string;
    isRecurring: boolean;
    recurringInterval: "weekly" | "monthly" | "yearly" | null;
  }) => {
    if (!editTxn) return;
    await updateTransaction(editTxn.id, data);
    toast.success("Transaction updated");
    setEditTxn(null);
    loadData();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteTransaction(deleteId);
    toast.success("Transaction deleted");
    setDeleteId(null);
    loadData();
  };

  return (
    <div className="p-6 pt-20 lg:pt-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Transactions</h1>
          <p className="text-sm text-muted-foreground">
            View and manage all your transactions
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Transaction
        </Button>
      </div>

      <Card className="mb-4">
        <CardContent className="flex flex-wrap gap-3 p-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterAccount} onValueChange={setFilterAccount}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Account" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={a.id.toString()}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {txns.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border">
          <p className="text-muted-foreground">No transactions found</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setFormOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add your first transaction
          </Button>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {txns.map((txn) => (
                <div
                  key={txn.id}
                  className="group flex items-center justify-between px-4 py-3 hover:bg-secondary/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg shrink-0"
                      style={{
                        backgroundColor:
                          (txn.categoryColor ?? "#64748b") + "20",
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
                        <p className="text-sm font-medium">
                          {txn.description || txn.categoryName || "Uncategorized"}
                        </p>
                        {txn.isRecurring && (
                          <Repeat className="h-3 w-3 text-muted-foreground shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {txn.accountName}
                        {txn.categoryName && ` · ${txn.categoryName}`}
                        {txn.isRecurring && txn.recurringInterval && ` · ${txn.recurringInterval}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-medium tabular-nums">
                        {txn.type === "income" ? "+" : "-"}
                        {formatCurrency(txn.amount)}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {formatDate(txn.date)}
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setEditTxn(txn)}
                        aria-label="Edit transaction"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(txn.id)}
                        aria-label="Delete transaction"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <TransactionForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
      />

      {editTxn && (
        <TransactionForm
          open={true}
          onOpenChange={(open) => !open && setEditTxn(null)}
          initialData={editTxn}
          onSubmit={handleUpdate}
        />
      )}

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this transaction. This action cannot
              be undone.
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
