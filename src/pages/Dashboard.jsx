
import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  PiggyBank,
  RefreshCw,
  ArrowRight,
  Receipt,
  Plus,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useDashboard } from "../hooks/useDashboard";
import { budgetService, formatMoney as formatFinanceMoney } from "../services/financeService";
import { useResource } from "../hooks/useResource";

const CHART_COLORS = [
  "#10B981",
  "#34D399",
  "#059669",
  "#6EE7B7",
  "#0F766E",
  "#A7F3D0",
  "#64748B",
];

const getCurrencyDigits = (currency = "INR") => {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits;
  } catch {
    return 2;
  }
};

const formatMoney = (minorUnits = 0, currency = "INR") => {
  const digits = getCurrencyDigits(currency);
  const divisor = 10 ** digits;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: digits,
  }).format((Number(minorUnits) || 0) / divisor);
};

const formatCompactMoney = (value, currency = "INR") => {
  const digits = getCurrencyDigits(currency);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format((Number(value) || 0) / 10 ** digits);
};

const formatMonth = (month) => {
  if (!month) return "";

  const [year, monthNumber] = String(month).split("-");

  return new Date(
    Number(year),
    Number(monthNumber) - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "short",
  });
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getTransactionType = (type) => {
  if (typeof type === "string") {
    const normalized = type.toLowerCase();

    if (normalized === "income") return "Income";
    if (normalized === "expense") return "Expense";
    if (normalized === "transfer") return "Transfer";
    if (normalized === "refund") return "Refund";
  }

  const types = {
    0: "Expense",
    1: "Income",
    2: "Transfer",
    3: "Refund",
  };

  return types[type] || "Transaction";
};

// Handles API responses wrapped in data objects.
const normalizeDashboard = (response) => {
  let result = response;

  for (let i = 0; i < 2; i++) {
    if (
      result &&
      result.data &&
      typeof result.data === "object" &&
      !Array.isArray(result.data)
    ) {
      result = result.data;
    } else {
      break;
    }
  }

  return result || null;
};

// Supports direct monthly entries and currency-grouped entries.
const normalizeMonthlyTrend = (trend, currency) => {
  if (!trend) return [];

  if (Array.isArray(trend)) {
    const grouped = trend.find(
      (item) =>
        item.currency === currency &&
        Array.isArray(item.months)
    );

    if (grouped) return grouped.months;

    const directEntries = trend.filter(
      (item) => item && item.month
    );

    return directEntries.filter(
      (item) => !item.currency || item.currency === currency
    );
  }

  if (Array.isArray(trend.months)) {
    return trend.months;
  }

  return [];
};

function SummaryCard({
  title,
  amount,
  description,
  icon: Icon,
  color,
}) {
  return (
    <div className="sw-card flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--sw-text-secondary)]">
          {title}
        </p>

        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          <Icon size={20} />
        </div>
      </div>

      <div>
        <h3 className="text-2xl font-bold tracking-tight text-[var(--sw-text)]">
          {amount}
        </h3>

        <p className="mt-1 text-xs text-[var(--sw-text-secondary)]">
          {description}
        </p>
      </div>
    </div>
  );
}

function SectionCard({ title, action, children }) {
  return (
    <section className="sw-card min-w-0 p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-[var(--sw-text)]">
          {title}
        </h2>

        {action}
      </div>

      {children}
    </section>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
      <div className="rounded-full bg-[var(--sw-bg)] p-4">
        <Receipt
          size={24}
          className="text-[var(--sw-text-secondary)]"
        />
      </div>

      <p className="text-sm text-[var(--sw-text-secondary)]">
        {message}
      </p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 p-5 md:p-6">
      <div className="h-12 w-64 animate-pulse rounded-xl bg-[var(--sw-border)]" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="sw-card h-36 animate-pulse"
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="sw-card h-80 animate-pulse" />
        <div className="sw-card h-80 animate-pulse" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const {
    dashboard: rawDashboard,
    loading,
    error,
    refreshDashboard,
  } = useDashboard();

  const dashboard = useMemo(
    () => normalizeDashboard(rawDashboard),
    [rawDashboard]
  );

  const currency = dashboard?.user?.baseCurrency || "INR";
  const budgetLoader = useCallback(() => budgetService.list(), []);
  const { data: budgetItems, loading: budgetsLoading, error: budgetsError } = useResource(budgetLoader, [budgetLoader]);
  const budgetLoader = useCallback(() => budgetService.list(), []);
  const { data: budgetItems, loading: budgetsLoading, error: budgetsError } = useResource(budgetLoader, [budgetLoader]);

  // Balance summary
  const balance = useMemo(() => {
    const balances =
      dashboard?.balances?.summary?.byCurrency ||
      dashboard?.balances?.byCurrency ||
      [];

    return balances.find(
      (item) => item.currency === currency
    );
  }, [dashboard, currency]);

  // Monthly trend
  const trendMonths = useMemo(
    () => normalizeMonthlyTrend(dashboard?.monthlyTrend, currency),
    [dashboard, currency]
  );

  const currentMonth = useMemo(() => {
    const now = new Date();
    const currentKey = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;

    return trendMonths.find((item) => item.month === currentKey);
  }, [trendMonths]);

  // Expense categories
  const categoryData = useMemo(() => {
    return (dashboard?.expenseByCategory || [])
      .filter(
        (item) =>
          item.currency === currency &&
          Number(item.netExpenseMinor) > 0
      )
      .sort(
        (a, b) =>
          b.netExpenseMinor - a.netExpenseMinor
      );
  }, [dashboard, currency]);

  // Chart data
  const chartData = useMemo(() => {
    const digits = getCurrencyDigits(currency);

    return trendMonths.map((item) => ({
      month: formatMonth(item.month),
      income:
        (Number(item.incomeMinor) || 0) / 10 ** digits,
      expenses:
        (Number(item.netExpensesMinor) || 0) / 10 ** digits,
    }));
  }, [trendMonths, currency]);

  const recentTransactions =
    dashboard?.recentTransactions || [];

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="sw-card flex flex-col items-center gap-4 p-10 text-center">
          <p className="font-medium text-red-500">
            {typeof error === "string"
              ? error
              : error.message || "Unable to load dashboard."}
          </p>

          <button
            onClick={refreshDashboard}
            className="sw-button-primary"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-6">
        <EmptyState message="Dashboard data is unavailable." />
        <div className="mt-4 flex justify-center">
          <button
            onClick={refreshDashboard}
            className="sw-button-primary"
          >
            <RefreshCw size={16} />
            Reload dashboard
          </button>
        </div>
      </div>
    );
  }

  const userName = dashboard.user?.name || "there";
  const firstName = userName.split(" ")[0];

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "morning"
      : hour < 17
        ? "afternoon"
        : "evening";

  return (
    <div className="space-y-6 p-5 md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--sw-text-secondary)]">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--sw-text)] md:text-3xl">
            Good {greeting}, {firstName}!
          </h1>

          <p className="mt-1 text-sm text-[var(--sw-text-secondary)]">
            Here's what's happening with your money.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={refreshDashboard}
            className="sw-button-secondary"
            title="Refresh dashboard"
          >
            <RefreshCw size={16} />
          </button>

          <button
            onClick={() => navigate("/transactions/new")}
            className="sw-button-primary"
          >
            <Plus size={17} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Financial summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Net Worth"
          amount={formatMoney(
            balance?.netWorthMinor ?? 0,
            currency
          )}
          description="Assets minus liabilities"
          icon={Wallet}
          color="#10B981"
        />

        <SummaryCard
          title="Monthly Income"
          amount={formatMoney(
            currentMonth?.incomeMinor ?? 0,
            currency
          )}
          description="Income received this month"
          icon={ArrowDownLeft}
          color="#10B981"
        />

        <SummaryCard
          title="Monthly Expenses"
          amount={formatMoney(
            currentMonth?.netExpensesMinor ?? 0,
            currency
          )}
          description="Expenses after refunds"
          icon={ArrowUpRight}
          color="#F87171"
        />

        <SummaryCard
          title="Net Savings"
          amount={formatMoney(
            currentMonth?.netSavingsMinor ?? 0,
            currency
          )}
          description="Income minus net expenses"
          icon={PiggyBank}
          color="#60A5FA"
        />
      </div>

      {/* Charts */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <SectionCard title="Income vs Expenses">
            {chartData.length === 0 ? (
              <EmptyState message="No spending trend available yet." />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    barGap={8}
                    margin={{
                      top: 10,
                      right: 8,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--sw-border)"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "var(--sw-text-secondary)",
                        fontSize: 12,
                      }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      width={75}
                      tick={{
                        fill: "var(--sw-text-secondary)",
                        fontSize: 11,
                      }}
                      tickFormatter={(value) =>
                        new Intl.NumberFormat("en-IN", {
                          notation: "compact",
                          maximumFractionDigits: 1,
                        }).format(value)
                      }
                    />

                    <Tooltip
                      contentStyle={{
                        background: "var(--sw-surface)",
                        border: "1px solid var(--sw-border)",
                        borderRadius: "12px",
                        color: "var(--sw-text)",
                      }}
                      formatter={(value) =>
                        formatMoney(
                          Math.round(
                            Number(value) *
                              10 ** getCurrencyDigits(currency)
                          ),
                          currency
                        )
                      }
                    />

                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10B981"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="expenses"
                      name="Expenses"
                      fill="#F87171"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="xl:col-span-2">
          <SectionCard title="Expense Breakdown">
            {categoryData.length === 0 ? (
              <EmptyState message="No expense categories available yet." />
            ) : (
              <>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="netExpenseMinor"
                        nameKey="categoryName"
                        innerRadius={62}
                        outerRadius={90}
                        paddingAngle={3}
                      >
                        {categoryData.map((item, index) => (
                          <Cell
                            key={`${item.categoryId}-${item.categorySource}`}
                            fill={
                              CHART_COLORS[
                                index % CHART_COLORS.length
                              ]
                            }
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        formatter={(value) =>
                          formatMoney(value, currency)
                        }
                        contentStyle={{
                          background: "var(--sw-surface)",
                          border: "1px solid var(--sw-border)",
                          borderRadius: "12px",
                          color: "var(--sw-text)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-3 space-y-3">
                  {categoryData.slice(0, 5).map((item, index) => (
                    <div
                      key={`${item.categoryId}-${item.categorySource}`}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              CHART_COLORS[
                                index % CHART_COLORS.length
                              ],
                          }}
                        />

                        <span className="truncate text-sm text-[var(--sw-text)]">
                          {item.categoryName}
                        </span>
                      </div>

                      <span className="shrink-0 text-sm font-medium text-[var(--sw-text)]">
                        {formatMoney(
                          item.netExpenseMinor,
                          currency
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </SectionCard>
        </div>
      </div>

      {/* Recent transactions */}
      <SectionCard
        title="Recent Transactions"
        action={
          <button
            onClick={() => navigate("/transactions")}
            className="flex items-center gap-1 text-sm font-medium text-[var(--sw-primary)]"
          >
            View all
            <ArrowRight size={15} />
          </button>
        }
      >
        {recentTransactions.length === 0 ? (
          <EmptyState message="No transactions yet. Add your first transaction to get started." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left">
              <thead>
                <tr className="border-b border-[var(--sw-border)] text-xs text-[var(--sw-text-secondary)]">
                  <th className="pb-3 font-medium">Transaction</th>
                  <th className="pb-3 font-medium">Account</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 text-right font-medium">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((transaction) => {
                  const type = getTransactionType(
                    transaction.type
                  );

                  const isIncome =
                    type === "Income" || type === "Refund";

                  return (
                    <tr
                      key={transaction.transactionId}
                      className="border-b border-[var(--sw-border)] last:border-0"
                    >
                      <td className="py-4">
                        <div className="font-medium text-[var(--sw-text)]">
                          {transaction.categoryName ||
                            transaction.note ||
                            type}
                        </div>

                        <div className="mt-1 text-xs text-[var(--sw-text-secondary)]">
                          {type}
                        </div>
                      </td>

                      <td className="py-4 text-sm text-[var(--sw-text-secondary)]">
                        {transaction.accounts
                          ?.map(
                            (account) => account.accountName
                          )
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </td>

                      <td className="py-4 text-sm text-[var(--sw-text-secondary)]">
                        {formatDate(transaction.date)}
                      </td>

                      <td
                        className={`py-4 text-right font-semibold ${
                          isIncome
                            ? "text-emerald-500"
                            : type === "Expense"
                              ? "text-red-400"
                              : "text-[var(--sw-text)]"
                        }`}
                      >
                        {type === "Income" ? "+" : ""}
                        {formatMoney(
                          transaction.amountMinor,
                          transaction.currency || currency
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Budget overview */}
      <SectionCard
        title="Budget Overview"
        action={
          <button
            onClick={() => navigate("/budgets")}
            className="flex items-center gap-1 text-sm font-medium text-[var(--sw-primary)]"
          >
            Manage budgets <ArrowRight size={15} />
          </button>
        }
      >
        {budgetsLoading ? (
          <p className="py-6 text-sm text-[var(--sw-text-secondary)]">Loading budget progress…</p>
        ) : budgetsError ? (
          <p className="py-6 text-sm text-red-500">{budgetsError}</p>
        ) : !budgetItems?.length ? (
          <div className="flex flex-col gap-3 rounded-xl bg-[var(--sw-bg)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-[var(--sw-text)]">Start planning your budget</p>
              <p className="mt-1 text-sm text-[var(--sw-text-secondary)]">Set monthly spending limits and track your expenses.</p>
            </div>
            <button onClick={() => navigate("/budgets")} className="sw-button-secondary w-fit">
              Create budget <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {budgetItems.slice(0, 4).map((budget) => {
              const usage = budget.usage || {};
              const percent = Math.max(0, Number(usage.percentageUsed) || 0);
              const remaining = Number(usage.remainingMinor) || 0;
              return (
                <div key={budget.budgetId}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium">{budget.budgetType === 0 ? "Overall budget" : "Category budget"}</span>
                    <span className="text-[var(--sw-text-secondary)]">
                      {formatFinanceMoney(usage.spentMinor || 0, budget.currency)} / {formatFinanceMoney(budget.amountMinor, budget.currency)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--sw-surface-secondary)" }}>
                    <div className="h-full rounded-full" style={{ width: `${Math.min(percent, 100)}%`, background: percent >= 100 ? "#dc6262" : percent >= 75 ? "#d97706" : "#059669" }} />
                  </div>
                  <p className={`mt-1 text-xs ${remaining < 0 ? "text-red-500" : "text-[var(--sw-text-secondary)]"}`}>
                    {percent.toFixed(0)}% used · {formatFinanceMoney(Math.abs(remaining), budget.currency)} {remaining < 0 ? "over limit" : "remaining"}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
