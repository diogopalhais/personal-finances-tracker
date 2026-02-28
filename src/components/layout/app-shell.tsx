"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { TransactionForm, type TransactionData } from "@/components/transactions/transaction-form";
import { createTransaction } from "@/actions/transactions";
import { Toaster } from "sonner";
import { toast } from "sonner";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [txnFormOpen, setTxnFormOpen] = useState(false);
  const router = useRouter();

  const handleCreateTransaction = async (data: TransactionData) => {
    await createTransaction(data);
    toast.success("Transaction added");
    router.refresh();
  };

  return (
    <div className="dark min-h-dvh bg-background text-foreground">
      <Sidebar onAddTransaction={() => setTxnFormOpen(true)} />
      <main className="lg:pl-64">
        <div className="min-h-dvh">{children}</div>
      </main>
      <TransactionForm
        open={txnFormOpen}
        onOpenChange={setTxnFormOpen}
        onSubmit={handleCreateTransaction}
      />
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "var(--card)",
            border: "1px solid var(--border)",
            color: "var(--foreground)",
          },
        }}
      />
    </div>
  );
}
