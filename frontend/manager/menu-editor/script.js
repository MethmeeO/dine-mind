<<<<<<< HEAD
// frontend/pages/eldercare-quiz/script.js
const API_BASE = "http://localhost:4000";
const IMG_PATH = "../../assets/images/menu/"; // eldercare dishes reuse the same image folder as Menu

let activeTag = null;

document.addEventListener("DOMContentLoaded", () => {
  bindNavToggle();
  bindModeSwitch();
  bindPills();
  bindQuizForm();
  bindModalEvents();
  loadBrowseGrid();
});

function bindNavToggle() {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

// ---------- Mode switch (Browse vs Quiz) ----------
function bindModeSwitch() {
  const browseBtn = document.getElementById("modeBrowse");
  const quizBtn = document.getElementById("modeQuiz");
  const browseView = document.getElementById("browseView");
  const quizView = document.getElementById("quizView");

  browseBtn.addEventListener("click", () => {
    browseBtn.classList.add("active");
    quizBtn.classList.remove("active");
    browseView.style.display = "block";
    quizView.style.display = "none";
  });

  quizBtn.addEventListener("click", () => {
    quizBtn.classList.add("active");
    browseBtn.classList.remove("active");
    quizView.style.display = "block";
    browseView.style.display = "none";
  });
}

// ---------- Browse view ----------
function bindPills() {
  document.querySelectorAll(".ec-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const alreadyActive = pill.classList.contains("active");
      document.querySelectorAll(".ec-pill").forEach((p) => p.classList.remove("active"));
      activeTag = alreadyActive ? null : pill.dataset.tag;
      if (!alreadyActive) pill.classList.add("active");
      loadBrowseGrid();
    });
  });
}

async function loadBrowseGrid() {
  const grid = document.getElementById("browseGrid");
  grid.innerHTML = `<p class="menu-empty-state">Loading...</p>`;
  try {
    const res = await fetch(`${API_BASE}/api/eldercare/menu`);
    const data = await res.json();
    let items = data.items || [];
    if (activeTag) items = items.filter((i) => i.tags.includes(activeTag));
    renderGrid(grid, items);
  } catch (err) {
    grid.innerHTML = `<p class="menu-empty-state">Couldn't reach the menu right now — please try again shortly.</p>`;
  }
}

// ---------- Quiz view ----------
function bindQuizForm() {
  const form = document.getElementById("quizForm");
  const retakeBtn = document.getElementById("retakeQuiz");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
      avoidSodium: document.getElementById("q-sodium").checked,
      avoidSugar: document.getElementById("q-sugar").checked,
      diabeticFriendly: document.getElementById("q-diabetic").checked,
      needsSoftTexture: document.getElementById("q-soft").checked,
    };

    try {
      const res = await fetch(`${API_BASE}/api/eldercare/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      form.style.display = "none";
      const resultsWrap = document.getElementById("quizResults");
      const heading = document.getElementById("quizResultsHeading");
      resultsWrap.style.display = "block";

      heading.textContent = data.usedFallback
        ? "No exact match — here's our full eldercare-friendly range"
        : "Recommended for you";

      renderGrid(document.getElementById("quizGrid"), data.recommendations || []);
    } catch (err) {
      alert("Couldn't reach the server. Is the backend running?");
    }
  });

  retakeBtn.addEventListener("click", () => {
    form.reset();
    form.style.display = "block";
    document.getElementById("quizResults").style.display = "none";
  });
}

// ---------- Shared card rendering ----------
function renderGrid(grid, items) {
  if (!items || items.length === 0) {
    grid.innerHTML = `<p class="menu-empty-state">No dishes match right now.</p>`;
    return;
  }
  grid.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "menu-card";
    card.innerHTML = `
      <img class="menu-card-img" src="${IMG_PATH}${item.image}" alt="${item.name}" onerror="this.onerror=null; this.removeAttribute('src'); this.style.background='var(--color-ink)';">
      <div class="menu-card-body">
        <div class="menu-card-tags">
          ${item.tags.map((t) => `<span class="menu-card-tag">${t.replace("-", " ")}</span>`).join("")}
        </div>
        <h3>${item.name}</h3>
        <p class="menu-card-desc">${item.shortDesc}</p>
        <div class="menu-card-footer">
          <span class="menu-card-price">$${item.price.toFixed(2)}</span>
          <button class="menu-card-view">View &rarr;</button>
        </div>
      </div>
    `;
    // FIXED: was item._id (a leftover from MongoDB, where documents use
    // _id) — your actual data uses "id", so this was always undefined
    // before, meaning every card click opened a modal with no data.
    card.addEventListener("click", () => openItemModal(item.id));
    grid.appendChild(card);
  });
}

// ---------- Item detail modal (same behavior as Menu page) ----------
const modal = document.getElementById("itemModal");
const modalImg = document.getElementById("itemModalImg");
const modalCategory = document.getElementById("itemModalCategory");
const modalName = document.getElementById("itemModalName");
const modalDesc = document.getElementById("itemModalDesc");
const modalIngredientList = document.getElementById("itemModalIngredientList");
const modalPortion = document.getElementById("itemModalPortion");
const modalPrice = document.getElementById("itemModalPrice");
const modalAddCart = document.getElementById("itemModalAddCart");

async function openItemModal(id) {
  try {
    const res = await fetch(`${API_BASE}/api/menu/items/${id}`);
    const data = await res.json();
    const item = data.item;

    modalImg.src = `${IMG_PATH}${item.image}`;
    modalImg.alt = item.name;
    modalCategory.textContent = item.category;
    modalName.textContent = item.name;
    modalDesc.textContent = item.shortDesc;
    modalPortion.textContent = `Portion size: ${item.portionWeight}`;
    modalPrice.textContent = `$${item.price.toFixed(2)}`;
    modalIngredientList.innerHTML = item.ingredients
      .map((ing) => `<li><span>${ing.name}</span><span>${ing.amount}</span></li>`)
      .join("");
    // FIXED: this used to just show a checkmark with no real API call —
    // now it actually adds the item to the table's cart, same as the
    // other pages. Needs a customer session (table joined via Quick Join)
    // to know which table to add it to.
    modalAddCart.onclick = async () => {
      const session = (typeof getCustomerSession === "function") ? getCustomerSession() : null;
      if (!session) {
        alert("Please join a table first (Quick Join) before adding items to your cart.");
        return;
      }
      try {
        await customerApiPost("/orders", {
          table_id: session.table_id,
          nickname: session.nickname,
          dish_id: item.dbId, // real numeric row id, kept separately from the public slug "id"
          quantity: 1,
        });
        modalAddCart.textContent = "Added ✓";
        setTimeout(() => (modalAddCart.textContent = "Add to Cart"), 1200);
      } catch (err) {
        alert("Couldn't add that to your cart — is the backend running?");
      }
    };

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  } catch (err) {
    console.error("Could not load item detail:", err);
  }
}

function bindModalEvents() {
  document.getElementById("itemModalClose").addEventListener("click", closeItemModal);
  document.getElementById("itemModalBackdrop").addEventListener("click", closeItemModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeItemModal();
  });
}

function closeItemModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}
=======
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
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
