const API_BASE = "http://localhost:4000/api";
 
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const showRegisterLink = document.getElementById("showRegister");
const errorBox = document.getElementById("errorBox");
 
function showError(message) {
  errorBox.textContent = message;
  errorBox.style.display = "block";
}
 
function hideError() {
  errorBox.style.display = "none";
}
 
showRegisterLink.addEventListener("click", (e) => {
  e.preventDefault();
  const showingLogin = loginForm.style.display !== "none";
  loginForm.style.display = showingLogin ? "none" : "block";
  registerForm.style.display = showingLogin ? "block" : "none";
  showRegisterLink.parentElement.style.display = showingLogin ? "none" : "block";
  hideError();
});
 
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
 
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
 
    if (!res.ok) {
      showError(data.message || "Login failed.");
      return;
    }
 
    setSession(data.token, data.user);
    window.location.href = "../menu-editor/index.html";
  } catch (err) {
    showError("Couldn't reach the server. Is your backend running?");
  }
});
 
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();
  const name = document.getElementById("regName").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;
 
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role: "manager" }),
    });
    const data = await res.json();
 
    if (!res.ok) {
      showError(data.message || "Registration failed.");
      return;
    }
 
    alert("Account created! You can now log in.");
    registerForm.style.display = "none";
    loginForm.style.display = "block";
    document.getElementById("email").value = email;
  } catch (err) {
    showError("Couldn't reach the server. Is your backend running?");
  }
});