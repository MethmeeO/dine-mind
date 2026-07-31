// frontend/customer/menu/script.js
const API_BASE = "http://localhost:4000";
const IMG_PATH = "../../assets/images/menu/";

let allItems = [];       // full menu, loaded once
let activeCategory = "All";
let activeDietTags = new Set(); // multiple diet pills can be active at once
let searchText = "";

document.addEventListener("DOMContentLoaded", () => {
  bindNavToggle();
  bindSearch();
  bindDietPills();
  bindModalEvents();
  loadMenu();
  loadExplodedShowcase();
  bindExplodedEvents();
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

// ---------- Load the full menu once, then filter client-side ----------
async function loadMenu() {
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = `<p class="menu-empty-state">Loading...</p>`;
  try {
    const res = await fetch(`${API_BASE}/api/menu`);
    const data = await res.json();
    allItems = data.items || [];
    buildCategoryTabs(allItems);
    renderFilteredGrid();
  } catch (err) {
    grid.innerHTML = `<p class="menu-empty-state">Couldn't reach the menu right now — please try again shortly.</p>`;
  }
}

function buildCategoryTabs(items) {
  const tabsEl = document.getElementById("menuTabs");
  const categories = ["All", ...new Set(items.map((i) => i.category).filter(Boolean))];
  tabsEl.innerHTML = categories
    .map((c) => `<button class="menu-tab ${c === activeCategory ? "active" : ""}" data-category="${c}">${c}</button>`)
    .join("");

  tabsEl.querySelectorAll(".menu-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.category;
      tabsEl.querySelectorAll(".menu-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderFilteredGrid();
    });
  });
}

function bindSearch() {
  const input = document.getElementById("menuSearch");
  input.addEventListener("input", () => {
    searchText = input.value.trim().toLowerCase();
    renderFilteredGrid();
  });
}

function bindDietPills() {
  document.querySelectorAll(".diet-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const tag = pill.dataset.tag;
      if (activeDietTags.has(tag)) {
        activeDietTags.delete(tag);
        pill.classList.remove("active");
      } else {
        activeDietTags.add(tag);
        pill.classList.add("active");
      }
      renderFilteredGrid();
    });
  });
}

function renderFilteredGrid() {
  let items = allItems;

  if (activeCategory !== "All") {
    items = items.filter((i) => i.category === activeCategory);
  }
  if (activeDietTags.size > 0) {
    items = items.filter((i) => i.tags.some((t) => activeDietTags.has(t)));
  }
  if (searchText) {
    items = items.filter(
      (i) =>
        i.name.toLowerCase().includes(searchText) ||
        (i.shortDesc || "").toLowerCase().includes(searchText)
    );
  }

  renderGrid(document.getElementById("menuGrid"), items);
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
    // Uses item.id (the slug, e.g. "itm-003") — NOT item._id, which is a
    // MongoDB convention that doesn't apply to this SQLite-backed API.
    card.addEventListener("click", () => openItemModal(item.id));
    grid.appendChild(card);
  });
}

// ---------- Item detail modal ----------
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

    modalAddCart.onclick = async () => {
      const session = typeof getCustomerSession === "function" ? getCustomerSession() : null;
      if (!session) {
        alert("Please join a table first (Quick Join) before adding items to your cart.");
        return;
      }
      try {
        await customerApiPost("/orders", {
          table_id: session.table_id,
          nickname: session.nickname,
          dish_id: item.dbId, // real numeric row id, separate from the public slug "id"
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

// ============ EXPLODED DISH SHOWCASE ============
const EXPLODED_DISH_IDS = ["itm-001", "itm-002", "itm-007"];

async function loadExplodedShowcase() {
  const container = document.getElementById("explodedDishCards");
  if (!container) return;
  try {
    const res = await fetch(`${API_BASE}/api/menu`);
    const data = await res.json();
    const items = data.items || [];
    const explodedItems = EXPLODED_DISH_IDS.map((id) => items.find((it) => it.id === id)).filter(Boolean);
    renderExplodedCards(container, explodedItems);
  } catch (err) {
    console.error("Exploded showcase: could not load dishes:", err);
    container.innerHTML = `<p class="menu-empty-state">Couldn't load featured dishes.</p>`;
  }
}

function renderExplodedCards(container, items) {
  container.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "exploded-dish-card";
    card.dataset.itemId = item.id;
    card.innerHTML = `
      <img src="${IMG_PATH}${item.image}" alt="${item.name}"
           onerror="this.onerror=null; this.removeAttribute('src'); this.style.background='var(--color-ink)';">
      <div class="exploded-dish-card-label">
        <h3>${item.name}</h3>
        <span>Click to explore ingredients</span>
      </div>
    `;
    card.addEventListener("click", () => openExplodedView(item));
    container.appendChild(card);
  });
}

function openExplodedView(item) {
  const overlay = document.getElementById("explodedOverlay");
  const canvas = document.getElementById("explodedCanvas");
  const infoBar = document.getElementById("explodedInfoBar");

  canvas.innerHTML = renderExplodedCanvas(item);
  infoBar.innerHTML = `<h3>${item.name}</h3><p>Total portion &asymp; ${item.portionWeight}</p>`;

  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function renderExplodedCanvas(item) {
  const ings = item.ingredients || [];
  const total = ings.length;

  const nodeHTML = ings
    .map((ing, i) => {
      const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
      const rx = 40;
      const ry = 38;
      const left = 50 + rx * Math.cos(angle);
      const top = 50 + ry * Math.sin(angle);
      const delay = i * 0.08;
      return `
      <div class="exploded-ing-node" style="left:${left}%; top:${top}%; animation-delay:${delay}s;">
        <div class="ing-line"></div>
        <div class="ing-dot"></div>
        <span class="ing-label">${ing.name}</span>
        <span class="ing-amount">${ing.amount}</span>
      </div>`;
    })
    .join("");

  return `
    <div class="exploded-dish-center">
      <img src="${IMG_PATH}${item.image}" alt="${item.name}"
           onerror="this.onerror=null; this.removeAttribute('src'); this.style.background='var(--color-ink)';">
    </div>
    ${nodeHTML}
  `;
}

function closeExplodedView() {
  const overlay = document.getElementById("explodedOverlay");
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function bindExplodedEvents() {
  document.getElementById("explodedClose")?.addEventListener("click", closeExplodedView);
  document.getElementById("explodedBackdrop")?.addEventListener("click", closeExplodedView);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeExplodedView();
  });
}