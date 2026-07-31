requireLogin();
<<<<<<< HEAD

const invoiceBody = document.getElementById("invoiceBody");
const totalRevenue = document.getElementById("totalRevenue");
const logoutBtn = document.getElementById("logoutBtn");

async function loadInvoices() {
  const invoices = await apiGet("/payments");
  if (!invoices) return;

=======
 
const invoiceBody = document.getElementById("invoiceBody");
const totalRevenue = document.getElementById("totalRevenue");
const logoutBtn = document.getElementById("logoutBtn");
 
async function loadInvoices() {
  const invoices = await apiGet("/payments");
  if (!invoices) return;
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
  if (invoices.length === 0) {
    invoiceBody.innerHTML = `<tr><td colspan="6" class="empty-state">No payments yet — invoices will show up here once customers check out.</td></tr>`;
    totalRevenue.textContent = "Total: $0.00";
    return;
  }
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
  let total = 0;
  invoiceBody.innerHTML = invoices
    .map((inv) => {
      total += Number(inv.total);
      return `
      <tr>
        <td>#${inv.id}</td>
        <td>Table ${inv.table_number ?? "—"}</td>
        <td>$${Number(inv.subtotal).toFixed(2)}</td>
        <td>$${Number(inv.gst).toFixed(2)}</td>
        <td><strong>$${Number(inv.total).toFixed(2)}</strong></td>
        <td>${inv.paid_at ?? "—"}</td>
      </tr>`;
    })
    .join("");
<<<<<<< HEAD

  totalRevenue.textContent = `Total: $${total.toFixed(2)}`;
}

=======
 
  totalRevenue.textContent = `Total: $${total.toFixed(2)}`;
}
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "../login/index.html";
});
<<<<<<< HEAD

loadInvoices();
=======
 
loadInvoices();
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
