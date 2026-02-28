"use client";

import { useEffect, useState, useCallback } from "react";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Wallet,
} from "lucide-react";
import { TopBar } from "@/components/layout/top-bar";
import { StatCard } from "@/components/dashboard/stat-card";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { CategoryChart } from "@/components/dashboard/category-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { BudgetOverview } from "@/components/dashboard/budget-overview";
import { getDashboardData, getMonthlyTrend } from "@/actions/dashboard";
import { getAccountsWithBalance } from "@/actions/accounts";
import { getRecentTransactions } from "@/actions/transactions";
import { getBudgetsWithSpending } from "@/actions/budgets";
import { formatCurrency, getMonthRange } from "@/lib/utils";

export default function DashboardPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [data, setData] = useState<{
    totalIncome: number;
    totalExpenses: number;
    netFlow: number;
    spendingByCategory: { name: string | null; color: string | null; total: number }[];
  }>({ totalIncome: 0, totalExpenses: 0, netFlow: 0, spendingByCategory: [] });
  const [netWorth, setNetWorth] = useState(0);
  const [trend, setTrend] = useState<
    { month: string; income: number; expenses: number }[]
  >([]);
  const [recent, setRecent] = useState<
    Awaited<ReturnType<typeof getRecentTransactions>>
  >([]);
  const [budgets, setBudgets] = useState<
    Awaited<ReturnType<typeof getBudgetsWithSpending>>
  >([]);

  const loadData = useCallback(async () => {
    const { start, end } = getMonthRange(currentMonth);
    const [dashData, accounts, trendData, recentTxns, budgetData] =
      await Promise.all([
        getDashboardData(start, end),
        getAccountsWithBalance(),
        getMonthlyTrend(6),
        getRecentTransactions(8),
        getBudgetsWithSpending(start, end),
      ]);

    setData(dashData);
    setNetWorth(accounts.reduce((sum, a) => sum + a.balance, 0));
    setTrend(trendData);
    setRecent(recentTxns);
    setBudgets(budgetData);
  }, [currentMonth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div>
      <TopBar
        title="Dashboard"
        currentMonth={currentMonth}
        onMonthChange={setCurrentMonth}
      />

      <div className="p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Net Worth"
            value={formatCurrency(netWorth)}
            icon={Wallet}
          />
          <StatCard
            title="Income"
            value={formatCurrency(data.totalIncome)}
            icon={TrendingUp}
          />
          <StatCard
            title="Expenses"
            value={formatCurrency(data.totalExpenses)}
            icon={TrendingDown}
          />
          <StatCard
            title="Net Flow"
            value={`${data.netFlow >= 0 ? "+" : ""}${formatCurrency(data.netFlow)}`}
            icon={Activity}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <MonthlyChart data={trend} />
          <CategoryChart data={data.spendingByCategory} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <RecentTransactions transactions={recent} />
          <BudgetOverview budgets={budgets} />
        </div>
      </div>
    </div>
  );
}
