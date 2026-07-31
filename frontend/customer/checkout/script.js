requireCustomerSession();
const session = getCustomerSession();

const snapshot = JSON.parse(sessionStorage.getItem("dinemind_cart_snapshot") || "null");
const summary = document.getElementById("summary");
const payBtn = document.getElementById("payBtn");
const receipt = document.getElementById("receipt");

if (!snapshot || snapshot.orders.length === 0) {
  summary.innerHTML = `<p style="text-align:center;color:var(--color-subtext);">Your cart is empty.</p>`;
  payBtn.disabled = true;
} else {
  summary.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>$${snapshot.subtotal.toFixed(2)}</span></div>
    <div class="summary-row"><span>GST (10%)</span><span>$${snapshot.gst.toFixed(2)}</span></div>
    <div class="summary-row grand"><span>Total</span><span>$${snapshot.total.toFixed(2)}</span></div>
  `;
}

payBtn.addEventListener("click", async () => {
  payBtn.disabled = true;
  payBtn.textContent = "Processing payment...";

  // Simulates the PayPal Sandbox button — replace with the real PayPal JS SDK when ready
  const invoice = await customerApiPost("/payments", {
    table_id: session.table_id,
    subtotal: snapshot.subtotal,
  });

  await fetch(`http://localhost:4000/api/tables/${session.table_id}/close`, { method: "POST" });

  payBtn.style.display = "none";
  receipt.style.display = "block";
  receipt.innerHTML = `
    <h2>Payment Successful!</h2>
    <div class="invoice-num">Tax Invoice #${invoice.id}</div>
    <div class="receipt-row"><span>Subtotal</span><span>$${Number(invoice.subtotal).toFixed(2)}</span></div>
    <div class="receipt-row"><span>GST (10%)</span><span>$${Number(invoice.gst).toFixed(2)}</span></div>
    <div class="receipt-row grand"><span>Total Paid</span><span>$${Number(invoice.total).toFixed(2)}</span></div>
  `;

  sessionStorage.removeItem("dinemind_cart_snapshot");
  clearCustomerSession();
});

document.getElementById("backBtn").addEventListener("click", () => {
  window.location.href = "../cart/index.html";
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