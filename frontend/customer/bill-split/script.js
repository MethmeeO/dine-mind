requireCustomerSession();

const snapshot = JSON.parse(sessionStorage.getItem("dinemind_cart_snapshot") || "null");
const splitContent = document.getElementById("splitContent");
const evenBtn = document.getElementById("evenBtn");
const ownBtn = document.getElementById("ownBtn");

if (!snapshot || snapshot.orders.length === 0) {
  splitContent.innerHTML = `<p style="text-align:center;color:var(--color-subtext);">Your cart is empty — go back and add something first.</p>`;
} else {
  renderEvenSplit();
}

function uniqueNicknames() {
  return [...new Set(snapshot.orders.map((o) => o.nickname))];
}

function renderEvenSplit() {
  evenBtn.classList.add("active");
  ownBtn.classList.remove("active");

  const people = uniqueNicknames();
  const share = snapshot.total / people.length;

  splitContent.innerHTML = `
    <div class="split-card">
      <div class="split-row name"><span>Total bill</span><span>$${snapshot.total.toFixed(2)}</span></div>
      <div class="split-row"><span>Split between</span><span>${people.length} ${people.length === 1 ? "person" : "people"}</span></div>
      <div class="split-row share"><span>Each pays</span><span>$${share.toFixed(2)}</span></div>
    </div>
    <p style="font-size:12px;color:var(--color-subtext);text-align:center;">${people.join(", ")}</p>
  `;
}

function renderOwnItems() {
  ownBtn.classList.add("active");
  evenBtn.classList.remove("active");

  const byPerson = {};
  snapshot.orders.forEach((o) => {
    byPerson[o.nickname] = (byPerson[o.nickname] || 0) + o.dish_price * o.quantity;
  });

  splitContent.innerHTML = Object.entries(byPerson)
    .map(([nickname, amount]) => {
      const gst = amount * 0.1;
      const total = amount + gst;
      return `
      <div class="split-card">
        <div class="split-row name"><span>${nickname}</span><span></span></div>
        <div class="split-row"><span>Subtotal</span><span>$${amount.toFixed(2)}</span></div>
        <div class="split-row"><span>GST (10%)</span><span>$${gst.toFixed(2)}</span></div>
        <div class="split-row share"><span>Owes</span><span>$${total.toFixed(2)}</span></div>
      </div>`;
    })
    .join("");
}

evenBtn.addEventListener("click", renderEvenSplit);
ownBtn.addEventListener("click", renderOwnItems);

document.getElementById("backBtn").addEventListener("click", () => {
  window.location.href = "../cart/index.html";
});
