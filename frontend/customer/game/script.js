// ===========================================================
// Dine Mind — Mint Match
// A memory-matching game with a Solo mode and a "War Mode"
// (turn-based team competition, played together on one device).
// ===========================================================

// 8 pairs = 16 cards. Emoji keeps this working with zero image
// files needed — swap these for your own icon set later if you want.
const ICONS = ["🍓", "🍯", "🥞", "🍳", "🍵", "🍪", "🍫", "🍇"];

// Placeholder "War Mode" roster — swap these for real player names
// later (e.g. pulled from getCustomerSession() nicknames once people
// have joined the table via Quick Join).
const TEAMS = {
  A: [
    { name: "Commander Kiki", color: "#2D9CDB" },
    { name: "Tactician Tom", color: "#2D9CDB" },
  ],
  B: [
    { name: "Strategist Sarah", color: "#E85D75" },
    { name: "Captain Carl", color: "#E85D75" },
  ],
};

// ---------- State ----------
let cards = [];
let flippedCards = [];
let matchedCount = 0;
let moveCount = 0;
let boardLocked = false;

let mode = "solo"; // "solo" | "war"
let warActive = false;
let currentTeam = "A";
let scoreA = 0;
let scoreB = 0;

let timerInterval = null;
let secondsElapsed = 0;

// ---------- DOM refs ----------
const boardEl = document.getElementById("board");
const moveCountEl = document.getElementById("moveCount");
const matchCountEl = document.getElementById("matchCount");
const timerEl = document.getElementById("timer");
const playBtn = document.getElementById("playBtn");
const soloScoreboard = document.getElementById("soloScoreboard");
const warPanel = document.getElementById("warPanel");
const teamMembersEl = document.getElementById("teamMembers");
const scoreAEl = document.getElementById("scoreA");
const scoreBEl = document.getElementById("scoreB");
const turnIndicatorEl = document.getElementById("turnIndicator");
const startGroupBtn = document.getElementById("startGroupBtn");
const winModal = document.getElementById("winModal");
const winTitle = document.getElementById("winTitle");
const winDetail = document.getElementById("winDetail");
const playAgainBtn = document.getElementById("playAgainBtn");

// ===========================================================
// Setup
// ===========================================================

function renderTeamMembers() {
  teamMembersEl.innerHTML = "";
  ["A", "B"].forEach((team) => {
    TEAMS[team].forEach((member) => {
      const initials = member.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

      const row = document.createElement("div");
      row.className = "member";
      row.innerHTML = `
        <span class="member-avatar" style="background:${member.color}">${initials}</span>
        <span class="member-name">${member.name}</span>
      `;
      teamMembersEl.appendChild(row);
    });
  });
}

function shuffledDeck() {
  const deck = [...ICONS, ...ICONS];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function buildBoard() {
  boardEl.innerHTML = "";
  cards = shuffledDeck().map((icon, index) => ({ icon, index, matched: false }));

  cards.forEach((card) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card";
    cardEl.dataset.index = card.index;
    cardEl.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back">?</div>
        <div class="card-face card-front">${card.icon}</div>
      </div>
    `;
    cardEl.addEventListener("click", () => handleCardClick(card.index, cardEl));
    boardEl.appendChild(cardEl);
  });
}

function resetGameState() {
  flippedCards = [];
  matchedCount = 0;
  moveCount = 0;
  boardLocked = false;
  scoreA = 0;
  scoreB = 0;
  currentTeam = "A";
  warActive = false;

  moveCountEl.textContent = "0";
  matchCountEl.textContent = "0";
  scoreAEl.textContent = "0";
  scoreBEl.textContent = "0";
  turnIndicatorEl.textContent = "Team A's turn";
  startGroupBtn.disabled = false;
  startGroupBtn.textContent = "Start Group Match";

  stopTimer();
  secondsElapsed = 0;
  timerEl.textContent = "0:00";

  winModal.classList.remove("visible");
}

function startGame() {
  resetGameState();
  buildBoard();
  if (mode === "solo") startTimer();

  // In war mode, the board stays locked (dimmed, with a hint) until
  // "Start Group Match" is pressed — this makes that lock visible instead
  // of cards just silently doing nothing when tapped.
  if (mode === "war" && !warActive) {
    boardEl.classList.add("board-locked");
  } else {
    boardEl.classList.remove("board-locked");
  }
}

// ===========================================================
// Timer (solo mode only)
// ===========================================================

function startTimer() {
  stopTimer();
  timerInterval = setInterval(() => {
    secondsElapsed++;
    const mins = Math.floor(secondsElapsed / 60);
    const secs = String(secondsElapsed % 60).padStart(2, "0");
    timerEl.textContent = `${mins}:${secs}`;
  }, 1000);
}
function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

// ===========================================================
// Gameplay
// ===========================================================

function handleCardClick(index, cardEl) {
  if (boardLocked) return;
  if (cardEl.classList.contains("flipped") || cardEl.classList.contains("matched")) return;
  if (mode === "war" && !warActive) return; // must press "Start Group Match" first

  cardEl.classList.add("flipped");
  flippedCards.push({ index, el: cardEl });

  if (flippedCards.length === 2) {
    moveCount++;
    moveCountEl.textContent = moveCount;
    boardLocked = true;

    const [first, second] = flippedCards;
    const isMatch = cards[first.index].icon === cards[second.index].icon;

    if (isMatch) {
      setTimeout(() => resolveMatch(first, second), 350);
    } else {
      setTimeout(() => resolveMismatch(first, second), 700);
    }
  }
}

function resolveMatch(first, second) {
  first.el.classList.add("matched");
  second.el.classList.add("matched");
  matchedCount++;
  matchCountEl.textContent = matchedCount;

  if (mode === "war") {
    if (currentTeam === "A") { scoreA++; scoreAEl.textContent = scoreA; }
    else { scoreB++; scoreBEl.textContent = scoreB; }
    // correct match = same team goes again (common house rule)
    turnIndicatorEl.textContent = `Team ${currentTeam}'s turn (matched — go again!)`;
  }

  flippedCards = [];
  boardLocked = false;

  if (matchedCount === ICONS.length) endGame();
}

function resolveMismatch(first, second) {
  first.el.classList.remove("flipped");
  second.el.classList.remove("flipped");
  first.el.classList.add("wrong");
  second.el.classList.add("wrong");
  setTimeout(() => {
    first.el.classList.remove("wrong");
    second.el.classList.remove("wrong");
  }, 350);

  flippedCards = [];
  boardLocked = false;

  if (mode === "war") {
    currentTeam = currentTeam === "A" ? "B" : "A";
    turnIndicatorEl.textContent = `Team ${currentTeam}'s turn`;
  }
}

function endGame() {
  stopTimer();
  if (mode === "solo") {
    winTitle.textContent = "You matched them all!";
    winDetail.textContent = `${moveCount} moves · ${timerEl.textContent}`;
    reportGameResult({ mode: "solo", moves: moveCount, duration_seconds: secondsElapsed });
  } else {
    let resultText, winner;
    if (scoreA > scoreB) { resultText = `Team A wins! ${scoreA} – ${scoreB}`; winner = "A"; }
    else if (scoreB > scoreA) { resultText = `Team B wins! ${scoreB} – ${scoreA}`; winner = "B"; }
    else { resultText = `It's a tie! ${scoreA} – ${scoreB}`; winner = "tie"; }
    winTitle.textContent = resultText;
    winDetail.textContent = "Great game — rematch?";
    reportGameResult({ mode: "war", team_a_score: scoreA, team_b_score: scoreB, winner });
  }
  winModal.classList.add("visible");
}

// Logs the finished game to the manager's Gamification Studio. Works even if
// nobody's joined a table yet (table_id just comes through as null then) —
// this never blocks the win screen from showing, win/lose UI always works
// even if this call fails or the backend isn't reachable.
function reportGameResult(payload) {
  const session = (typeof getCustomerSession === "function") ? getCustomerSession() : null;
  if (typeof customerApiPost !== "function") return;
  customerApiPost("/game", { table_id: session ? session.table_id : null, ...payload }).catch((err) => {
    console.warn("Couldn't log this game result yet:", err);
  });
}

// ===========================================================
// Mode switching
// ===========================================================

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mode = btn.dataset.mode;

    if (mode === "war") {
      soloScoreboard.style.display = "none";
      warPanel.classList.add("visible");
    } else {
      soloScoreboard.style.display = "flex";
      warPanel.classList.remove("visible");
    }
    startGame();
  });
});

startGroupBtn.addEventListener("click", () => {
  warActive = true;
  startGroupBtn.disabled = true;
  startGroupBtn.textContent = "Match in progress…";
  boardEl.classList.remove("board-locked");
});

playBtn.addEventListener("click", startGame);
playAgainBtn.addEventListener("click", startGame);

// ---------- Mobile nav toggle (same pattern as home page) ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

// ---------- Init ----------
renderTeamMembers();
startGame();