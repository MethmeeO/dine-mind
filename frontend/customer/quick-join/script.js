const joinForm = document.getElementById("joinForm");
const errorBox = document.getElementById("errorBox");

joinForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.style.display = "none";

  const table_number = document.getElementById("tableNumber").value;
  const nickname = document.getElementById("nickname").value.trim();

  try {
    const data = await customerApiPost("/tables/join", { table_number, nickname });
    if (!data.table_id) {
      errorBox.textContent = data.message || "Couldn't join the table.";
      errorBox.style.display = "block";
      return;
    }

    saveCustomerSession({
      table_id: data.table_id,
      table_number: data.table_number,
      room_code: data.room_code,
      nickname: data.nickname,
    });

    window.location.href = "../menu/index.html";
  } catch (err) {
    errorBox.textContent = "Couldn't reach the server. Is the backend running?";
    errorBox.style.display = "block";
  }
});
