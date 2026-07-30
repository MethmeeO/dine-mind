requireLogin();
 
const dishList = document.getElementById("dishList");
const logoutBtn = document.getElementById("logoutBtn");
 
async function loadDishes() {
  const dishes = await apiGet("/menu");
  if (!dishes) return;
 
  if (dishes.length === 0) {
    dishList.innerHTML = `<div class="empty-state">No dishes yet — click "+ Add Dish" to create your first one.</div>`;
    return;
  }
 
  dishList.innerHTML = dishes
    .map(
      (d) => `
      <div class="dish-card">
        <span class="meal-tag">${d.meal_period || "lunch"}</span>
        <h3>${d.name}</h3>
        <p>${d.description || ""}</p>
        <div class="price">$${Number(d.price).toFixed(2)}</div>
        <div class="card-actions">
          <a href="edit-dish/index.html?id=${d.id}"><button type="button">Edit</button></a>
          <button class="delete-btn" onclick='deleteDish(${d.id})'>Delete</button>
        </div>
      </div>`
    )
    .join("");
}
 
window.deleteDish = async (id) => {
  if (!confirm("Delete this dish? This can't be undone.")) return;
  await apiDelete(`/menu/${id}`);
  loadDishes();
};
 
// ---------- Meal Time Schedule modal ----------
const scheduleModal = document.getElementById("scheduleModal");
const scheduleForm = document.getElementById("scheduleForm");
const scheduleBtn = document.getElementById("scheduleBtn");
const closeScheduleBtn = document.getElementById("closeScheduleBtn");
 
async function openSchedule() {
  const settings = await apiGet("/settings");
  if (settings) {
    document.getElementById("breakfast_start").value = settings.breakfast_start || "06:00";
    document.getElementById("lunch_start").value = settings.lunch_start || "11:00";
    document.getElementById("dinner_start").value = settings.dinner_start || "16:00";
  }
  scheduleModal.style.display = "flex";
}
 
scheduleBtn.addEventListener("click", openSchedule);
closeScheduleBtn.addEventListener("click", () => (scheduleModal.style.display = "none"));
 
scheduleForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  await apiPost("/settings", {
    breakfast_start: document.getElementById("breakfast_start").value,
    lunch_start: document.getElementById("lunch_start").value,
    dinner_start: document.getElementById("dinner_start").value,
  });
  scheduleModal.style.display = "none";
  alert("Meal time schedule updated — the customer menu will use these times right away.");
});
 
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "../login/index.html";
});
 
loadDishes();