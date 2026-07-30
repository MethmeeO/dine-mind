const confirmBox = document.getElementById("confirmBox");
const chosenPlan = document.getElementById("chosenPlan");
const continueBtn = document.getElementById("continueBtn");
 
document.querySelectorAll(".plan-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const plan = btn.dataset.plan;
    chosenPlan.textContent = `${plan}`;
    confirmBox.style.display = "block";
    confirmBox.scrollIntoView({ behavior: "smooth" });
    // remembers the chosen plan so the register page could show it later, if wanted
    localStorage.setItem("dinemind_chosen_plan", plan);
  });
});
 
continueBtn.addEventListener("click", () => {
  window.location.href = "../login/index.html";
});