requireLogin();
<<<<<<< HEAD

const tableGrid = document.getElementById("tableGrid");
const tableModal = document.getElementById("tableModal");
const tableForm = document.getElementById("tableForm");
const newTableBtn = document.getElementById("newTableBtn");
const cancelBtn = document.getElementById("cancelBtn");
const logoutBtn = document.getElementById("logoutBtn");

async function loadTables() {
  const tables = await apiGet("/tables");
  if (!tables) return;

  if (tables.length === 0) {
    tableGrid.innerHTML = `<div class="empty-state">No tables yet — click "+ Add Table" to create your first one.</div>`;
    return;
  }

  tableGrid.innerHTML = tables
    .map((t) => {
      const isActive = t.status === "active";
      return `
      <div class="table-card ${isActive ? "active" : ""}">
        <div class="table-card-top">
          <span class="table-number">Table ${t.table_number}</span>
          <span class="status-pill ${isActive ? "active" : "empty"}">${isActive ? "Active" : "Empty"}</span>
        </div>
        <div class="room-code">${t.room_code ? "Code: " + t.room_code : "No active session"}</div>
        <div class="table-card-actions">
          <button class="reset-btn" onclick="resetTable(${t.id})" ${isActive ? "" : "disabled"}>Reset</button>
          <button class="delete-btn" onclick="deleteTable(${t.id})">Remove</button>
        </div>
      </div>`;
    })
    .join("");
}

window.resetTable = async (id) => {
  if (!confirm("Reset this table? This clears its current session and any unpaid orders.")) return;
  await apiPost(`/tables/${id}/reset`, {});
  loadTables();
};

window.deleteTable = async (id) => {
  if (!confirm("Remove this table entirely? This can't be undone.")) return;
  await apiDelete(`/tables/${id}`);
  loadTables();
};

newTableBtn.addEventListener("click", () => {
  tableForm.reset();
  tableModal.style.display = "flex";
});
cancelBtn.addEventListener("click", () => {
  tableModal.style.display = "none";
});

tableForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const table_number = Number(document.getElementById("tableNumber").value);
  const result = await apiPost("/tables", { table_number });
  if (result && result.message && result.message.includes("already exists")) {
    alert(result.message);
    return;
  }
  tableModal.style.display = "none";
  loadTables();
});

=======
 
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
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "../login/index.html";
});
<<<<<<< HEAD

loadTables();
=======
 
loadTables();
// auto-refresh every 5 seconds — the "fake real-time" approach we discussed
setInterval(loadTables, 5000);
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
