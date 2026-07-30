requireLogin();
 
const tagTable = document.getElementById("tagTable");
const logoutBtn = document.getElementById("logoutBtn");
const TAGS = ["low_sodium", "low_sugar", "low_cholesterol"];
const TAG_LABELS = { low_sodium: "Low Sodium", low_sugar: "Low Sugar", low_cholesterol: "Low Cholesterol" };
 
async function loadTags() {
  const dishes = await apiGet("/eldercare");
  if (!dishes) return;
 
  const header = `
    <div class="tag-row header">
      <div>Dish</div>
      ${TAGS.map((t) => `<div class="tag-cell">${TAG_LABELS[t]}</div>`).join("")}
    </div>`;
 
  const rows = dishes
    .map(
      (d) => `
      <div class="tag-row" data-dish-id="${d.id}">
        <div class="dish-name">${d.name}</div>
        ${TAGS.map(
          (t) => `
          <div class="tag-cell">
            <input type="checkbox" data-tag="${t}" ${d.tags.includes(t) ? "checked" : ""}>
          </div>`
        ).join("")}
      </div>`
    )
    .join("");
 
  tagTable.innerHTML = header + rows + `<p class="save-hint" style="padding:0 20px 16px;">Changes save automatically when you tick a box.</p>`;
 
  // Save immediately whenever a checkbox is toggled
  tagTable.querySelectorAll(".tag-row[data-dish-id]").forEach((row) => {
    const dishId = row.dataset.dishId;
    row.querySelectorAll("input[type=checkbox]").forEach((box) => {
      box.addEventListener("change", async () => {
        const checkedTags = Array.from(row.querySelectorAll("input[type=checkbox]:checked")).map(
          (b) => b.dataset.tag
        );
        await apiPost("/eldercare", { dish_id: Number(dishId), tags: checkedTags });
      });
    });
  });
}
 
logoutBtn.addEventListener("click", () => {
  clearSession();
  window.location.href = "../login/index.html";
});
 
loadTags();