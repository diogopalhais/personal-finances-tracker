"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { AccountCard } from "@/components/accounts/account-card";
import { AccountForm } from "@/components/accounts/account-form";
import {
  getAccountsWithBalance,
  createAccount,
  updateAccount,
  deleteAccount,
} from "@/actions/accounts";
import { toast } from "sonner";
import type { Account } from "@/db/schema";

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<(Account & { balance: number })[]>(
    []
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editAccount, setEditAccount] = useState<Account | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loadAccounts = async () => {
    const data = await getAccountsWithBalance();
    setAccounts(data);
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleCreate = async (data: {
    name: string;
    type: string;
    currency: string;
    initialBalance: number;
    color: string;
    icon: string;
  }) => {
    await createAccount(data as Parameters<typeof createAccount>[0]);
    toast.success("Account created");
    loadAccounts();
  };

  const handleUpdate = async (data: {
    name: string;
    type: string;
    currency: string;
    initialBalance: number;
    color: string;
    icon: string;
  }) => {
    if (!editAccount) return;
    await updateAccount(editAccount.id, data as Parameters<typeof updateAccount>[1]);
    toast.success("Account updated");
    setEditAccount(null);
    loadAccounts();
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    await deleteAccount(deleteId);
    toast.success("Account deleted");
    setDeleteId(null);
    loadAccounts();
  };

  return (
    <div className="p-6 pt-20 lg:pt-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Accounts</h1>
          <p className="text-sm text-muted-foreground">
            Manage your financial accounts
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Account
        </Button>
      </div>

      {accounts.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border">
          <p className="text-muted-foreground">No accounts yet</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setFormOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add your first account
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
              onEdit={(a) => setEditAccount(a)}
              onDelete={(id) => setDeleteId(id)}
            />
          ))}
        </div>
      )}

      <AccountForm
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={handleCreate}
      />

      {editAccount && (
        <AccountForm
          open={true}
          onOpenChange={(open) => !open && setEditAccount(null)}
          account={editAccount}
          onSubmit={handleUpdate}
        />
      )}

      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this account and all its
              transactions. This action cannot be undone.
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
