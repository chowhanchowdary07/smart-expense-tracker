/* Finora application controller. */
const CATEGORIES = {
  expense: ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Travel", "Other"],
  income: ["Salary", "Freelance", "Allowance", "Investment", "Gift", "Other"]
};
const CATEGORY_ICONS = {
  Food: "utensils", Transport: "car-front", Shopping: "shopping-bag", Bills: "receipt",
  Entertainment: "clapperboard", Health: "heart-pulse", Education: "graduation-cap",
  Travel: "plane", Other: "shapes", Salary: "briefcase-business", Freelance: "laptop",
  Allowance: "hand-coins", Investment: "chart-no-axes-combined", Gift: "gift"
};
const CATEGORY_COLORS = {
  Food: "#ff9f70", Transport: "#58a6df", Shopping: "#8063f6", Bills: "#f2bd55",
  Entertainment: "#ed7892", Health: "#25bd94", Education: "#a58adf", Travel: "#8c9aa9",
  Other: "#b2a9c8", Salary: "#25bd94", Freelance: "#8063f6", Allowance: "#58a6df",
  Investment: "#f2bd55", Gift: "#ed7892"
};

let transactions = Storage.getTransactions();
let monthlyBudget = Storage.getBudget();
let selectedType = "expense";
let selectedMonth = new Date().toISOString().slice(0, 7);
let toastTimer;

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const monthKey = date => String(date).slice(0, 7);
const money = formatCurrency;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

function init() {
  $("#todayLabel").textContent = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date());
  applyTheme(Storage.getTheme());
  populateMonthFilter();
  populateCategoryOptions();
  bindEvents();
  renderAll();
  if (!transactions.length) seedDemoData();
  if (window.lucide) lucide.createIcons();
}

function seedDemoData() {
  const today = new Date();
  const day = n => {
    const d = new Date(today.getFullYear(), today.getMonth(), n);
    return d.toISOString().slice(0, 10);
  };
  const demo = [
    ["Monthly allowance", 18000, "income", "Allowance", day(1), "Bank transfer"],
    ["Grocery store", 1450, "expense", "Food", day(2), "UPI"],
    ["Metro and cab", 620, "expense", "Transport", day(4), "UPI"],
    ["Freelance design", 4500, "income", "Freelance", day(6), "Bank transfer"],
    ["Online shopping", 1899, "expense", "Shopping", day(8), "Card"],
    ["Internet bill", 799, "expense", "Bills", day(10), "UPI"],
    ["Cafe with friends", 540, "expense", "Food", day(12), "UPI"],
    ["Course subscription", 999, "expense", "Education", day(15), "Card"],
    ["Movie night", 480, "expense", "Entertainment", day(18), "UPI"],
    ["Part-time work", 2500, "income", "Freelance", day(20), "Bank transfer"]
  ].map((item, index) => ({ id: `demo-${index}-${Date.now()}`, description: item[0], amount: item[1], type: item[2], category: item[3], date: item[4], paymentMethod: item[5], note: "Sample transaction" }));
  transactions = demo;
  Storage.saveTransactions(transactions);
  renderAll();
}

function bindEvents() {
  $("#openAddModal").addEventListener("click", () => openTransactionModal());
  $("#transactionForm").addEventListener("submit", saveTransaction);
  $("#budgetForm").addEventListener("submit", saveBudget);
  $("#editBudgetBtn").addEventListener("click", openBudgetModal);
  $("#budgetPageEdit").addEventListener("click", openBudgetModal);
  $("#exportBtn").addEventListener("click", exportCSV);
  $("#monthFilter").addEventListener("change", event => { selectedMonth = event.target.value; renderAll(); });
  $("#viewAllBtn").addEventListener("click", () => showSection("transactions"));
  $("#categoryMore").addEventListener("click", () => showSection("transactions"));
  $("#themeToggle").addEventListener("click", toggleTheme);
  $("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $$(".type-option").forEach(button => button.addEventListener("click", () => setTransactionType(button.dataset.type)));
  $$("[data-close]").forEach(button => button.addEventListener("click", () => closeModal(button.dataset.close)));
  $$(".modal-backdrop").forEach(backdrop => backdrop.addEventListener("click", event => { if (event.target === backdrop) closeModal(backdrop.id); }));
  $$(".nav-link[data-section]").forEach(link => link.addEventListener("click", event => {
    event.preventDefault(); showSection(link.dataset.section); $("#sidebar").classList.remove("open");
  }));
  document.addEventListener("keydown", event => { if (event.key === "Escape") $$(".modal-backdrop").forEach(modal => modal.classList.add("hidden")); });
  $("#recentRows").addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === "edit") openTransactionModal(id);
    if (button.dataset.action === "delete") deleteTransaction(id);
  });
}

function populateMonthFilter() {
  const select = $("#monthFilter");
  const months = new Set([selectedMonth, ...transactions.map(item => monthKey(item.date))]);
  const current = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(current.getFullYear(), current.getMonth() - i, 1);
    months.add(d.toISOString().slice(0, 7));
  }
  select.innerHTML = [...months].sort().reverse().map(key => {
    const [year, month] = key.split("-");
    const label = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(new Date(Number(year), Number(month) - 1, 1));
    return `<option value="${key}">${label}</option>`;
  }).join("");
  select.value = selectedMonth;
}

function populateCategoryOptions() {
  $("#category").innerHTML = CATEGORIES.expense.map(category => `<option value="${category}">${category}</option>`).join("");
}

function selectedTransactions() {
  return transactions.filter(item => monthKey(item.date) === selectedMonth);
}
function totals(items) {
  return items.reduce((acc, item) => { acc[item.type] += Number(item.amount); return acc; }, { income: 0, expense: 0 });
}
function renderAll() {
  const items = selectedTransactions();
  const sums = totals(items);
  const balance = totals(transactions).income - totals(transactions).expense;
  const savings = sums.income > 0 ? Math.max(0, ((sums.income - sums.expense) / sums.income) * 100) : 0;
  $("#totalBalance").textContent = money(balance);
  $("#totalIncome").textContent = money(sums.income);
  $("#totalExpense").textContent = money(sums.expense);
  $("#savingsRate").textContent = `${Math.round(savings)}%`;
  renderRecent(items);
  renderCharts(items);
  renderBudget(sums.expense);
  renderInsights(items);
  renderAnalytics(items);
  if (window.lucide) lucide.createIcons();
}

function renderRecent(items) {
  const rows = [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  $("#recentEmpty").classList.toggle("hidden", rows.length > 0);
  $("#recentRows").innerHTML = rows.map(item => {
    const color = CATEGORY_COLORS[item.category] || "#8063f6";
    const icon = CATEGORY_ICONS[item.category] || "circle-dollar-sign";
    const amountClass = item.type === "income" ? "income" : "expense";
    const sign = item.type === "income" ? "+" : "−";
    return `<tr>
      <td><div class="transaction-name"><span class="transaction-icon" style="background:${color}20;color:${color}"><i data-lucide="${icon}"></i></span><span>${escapeHTML(item.description)}<small>${escapeHTML(item.paymentMethod || "Other")}</small></span></div></td>
      <td><span class="category-chip">${escapeHTML(item.category)}</span></td>
      <td>${new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</td>
      <td class="amount ${amountClass}">${sign}${money(item.amount)}</td>
      <td><div class="row-actions"><button class="mini-action" data-action="edit" data-id="${escapeHTML(item.id)}" title="Edit"><i data-lucide="pencil"></i></button><button class="mini-action" data-action="delete" data-id="${escapeHTML(item.id)}" title="Delete"><i data-lucide="trash-2"></i></button></div></td>
    </tr>`;
  }).join("");
}

function dailySeries(items) {
  const days = new Date(Number(selectedMonth.slice(0, 4)), Number(selectedMonth.slice(5, 7)), 0).getDate();
  const income = Array(days).fill(0), expense = Array(days).fill(0);
  items.forEach(item => {
    const index = Number(item.date.slice(8, 10)) - 1;
    if (item.type === "income") income[index] += Number(item.amount);
    else expense[index] += Number(item.amount);
  });
  const labels = Array.from({ length: days }, (_, i) => (i + 1) % 5 === 0 || i === 0 ? String(i + 1) : "");
  return { labels, income, expense };
}
function categoryTotals(items) {
  const map = {};
  items.filter(item => item.type === "expense").forEach(item => map[item.category] = (map[item.category] || 0) + Number(item.amount));
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
}
function renderCharts(items) {
  const series = dailySeries(items);
  Charts.renderCashflow("cashflowChart", series.labels, series.income, series.expense);
  const categories = categoryTotals(items);
  const labels = categories.map(item => item[0]), values = categories.map(item => item[1]);
  Charts.renderCategory("categoryChart", labels, values);
  $("#donutTotal").textContent = money(values.reduce((a, b) => a + b, 0));
  $("#categoryLegend").innerHTML = categories.length ? categories.slice(0, 6).map(([name, value]) => `<div class="legend-item"><span class="legend-swatch" style="background:${CATEGORY_COLORS[name] || "#8063f6"}"></span>${escapeHTML(name)}<strong>${Math.round(value / values.reduce((a,b)=>a+b,0) * 100)}%</strong></div>`).join("") : `<div class="legend-item">No expense data yet</div>`;
}

function renderBudget(spent) {
  const percent = monthlyBudget ? Math.round(spent / monthlyBudget * 100) : 0;
  const remaining = monthlyBudget - spent;
  const width = Math.min(percent, 100);
  $("#budgetSpent").textContent = money(spent);
  $("#budgetLimit").textContent = money(monthlyBudget);
  $("#budgetProgress").style.width = `${width}%`;
  $("#budgetProgress").style.background = percent > 100 ? "linear-gradient(90deg,#ed7892,#f06b78)" : "";
  $("#budgetPercent").textContent = `${percent}% used`;
  $("#budgetRemaining").textContent = monthlyBudget ? `${money(Math.max(remaining, 0))} remaining` : "No budget set";
  $("#budgetTip").textContent = !monthlyBudget ? "Set a monthly budget to start tracking your spending." : percent > 100 ? `You're ${money(Math.abs(remaining))} over budget. Review your recent expenses.` : percent >= 80 ? "You're getting close to your limit. Keep an eye on non-essential spending." : "You're within your budget. Great job keeping your spending balanced!";
  $("#budgetPageSpent").textContent = money(spent);
  $("#budgetPageDescription").textContent = monthlyBudget ? `${percent}% of your monthly budget has been used.` : "Set a budget to start planning.";
  $("#budgetPageProgress").style.width = `${width}%`;
  $("#budgetPageProgress").style.background = percent > 100 ? "#f06b78" : "";
  $("#budgetPageUsed").textContent = `${money(spent)} spent`;
  $("#budgetPageLeft").textContent = monthlyBudget ? `${money(Math.max(remaining, 0))} left` : "No budget set";
  $("#budgetRingPercent").textContent = `${percent}%`;
  $("#budgetRing").style.background = `conic-gradient(${percent > 100 ? "#f06b78" : "#8063f6"} ${Math.min(percent,100)*3.6}deg,#eeeafc 0deg)`;
}

function renderInsights(items) {
  const sums = totals(items), categories = categoryTotals(items);
  const top = categories[0];
  const savings = sums.income ? Math.round((sums.income - sums.expense) / sums.income * 100) : 0;
  const insights = [
    { title: "Your biggest category", text: top ? `${top[0]} is your highest expense category at ${money(top[1])}.` : "Add expenses to discover where most of your money goes." },
    { title: "Savings snapshot", text: sums.income ? `You kept ${savings}% of your recorded income after expenses this month.` : "Add an income entry to calculate your savings rate." },
    { title: "Budget check", text: !monthlyBudget ? "Set a monthly budget to get personalized spending alerts." : `${Math.max(0, Math.round((monthlyBudget-sums.expense)/monthlyBudget*100))}% of your budget remains available.` }
  ];
  $("#insightList").innerHTML = insights.map(item => `<div class="insight-card"><strong>${item.title}</strong><p>${item.text}</p></div>`).join("");
}

function renderAnalytics(items) {
  const monthKeys = [];
  const now = new Date(Number(selectedMonth.slice(0,4)), Number(selectedMonth.slice(5,7))-1, 1);
  for (let i=5;i>=0;i--) {
    const d = new Date(now.getFullYear(), now.getMonth()-i, 1);
    monthKeys.push(d.toISOString().slice(0,7));
  }
  const monthTotals = monthKeys.map(key => {
    const result = totals(transactions.filter(item => monthKey(item.date) === key));
    return result;
  });
  const labels = monthKeys.map(key => new Intl.DateTimeFormat("en-IN",{month:"short"}).format(new Date(Number(key.slice(0,4)),Number(key.slice(5,7))-1,1)));
  const canvas = $("#analyticsFlowChart");
  if (canvas) {
    Charts.destroy("analyticsFlow");
    Charts.analyticsFlow = new Chart(canvas, { type:"bar", data:{labels,datasets:[
      {label:"Income",data:monthTotals.map(x=>x.income),backgroundColor:"#8063f6",borderRadius:6},
      {label:"Expenses",data:monthTotals.map(x=>x.expense),backgroundColor:"#ffab78",borderRadius:6}
    ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:"bottom",labels:{usePointStyle:true,boxWidth:7,font:{size:10}}}},scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:"rgba(150,145,180,.12)"},ticks:{callback:v=>`₹${v>=1000?v/1000+"k":v}`}}}}});
  }
  const categories = categoryTotals(items);
  Charts.renderCategory("analyticsCategoryChart", categories.map(x=>x[0]), categories.map(x=>x[1]), "analyticsCategory");
  $("#analyticsCategoryLegend").innerHTML = categories.map(([name,value])=>`<div class="legend-item"><span class="legend-swatch" style="background:${CATEGORY_COLORS[name]||"#8063f6"}"></span>${escapeHTML(name)}<strong>${money(value)}</strong></div>`).join("") || "No expense data yet";
}

function openTransactionModal(id = null) {
  const form = $("#transactionForm");
  form.reset();
  $("#transactionId").value = "";
  $("#date").value = new Date().toISOString().slice(0,10);
  $("#modalTitle").textContent = id ? "Edit transaction" : "Add transaction";
  $("#formError").textContent = "";
  setTransactionType("expense");
  if (id) {
    const item = transactions.find(tx => tx.id === id);
    if (!item) return;
    $("#transactionId").value = item.id;
    $("#description").value = item.description;
    $("#amount").value = item.amount;
    $("#date").value = item.date;
    $("#paymentMethod").value = item.paymentMethod || "Other";
    $("#note").value = item.note || "";
    setTransactionType(item.type);
    $("#category").value = item.category;
  }
  $("#transactionModal").classList.remove("hidden");
  $("#description").focus();
}
function setTransactionType(type) {
  selectedType = type;
  $$(".type-option").forEach(button => button.classList.toggle("active", button.dataset.type === type));
  $("#category").innerHTML = CATEGORIES[type].map(category => `<option value="${category}">${category}</option>`).join("");
}
function saveTransaction(event) {
  event.preventDefault();
  const amount = Number($("#amount").value);
  if (!Number.isFinite(amount) || amount <= 0) { $("#formError").textContent = "Please enter an amount greater than zero."; return; }
  const id = $("#transactionId").value;
  const item = {
    id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    description: $("#description").value.trim(),
    amount,
    type: selectedType,
    category: $("#category").value,
    date: $("#date").value,
    paymentMethod: $("#paymentMethod").value,
    note: $("#note").value.trim()
  };
  if (!item.description || !item.date) { $("#formError").textContent = "Please complete all required fields."; return; }
  if (id) transactions = transactions.map(tx => tx.id === id ? item : tx);
  else transactions.push(item);
  Storage.saveTransactions(transactions);
  if (!$("#monthFilter").querySelector(`option[value="${monthKey(item.date)}"]`)) {
    selectedMonth = monthKey(item.date); populateMonthFilter();
  }
  closeModal("transactionModal");
  renderAll();
  showToast(id ? "Transaction updated successfully" : "Transaction added successfully");
}
function deleteTransaction(id) {
  if (!confirm("Delete this transaction? This action cannot be undone.")) return;
  transactions = transactions.filter(item => item.id !== id);
  Storage.saveTransactions(transactions);
  renderAll();
  showToast("Transaction deleted");
}
function openBudgetModal() {
  $("#budgetAmount").value = monthlyBudget || "";
  $("#budgetModal").classList.remove("hidden");
  $("#budgetAmount").focus();
}
function saveBudget(event) {
  event.preventDefault();
  const value = Number($("#budgetAmount").value);
  if (!Number.isFinite(value) || value <= 0) return;
  monthlyBudget = value;
  Storage.saveBudget(monthlyBudget);
  closeModal("budgetModal");
  renderAll();
  showToast("Monthly budget saved");
}
function closeModal(id) { $(`#${id}`).classList.add("hidden"); }
function exportCSV() {
  const headers = ["Description","Type","Category","Amount (INR)","Date","Payment Method","Note"];
  const rows = transactions.map(item => [item.description,item.type,item.category,item.amount,item.date,item.paymentMethod,item.note || ""]);
  const csv = [headers,...rows].map(row => row.map(value => `"${String(value ?? "").replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = "finora-transactions.csv"; anchor.click();
  URL.revokeObjectURL(url);
  showToast("CSV export downloaded");
}
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  Storage.saveTheme(theme);
  $("#themeToggle").innerHTML = theme === "dark" ? '<i data-lucide="sun"></i><span>Light appearance</span>' : '<i data-lucide="moon"></i><span>Dark appearance</span>';
  if (window.lucide) lucide.createIcons();
}
function toggleTheme() { applyTheme(document.body.classList.contains("dark") ? "light" : "dark"); }
function showSection(section) {
  const target = section === "transactions" ? "overview" : section === "budgets" ? "budgetsPage" : section;
  $$(".page-section").forEach(page => page.classList.toggle("hidden", page.id !== target));
  $$(".nav-link[data-section]").forEach(link => link.classList.toggle("active", link.dataset.section === section || (section === "transactions" && link.dataset.section === "overview")));
  const names = {overview:"Overview",transactions:"Transactions",budgets:"Budgets",analytics:"Analytics"};
  $("#pageName").textContent = names[section] || "Overview";
  window.scrollTo({top:0,behavior:"smooth"});
  if (window.lucide) lucide.createIcons();
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.addEventListener("DOMContentLoaded", init);
