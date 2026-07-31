requireLogin();
 
const formTitle = document.getElementById("formTitle");
const dishForm = document.getElementById("dishForm");
const logoutBtn = document.getElementById("logoutBtn");
 
const urlParams = new URLSearchParams(window.location.search);
const editingId = urlParams.get("id");
 
async function loadForEdit() {
  if (!editingId) return; // Add mode — nothing to pre-fill
 
  formTitle.textContent = "Edit Dish";
  const dish = await apiGet(`/menu/${editingId}`);
  if (!dish) return;
 
  document.getElementById("dishId").value = dish.id;
  document.getElementById("name").value = dish.name;
  document.getElementById("description").value = dish.description || "";
  document.getElementById("price").value = dish.price;
  document.getElementById("meal_period").value = dish.meal_period || "lunch";
  document.getElementById("image_url").value = dish.image_url || "";
}
 
dishForm.addEventListener("submit", async (e) => {
  e.preventDefault();
 
  const payload = {
    name: document.getElementById("name").value,
    description: document.getElementById("description").value,
    price: parseFloat(document.getElementById("price").value),
    meal_period: document.getElementById("meal_period").value,
    image_url: document.getElementById("image_url").value,
  };
 
  if (editingId) {
    await apiPut(`/menu/${editingId}`, payload);
  } else {
    await apiPost("/menu", payload);
  }
 
  window.location.href = "../index.html";
});
 
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "../../login/index.html";
});
 
loadForEdit();