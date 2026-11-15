import {
  requireAuth,
  initAppShell,
  fetchAll,
  $,
  money,
  dateText,
  toDate,
  emptyState,
  toCSV,
  hideSkeletonLoader,
  toLocalYMD,
  animateCounters,
} from "../../js/shared.js";
const { profile } = await requireAuth(["Sales Staff"]);
initAppShell("sales", "my-sales", profile);
let mine = [];
function dayKey(d) {
  return d ? toLocalYMD(d) : "";
}
function periodFilter(s) {
  const d = toDate(s.createdAt);
  if (!d) return false;
  const p = $("#myPeriod")?.value || "all",
    now = new Date();
  if (p === "today") return dayKey(d) === dayKey(now);
  if (p === "month")
    return (
      d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    );
  if (p === "week") return now - d <= 7 * 86400000;
  return true;
}
function rows() {
  const df = $("#myDateFilter")?.value || "";
  return mine.filter(
    (s) => (!df || dayKey(toDate(s.createdAt)) === df) && periodFilter(s),
  );
}
function render() {
  const r = rows();
  const todayK = dayKey(new Date()),
    monthK = todayK.slice(0, 7);
  const statsEl = $("#mySalesStats"),
    tbl = $("#mySalesTable");
  if (!statsEl || !tbl) return;
  statsEl.innerHTML = [
    [
      "Today",
      mine.filter((s) => dayKey(toDate(s.createdAt)) === todayK).length,
      "orders",
    ],
    [
      "Weekly",
      mine.filter((s) => {
        const d = toDate(s.createdAt);
        return d && new Date() - d <= 7 * 86400000;
      }).length,
      "orders",
    ],
    [
      "Monthly",
      mine.filter((s) => dayKey(toDate(s.createdAt)).slice(0, 7) === monthK)
        .length,
      "orders",
    ],
    [
      "Total",
      money(mine.reduce((a, b) => a + Number(b.totalAmount || 0), 0)),
      "revenue",
    ],
  ]
    .map(
      (x) =>
        `<div class="glass stat-card glass-card-hover"><div class="stat-label">${x[0]}</div><div class="stat-value">${x[1]}</div><div class="stat-hint">${x[2]}</div></div>`,
    )
    .join("");
  animateCounters(statsEl);
  tbl.innerHTML = r.length
    ? `<div class="table-wrap"><table><thead><tr><th>Invoice</th><th>Product</th><th>Qty</th><th>Total</th><th>Payment</th><th>Date</th></tr></thead><tbody>${r.map((s) => `<tr><td>${s.invoiceNumber}</td><td>${s.productName}</td><td>${s.quantity}</td><td>${money(s.totalAmount)}</td><td>${s.paymentMethod}</td><td>${dateText(s.createdAt)}</td></tr>`).join("")}</tbody></table></div>`
    : emptyState("No sales found", "Your sales will appear here.");
}
async function load() {
  mine = (await fetchAll("sales")).filter(
    (s) => s.salespersonId === profile.id,
  );
  render();
  hideSkeletonLoader();
}
window.addEventListener("salesiq:cache-updated", (e) => {
  if (e.detail?.name === "sales") {
    mine = e.detail.data.filter((s) => s.salespersonId === profile.id);
    render();
  }
});
["myDateFilter", "myPeriod"].forEach((id) =>
  $("#" + id)?.addEventListener("input", render),
);
const clr = $("#clearMyFilters");
if (clr)
  clr.onclick = () => {
    const df = $("#myDateFilter"),
      p = $("#myPeriod");
    if (df) df.value = "";
    if (p) p.value = "all";
    render();
  };
const exp = $("#exportMySales");
if (exp)
  exp.onclick = () =>
    toCSV(
      rows().map((s) => ({
        invoice: s.invoiceNumber,
        product: s.productName,
        qty: s.quantity,
        total: s.totalAmount,
        date: dateText(s.createdAt),
      })),
      "my-sales.csv",
    );
load();
