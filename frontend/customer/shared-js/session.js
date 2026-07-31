// Tracks the customer's current table session across all customer pages
const CUSTOMER_API_BASE = "http://localhost:4000/api";

function saveCustomerSession(data) {
  localStorage.setItem("dinemind_customer_session", JSON.stringify(data));
}

function getCustomerSession() {
  const raw = localStorage.getItem("dinemind_customer_session");
  return raw ? JSON.parse(raw) : null;
}

function clearCustomerSession() {
  localStorage.removeItem("dinemind_customer_session");
}

// Call at the top of every page except Quick Join — sends them back if they haven't joined yet
function requireCustomerSession() {
  if (!getCustomerSession()) {
    window.location.href = "../quick-join/index.html";
  }
}

async function customerApiGet(path) {
  const res = await fetch(`${CUSTOMER_API_BASE}${path}`);
  return res.json();
}

async function customerApiSend(path, method, body) {
  const res = await fetch(`${CUSTOMER_API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

const customerApiPost = (path, body) => customerApiSend(path, "POST", body);
const customerApiPut = (path, body) => customerApiSend(path, "PUT", body);
const customerApiDelete = (path) => customerApiSend(path, "DELETE", {});
