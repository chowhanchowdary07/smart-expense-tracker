/* Storage layer: all persistent browser data is managed here. */
const STORAGE_KEYS = {
  transactions: "finora_transactions_v1",
  budget: "finora_monthly_budget_v1",
  theme: "finora_theme_v1"
};

const Storage = {
  getTransactions() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.transactions) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("Could not read transactions:", error);
      return [];
    }
  },
  saveTransactions(transactions) {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  },
  getBudget() {
    return Number(localStorage.getItem(STORAGE_KEYS.budget)) || 0;
  },
  saveBudget(amount) {
    localStorage.setItem(STORAGE_KEYS.budget, String(amount));
  },
  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.theme) || "light";
  },
  saveTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }
};
