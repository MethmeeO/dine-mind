requireCustomerSession();
const session = getCustomerSession();
document.getElementById("tableInfo").textContent = `Table ${session.table_number}`;

const FALLBACK_ICONS = ["🍽️", "🥗", "🍲", "🥘", "🍜"];
function fallbackIconFor(id) {
  return FALLBACK_ICONS[id % FALLBACK_ICONS.length];
}
function initialsFor(name) {
  return (name || "?").trim().slice(0, 2).toUpperCase();
}

function calcTotals(orders) {
  const subtotal = orders.reduce((sum, o) => sum + o.dish_price * o.quantity, 0);
  const gst = subtotal * 0.1;
  const total = subtotal + gst;
  return { subtotal, gst, total };
}

let latestOrders = [];

async function loadCart() {
  const orders = await customerApiGet(`/orders/${session.table_id}`);
  latestOrders = orders || [];

  renderMineView(latestOrders);
  renderGroupView(latestOrders);

  if (latestOrders.length > 0) {
    const { subtotal, gst, total } = calcTotals(latestOrders);
    // save so checkout + bill-split pages don't need to refetch
    sessionStorage.setItem("dinemind_cart_snapshot", JSON.stringify({ orders: latestOrders, subtotal, gst, total }));
  }
}

// ---------- "My Items" view (your own editable cart) ----------
function renderMineView(orders) {
  const cartItems = document.getElementById("cartItems");
  const cartTotals = document.getElementById("cartTotals");

  if (!orders || orders.length === 0) {
    cartItems.innerHTML = `<div class="empty-cart">Your cart is empty — head back to the menu to add something!</div>`;
    cartTotals.innerHTML = "";
    return;
  }

  cartItems.innerHTML = orders
    .map((o) => {
      const thumb = o.dish_image
        ? `<img src="${o.dish_image}" alt="${o.dish_name}">`
        : fallbackIconFor(o.dish_id);
      return `
      <div class="cart-item">
        <div class="item-thumb">${thumb}</div>
        <div class="item-details">
          <div class="item-name">${o.dish_name}</div>
          <div class="item-nickname">Ordered by ${o.nickname}</div>
          <div class="item-price">$${(o.dish_price * o.quantity).toFixed(2)}</div>
        </div>
        <div class="qty-stepper" data-order-id="${o.id}">
          <button class="qty-minus" aria-label="Remove one">&minus;</button>
          <span class="qty-value">${o.quantity}</span>
          <button class="qty-plus" aria-label="Add one more">+</button>
        </div>
      </div>`;
    })
    .join("");

  const { subtotal, gst, total } = calcTotals(orders);
  cartTotals.innerHTML = `
    <div class="total-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    <div class="total-row"><span>GST (10%)</span><span>$${gst.toFixed(2)}</span></div>
    <div class="total-row grand"><span>Total</span><span>$${total.toFixed(2)}</span></div>
  `;
}

// ---------- "Group Picks" view (everyone at the table, with copy-to-mine) ----------
function renderGroupView(orders) {
  const groupView = document.getElementById("groupView");

  if (!orders || orders.length === 0) {
    groupView.innerHTML = `<div class="empty-cart">Nobody's ordered anything yet.</div>`;
    return;
  }

  // group orders by nickname, preserving first-seen order of people
  const byPerson = {};
  const peopleOrder = [];
  orders.forEach((o) => {
    if (!byPerson[o.nickname]) {
      byPerson[o.nickname] = [];
      peopleOrder.push(o.nickname);
    }
    byPerson[o.nickname].push(o);
  });

  groupView.innerHTML = peopleOrder
    .map((nickname) => {
      const isYou = nickname === session.nickname;
      const items = byPerson[nickname]
        .map((o) => {
          const copyControl = isYou
            ? "" // it's your own order, nothing to copy — edit it in "My Items" instead
            : `<button class="copy-btn" data-dish-id="${o.dish_id}" aria-label="Add this to my order">+</button>`;
          return `
          <div class="group-item">
            <span class="group-item-name">${o.dish_name} <span class="group-item-qty">&times;${o.quantity}</span></span>
            <span class="group-item-price">$${(o.dish_price * o.quantity).toFixed(2)}</span>
            ${copyControl}
          </div>`;
        })
        .join("");

      return `
        <div class="person-group">
          <div class="person-group-header">
            <span class="person-avatar">${initialsFor(nickname)}</span>
            <span class="person-name">${nickname}${isYou ? '<span class="you-tag">You</span>' : ""}</span>
          </div>
          ${items}
        </div>`;
    })
    .join("");
}

// ---------- Interactions ----------
document.getElementById("cartItems").addEventListener("click", async (e) => {
  const minusBtn = e.target.closest(".qty-minus");
  const plusBtn = e.target.closest(".qty-plus");
  if (!minusBtn && !plusBtn) return;

  const stepper = e.target.closest(".qty-stepper");
  const orderId = stepper.dataset.orderId;
  const currentQty = Number(stepper.querySelector(".qty-value").textContent);
  const newQty = plusBtn ? currentQty + 1 : currentQty - 1;

  if (newQty <= 0) {
    await customerApiDelete(`/orders/${orderId}`);
  } else {
    await customerApiPut(`/orders/${orderId}`, { quantity: newQty });
  }
  loadCart();
});

document.getElementById("groupView").addEventListener("click", async (e) => {
  const copyBtn = e.target.closest(".copy-btn");
  if (!copyBtn) return;
  if (copyBtn.classList.contains("copied")) return; // avoid double-firing mid-animation

  const dishId = Number(copyBtn.dataset.dishId);
  copyBtn.classList.add("copied");
  copyBtn.textContent = "✓";

  try {
    await customerApiPost("/orders", {
      table_id: session.table_id,
      nickname: session.nickname,
      dish_id: dishId,
      quantity: 1,
    });
  } catch (err) {
    console.warn("Couldn't copy this item yet:", err);
  }

  setTimeout(loadCart, 400); // brief pause so the ✓ is actually visible before the view refreshes
});

// ---------- View toggle ----------
const mineBtn = document.getElementById("mineBtn");
const groupBtn = document.getElementById("groupBtn");
const mineView = document.getElementById("mineView");
const groupView = document.getElementById("groupView");

mineBtn.addEventListener("click", () => {
  mineBtn.classList.add("active");
  groupBtn.classList.remove("active");
  mineView.style.display = "block";
  groupView.style.display = "none";
});
groupBtn.addEventListener("click", () => {
  groupBtn.classList.add("active");
  mineBtn.classList.remove("active");
  groupView.style.display = "block";
  mineView.style.display = "none";
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
  window.location.href = "../checkout/index.html";
});
document.getElementById("splitBtn").addEventListener("click", () => {
  window.location.href = "../bill-split/index.html";
});

// ---------- Mobile nav toggle ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

loadCart();