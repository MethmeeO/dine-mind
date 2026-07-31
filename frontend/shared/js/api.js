// Central place for every manager page to talk to the backend.
const API_BASE = "http://localhost:4000/api";
// Pages nested deeper than one folder can override this before loading this script:
// <script>window.DINEMIND_LOGIN_PATH = "../../login/index.html";</script>
const LOGIN_REDIRECT = window.DINEMIND_LOGIN_PATH || "../login/index.html";
<<<<<<< HEAD

function getToken() {
  return localStorage.getItem("dinemind_token");
}

=======
 
function getToken() {
  return localStorage.getItem("dinemind_token");
}
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
function setSession(token, user) {
  localStorage.setItem("dinemind_token", token);
  localStorage.setItem("dinemind_user", JSON.stringify(user));
}
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
function clearSession() {
  localStorage.removeItem("dinemind_token");
  localStorage.removeItem("dinemind_user");
}
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
function getCurrentUser() {
  const raw = localStorage.getItem("dinemind_user");
  return raw ? JSON.parse(raw) : null;
}
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
// Redirects back to login if there's no token — call this at the top of every protected page
function requireLogin() {
  if (!getToken()) {
    window.location.href = LOGIN_REDIRECT;
  }
}
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (res.status === 401) {
    clearSession();
    window.location.href = LOGIN_REDIRECT;
    return;
  }
  return res.json();
}
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
async function apiSend(path, method, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(body),
  });
  if (res.status === 401) {
    clearSession();
    window.location.href = LOGIN_REDIRECT;
    return;
  }
  return res.json();
}
<<<<<<< HEAD

=======
 
>>>>>>> 8ebe565e44954dca506b03dd72ffc53c0b1eceee
const apiPost = (path, body) => apiSend(path, "POST", body);
const apiPut = (path, body) => apiSend(path, "PUT", body);
const apiDelete = (path) => apiSend(path, "DELETE", {});