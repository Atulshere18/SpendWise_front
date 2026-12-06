import { useCallback, useMemo, useState } from "react";
import {
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Wallet,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  analyticsService,
  accountService,
  formatMoney,
  currencyDigits,
} from "../services/financeService";
import {
  PageHeader,
  SelectField,
  StateBlock,
} from "../components/ui/FinanceUI";
import { useResource } from "../hooks/useResource";

const CHART_COLORS = [
  "#0F9B6C",
  "#4DBB91",
  "#72CBA9",
  "#93A8A0",
  "#E1A75C",
  "#E4777C",
  "#6486C5",
];

const toLocalDate = (value) => {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
};

const formatTrendLabel = (value, period) => {
  const date = toLocalDate(value);

  if (period === "week") {
    return date.toLocaleDateString("en-IN", { weekday: "short" });
  }

  if (period === "month") {
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }

  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });
};

const formatTrendTooltipDate = (value) =>
  toLocalDate(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const formatMajorCurrency = (value, currency) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: currencyDigits(currency),
  }).format(Number(value) || 0);

const formatCompactCurrency = (value, currency) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);

function MetricCard({ title, value, icon: Icon, tone, detail }) {
  return (
    <article className="sw-card min-w-0 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium sw-text-muted">{title}</p>
        {Icon && (
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
            style={{
              color: tone || "var(--sw-primary)",
              background: "var(--sw-primary-soft)",
            }}
          >
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="mt-3 break-words text-[clamp(19px,2vw,24px)] font-bold tracking-[-0.04em] tabular-nums">
        {value}
      </p>
      {detail && <p className="mt-1 text-[11px] sw-text-muted">{detail}</p>}
    </article>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="sw-card min-w-0 overflow-hidden p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="text-[14px] font-bold tracking-[-0.02em]">{title}</h2>
        {subtitle && <p className="mt-1 text-[11px] sw-text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Analytics() {
  const [filters, setFilters] = useState({
    period: "month",
    currency: "INR",
  });

  const loader = useCallback(
    () => analyticsService.get(filters),
    [filters]
  );
  const { data, loading, error, reload } = useResource(loader);

  const accountLoader = useCallback(
    async () => (await accountService.list()).accounts || [],
    []
  );
  const accounts = useResource(accountLoader);

  const currencies = useMemo(
    () => [...new Set((accounts.data || []).map((account) => account.currency))],
    [accounts.data]
  );

  const summary = data?.summary || {};
  const trends = data?.spendingTrends || [];
  const categories = data?.categoryBreakdown || [];

  const chart = useMemo(() => {
    const divisor = 10 ** currencyDigits(filters.currency);

    return trends.map((item) => ({
      rawDate: item.date,
      label: formatTrendLabel(item.date, filters.period),
      income: (Number(item.incomeMinor) || 0) / divisor,
      expenses: (Number(item.netExpensesMinor) || 0) / divisor,
    }));
  }, [trends, filters.currency, filters.period]);

  const breakdown = useMemo(
    () =>
      categories
        .filter((item) => Number(item.netExpensesMinor) > 0)
        .sort((a, b) => Number(b.netExpensesMinor) - Number(a.netExpensesMinor))
        .map((item) => ({
          ...item,
          name: item.categoryName || "Category",
        })),
    [categories]
  );

  const hasTrendActivity = chart.some(
    (item) => item.income > 0 || item.expenses > 0
  );

  const totalSpend = Number(summary.netExpensesMinor) || 0;
  const range = data?.dateRange;
  const tickInterval = Math.max(0, Math.ceil(chart.length / 7) - 1);

  return (
    <div className="sw-page-stack">
      <PageHeader
        title="Analytics"
        description="Understand your cash flow, spending patterns and savings performance."
        action={
          <button
            type="button"
            className="sw-button-secondary"
            onClick={reload}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      <section className="sw-card grid min-w-0 gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <SelectField
          label="Reporting period"
          value={filters.period}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              period: event.target.value,
            }))
          }
        >
          <option value="week">This week</option>
          <option value="month">This month</option>
          <option value="3months">Last 3 months</option>
          <option value="year">This year</option>
        </SelectField>

        <SelectField
          label="Currency"
          value={filters.currency}
          onChange={(event) =>
            setFilters((current) => ({
              ...current,
              currency: event.target.value,
            }))
          }
        >
          {(currencies.length ? currencies : ["INR"]).map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </SelectField>
      </section>

      {range && (
        <p className="text-[11px] sw-text-muted">
          Reporting period: {new Date(range.startDate).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}{" "}
          –{" "}
          {new Date(range.endDate).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
      )}

      <StateBlock loading={loading} error={error} onRetry={reload} />

      {!loading && !error && data && (
        <>
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Income"
              value={formatMoney(summary.totalIncomeMinor, filters.currency)}
              icon={TrendingUp}
              tone="#0F9B6C"
            />
            <MetricCard
              title="Expenses after refunds"
              value={formatMoney(summary.netExpensesMinor, filters.currency)}
              icon={TrendingDown}
              tone="#E4777C"
            />
            <MetricCard
              title="Net savings"
              value={formatMoney(summary.netSavingsMinor, filters.currency)}
              icon={Wallet}
              tone="#6486C5"
            />
            <MetricCard
              title="Savings rate"
              value={`${Number(summary.savingsRate || 0).toFixed(1)}%`}
              icon={ChartNoAxesCombined}
              detail={`${Number(summary.transactionCount) || 0} transactions`}
              tone="#B7791F"
            />
          </div>

          <div className="grid min-w-0 gap-5 xl:grid-cols-5">
            <div className="min-w-0 xl:col-span-3">
              <ChartCard
                title="Income vs expenses"
                subtitle="Daily or monthly cash flow for the selected period"
              >
                {!hasTrendActivity ? (
                  <StateBlock empty="No income or expense activity in this period yet." />
                ) : (
                  <div className="sw-chart-frame h-[310px] w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chart}
                        barCategoryGap={chart.length > 15 ? "14%" : "24%"}
                        margin={{ top: 12, right: 12, left: 4, bottom: 8 }}
                      >
                        <CartesianGrid
                          vertical={false}
                          stroke="var(--sw-border)"
                          strokeDasharray="3 5"
                        />
                        <XAxis
                          dataKey="label"
                          axisLine={false}
                          tickLine={false}
                          tickMargin={10}
                          interval={tickInterval}
                          minTickGap={14}
                          tick={{
                            fill: "var(--sw-text-secondary)",
                            fontSize: 10,
                          }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          width={72}
                          tickMargin={8}
                          tickCount={5}
                          tick={{
                            fill: "var(--sw-text-secondary)",
                            fontSize: 10,
                          }}
                          tickFormatter={(value) =>
                            formatCompactCurrency(value, filters.currency)
                          }
                        />
                        <Tooltip
                          cursor={{
                            fill: "var(--sw-surface-tertiary)",
                            opacity: 0.5,
                          }}
                          labelFormatter={(label, payload) =>
                            payload?.[0]?.payload?.rawDate
                              ? formatTrendTooltipDate(payload[0].payload.rawDate)
                              : label
                          }
                          formatter={(value, name) => [
                            formatMajorCurrency(value, filters.currency),
                            name,
                          ]}
                          contentStyle={{
                            background: "var(--sw-surface)",
                            border: "1px solid var(--sw-border)",
                            borderRadius: "12px",
                            color: "var(--sw-text)",
                            boxShadow: "var(--sw-shadow-raised)",
                            fontSize: 12,
                          }}
                        />
                        <Legend
                          verticalAlign="bottom"
                          height={30}
                          iconType="circle"
                          iconSize={8}
                          formatter={(value) => (
                            <span
                              style={{
                                color: "var(--sw-text-secondary)",
                                fontSize: 11,
                                marginLeft: 3,
                              }}
                            >
                              {value}
                            </span>
                          )}
                        />
                        <Bar
                          dataKey="income"
                          name="Income"
                          fill="#0F9B6C"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={28}
                        />
                        <Bar
                          dataKey="expenses"
                          name="Expenses"
                          fill="#E4777C"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={28}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </ChartCard>
            </div>

            <div className="min-w-0 xl:col-span-2">
              <ChartCard
                title="Spending by category"
                subtitle="Net expenses after refunds"
              >
                {breakdown.length === 0 ? (
                  <StateBlock empty="No expense categories in this period yet." />
                ) : (
                  <>
                    <div className="sw-chart-frame h-[245px] w-full min-w-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={breakdown}
                            dataKey="netExpensesMinor"
                            nameKey="name"
                            cx="50%"
                            cy="48%"
                            innerRadius="54%"
                            outerRadius="78%"
                            paddingAngle={3}
                            stroke="var(--sw-surface)"
                            strokeWidth={2}
                          >
                            {breakdown.map((item, index) => (
                              <Cell
                                key={`${item.categoryId}-${item.categorySource}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) =>
                              formatMoney(Number(value), filters.currency)
                            }
                            contentStyle={{
                              background: "var(--sw-surface)",
                              border: "1px solid var(--sw-border)",
                              borderRadius: "12px",
                              color: "var(--sw-text)",
                              boxShadow: "var(--sw-shadow-raised)",
                              fontSize: 12,
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="mt-2 space-y-3">
                      {breakdown.slice(0, 6).map((item, index) => {
                        const share = totalSpend > 0
                          ? (Number(item.netExpensesMinor) / totalSpend) * 100
                          : 0;

                        return (
                          <div
                            key={`${item.categoryId}-${item.categorySource}`}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{
                                  background: CHART_COLORS[index % CHART_COLORS.length],
                                }}
                              />
                              <span className="truncate text-[12px] font-medium">
                                {item.name}
                              </span>
                            </div>
                            <span className="text-[11px] font-semibold tabular-nums">
                              {formatMoney(item.netExpensesMinor, filters.currency)}
                            </span>
                            <div className="col-span-2 sw-progress-track !h-1.5">
                              <div
                                className="sw-progress-fill"
                                style={{
                                  width: `${Math.min(100, Math.max(0, share))}%`,
                                  background: CHART_COLORS[index % CHART_COLORS.length],
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </ChartCard>
            </div>
          </div>

          <section className="sw-card min-w-0 overflow-hidden">
            <div className="border-b p-5 sw-divider">
              <h2 className="text-[14px] font-bold">Category breakdown</h2>
              <p className="mt-1 text-[11px] sw-text-muted">
                Compare expenses, refunds and net spending
              </p>
            </div>

            {breakdown.length === 0 ? (
              <StateBlock empty="No category activity to show yet." />
            ) : (
              <div className="sw-table-wrap">
                <table className="min-w-[540px] text-left text-[12px]">
                  <thead>
                    <tr>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3 text-right">Expenses</th>
                      <th className="px-5 py-3 text-right">Refunds</th>
                      <th className="px-5 py-3 text-right">Net spend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {breakdown.map((item, index) => (
                      <tr
                        className="border-t sw-divider"
                        key={`${item.categoryId}-${item.categorySource}`}
                      >
                        <td className="px-5 py-3.5 font-semibold">
                          <span className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{
                                background: CHART_COLORS[index % CHART_COLORS.length],
                              }}
                            />
                            {item.name}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right tabular-nums">
                          {formatMoney(item.expensesMinor, filters.currency)}
                        </td>
                        <td className="px-5 py-3.5 text-right tabular-nums">
                          {formatMoney(item.refundsMinor, filters.currency)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold tabular-nums">
                          {formatMoney(item.netExpensesMinor, filters.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Analytics;
