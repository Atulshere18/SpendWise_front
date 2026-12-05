import api from "./api";

const unwrap = (response) => response?.data?.data ?? response?.data ?? response;

export const accountService = {
  async list(params = {}) { return unwrap(await api.get("/api/v1/accounts", { params })); },
  async balances() { return unwrap(await api.get("/api/v1/accounts/balances")); },
  async get(id) { return unwrap(await api.get(`/api/v1/accounts/${id}`)); },
  async create(payload) { return unwrap(await api.post("/api/v1/accounts", payload)); },
  async update(id, payload) { return unwrap(await api.patch(`/api/v1/accounts/${id}`, payload)); },
};

export const transactionService = {
  async list(params = {}) {
    const response = await api.get("/api/v1/transactions", { params });
    return { items: response.data?.data || [], pagination: response.data?.pagination || { page: 1, limit: 20, total: 0, totalPages: 0 } };
  },
  async get(id) { return unwrap(await api.get(`/api/v1/transactions/${id}`)); },
  async create(payload) { return unwrap(await api.post("/api/v1/transactions", payload)); },
  async update(id, payload) { return unwrap(await api.patch(`/api/v1/transactions/${id}`, payload)); },
  async remove(id) { return unwrap(await api.delete(`/api/v1/transactions/${id}`)); },
};

export const budgetService = {
  async list(params = {}) { return unwrap(await api.get("/api/v1/budgets", { params })); },
  async create(payload) { return unwrap(await api.post("/api/v1/budgets", payload)); },
  async update(id, payload) { return unwrap(await api.patch(`/api/v1/budgets/${id}`, payload)); },
  async remove(id) { return unwrap(await api.delete(`/api/v1/budgets/${id}`)); },
};

export const recurringService = {
  async list(params = {}) { return unwrap(await api.get("/api/v1/recurring-transactions", { params })); },
  async create(payload) { return unwrap(await api.post("/api/v1/recurring-transactions", payload)); },
  async update(id, payload) { return unwrap(await api.patch(`/api/v1/recurring-transactions/${id}`, payload)); },
  async pause(id) { return unwrap(await api.patch(`/api/v1/recurring-transactions/${id}/pause`)); },
  async resume(id) { return unwrap(await api.patch(`/api/v1/recurring-transactions/${id}/resume`)); },
  async cancel(id) { return unwrap(await api.patch(`/api/v1/recurring-transactions/${id}/cancel`)); },
};

export const goalService = {
  async list(params = {}) {
    const response = await api.get("/api/v1/savings-goals", { params });
    return { items: response.data?.data || [], pagination: response.data?.pagination };
  },
  async create(payload) { return unwrap(await api.post("/api/v1/savings-goals", payload)); },
  async update(id, payload) { return unwrap(await api.patch(`/api/v1/savings-goals/${id}`, payload)); },
  async contribute(id, payload) { return unwrap(await api.post(`/api/v1/savings-goals/${id}/contributions`, payload)); },
  async withdraw(id, payload) { return unwrap(await api.post(`/api/v1/savings-goals/${id}/withdrawals`, payload)); },
  async allocations(id, params = {}) {
    const response = await api.get(`/api/v1/savings-goals/${id}/allocations`, { params });
    return { items: response.data?.data || [], pagination: response.data?.pagination };
  },
  async archive(id) { return unwrap(await api.patch(`/api/v1/savings-goals/${id}/archive`)); },
};

export const analyticsService = {
  async get(params = {}) { return unwrap(await api.get("/api/v1/analytics", { params })); },
};

export const exportService = {
  async transactions(params = {}) {
    const response = await api.get("/api/v1/export/transactions", { params, responseType: "blob" });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `spendwise-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};

export const CODES = Object.freeze({
  transaction: { expense: 0, income: 1, transfer: 2, refund: 3 },
  categoryType: { expense: 0, income: 1 },
  categorySource: { default: 0, custom: 1 },
  accountType: { cash: 0, bank: 1, creditCard: 2, wallet: 3, savings: 4 },
  budgetType: { overall: 0, category: 1 },
  frequency: { daily: 0, weekly: 1, monthly: 2, yearly: 3 },
  recurringStatus: { active: 0, paused: 1, completed: 2, cancelled: 3 },
});

export const currencyDigits = (currency = "INR") => {
  try { return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits; }
  catch { return 2; }
};

export const majorToMinor = (value, currency = "INR", { allowZero = false } = {}) => {
  const digits = currencyDigits(currency);
  const input = String(value ?? "").trim();
  if (!/^\d+(?:\.\d+)?$/.test(input)) throw new Error("Enter a valid positive amount.");
  const [whole, fraction = ""] = input.split(".");
  if (fraction.length > digits) throw new Error(`This currency supports at most ${digits} decimal places.`);
  const minor = BigInt(whole) * (10n ** BigInt(digits)) + BigInt(fraction.padEnd(digits, "0") || "0");
  if ((allowZero ? minor < 0n : minor <= 0n) || minor > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Amount is outside the supported range.");
  return Number(minor);
};

export const minorToMajor = (value, currency = "INR") => Number(value || 0) / (10 ** currencyDigits(currency));
export const formatMoney = (minor, currency = "INR") => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: currencyDigits(currency) }).format(minorToMajor(minor, currency));
export const errorMessage = (error, fallback = "Something went wrong.") => error?.response?.data?.message || error?.message || fallback;
