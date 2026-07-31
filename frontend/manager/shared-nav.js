document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("navToggle");
  const navLinks = document.querySelector(".nav-links");
  if (!toggleBtn || !navLinks) return;
 
  toggleBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });
});