requireLogin();
 
const tableGrid = document.getElementById("tableGrid");
const refreshBtn = document.getElementById("refreshBtn");
const logoutBtn = document.getElementById("logoutBtn");
 
async function loadTables() {
  const tables = await apiGet("/tables");
  if (!tables) return;
 
  if (tables.length === 0) {
    tableGrid.innerHTML = `<div class="empty-state">No tables yet — they appear here automatically once a customer does Quick Join.</div>`;
    return;
  }
 
  tableGrid.innerHTML = tables
    .map(
      (t) => `
      <div class="table-card ${t.status}">
        <div class="table-number">Table ${t.table_number}</div>
        <div class="status-pill ${t.status}">${t.status}</div>
        ${t.room_code ? `<div class="room-code">${t.room_code}</div>` : ""}
      </div>`
    )
    .join("");
}
 
refreshBtn.addEventListener("click", loadTables);
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "../login/index.html";
});
 
loadTables();
// auto-refresh every 5 seconds — the "fake real-time" approach we discussed
setInterval(loadTables, 5000);