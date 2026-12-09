/* Chart.js rendering is isolated from application logic. */
const Charts = {
  cashflow: null,
  category: null,
  analyticsFlow: null,
  analyticsCategory: null,
  palette: ["#8063f6", "#ff9f70", "#25bd94", "#f2bd55", "#ed7892", "#58a6df", "#a58adf", "#8c9aa9"],
  destroy(name) {
    if (this[name]) {
      this[name].destroy();
      this[name] = null;
    }
  },
  renderCashflow(canvasId, labels, income, expenses, property = "cashflow") {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === "undefined") return;
    this.destroy(property);
    this[property] = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [
          { label: "Income", data: income, borderColor: "#8063f6", backgroundColor: "rgba(128,99,246,.10)", fill: true, tension: .38, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2.5 },
          { label: "Expense", data: expenses, borderColor: "#ff9f70", backgroundColor: "rgba(255,159,112,.08)", fill: true, tension: .38, pointRadius: 3, pointHoverRadius: 5, borderWidth: 2.5 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: { legend: { display: false }, tooltip: { backgroundColor: "#25223b", padding: 11, titleFont: { family: "DM Sans" }, bodyFont: { family: "DM Sans" }, callbacks: { label: ctx => ` ${ctx.dataset.label}: ${formatCurrency(ctx.raw)}` } } },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#a3a2b4", font: { size: 9 } }, border: { display: false } },
          y: { beginAtZero: true, grid: { color: "rgba(150,145,180,.12)" }, ticks: { color: "#a3a2b4", font: { size: 9 }, callback: value => value >= 1000 ? `₹${value/1000}k` : `₹${value}` }, border: { display: false } }
        }
      }
    });
  },
  renderCategory(canvasId, labels, values, property = "category") {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === "undefined") return;
    this.destroy(property);
    this[property] = new Chart(canvas, {
      type: "doughnut",
      data: { labels, datasets: [{ data: values, backgroundColor: this.palette, borderWidth: 0, hoverOffset: 5 }] },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: "76%",
        plugins: { legend: { display: false }, tooltip: { backgroundColor: "#25223b", padding: 10, callbacks: { label: ctx => ` ${ctx.label}: ${formatCurrency(ctx.raw)}` } } }
      }
    });
  }
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);
}
