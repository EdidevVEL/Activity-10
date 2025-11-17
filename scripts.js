const STATS_KEY = "a10-stats"; // Stores game statistics
const GAME_KEY = "a10-game";   // Stores current game state

/*check to confirm the browser supports localStorage.*/
function hasStorage() {
  try {
    localStorage.setItem("_test", "1");
    localStorage.removeItem("_test");
    return true;
  } catch {
    return false;
  }
}

/* Logs to both console AND the #output */
function log(msg) {
  console.log(msg);
  const out = document.getElementById("output");
  if (out) {
    const line = document.createElement("div");
    line.textContent = msg;
    out.appendChild(line);
  }
}


/*shows  setItem()  getItem()  removeItem() storing strings objects arrays JSON.stringify() JSON.parse() checking for support*/
function demoLocalStorage() {
  if (!hasStorage()) {
    log("localStorage not supported in this browser.");
    return;
  }

  log("logging");

  //  Store a STRING 
  localStorage.setItem("a10-string", "localStorage");
  log("Stored string: " + localStorage.getItem("a10-string"));

  //  Store an OBJECT 
  const obj = { name: "TicTacToe", version: 1 };
  
  localStorage.setItem("a10-object", JSON.stringify(obj));
  // JSON.parse() converts it back to an object
  log("Stored object: " + JSON.stringify(JSON.parse(localStorage.getItem("a10-object"))));

  //  Store an ARRAY 
  const arr = ["X", "O", "Draw"];
  localStorage.setItem("a10-array", JSON.stringify(arr));
  log("Stored array: " + JSON.stringify(JSON.parse(localStorage.getItem("a10-array"))));

  //  removeItem() 
  localStorage.removeItem("a10-string");
  log("After removeItem(), a10-string = " + localStorage.getItem("a10-string"));

  //  Mention clear() 
  log("To clear ALL localStorage, call clearAllStoredData() or localStorage.clear().");
}


function clearAllStoredData() {
  if (!hasStorage()) return;
  localStorage.clear();
  log("All localStorage data has been cleared.");
}




function emptyBoard() {
  return [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];

}

/* Game state object */
let gameState = {
  board: emptyBoard(),
  currentPlayer: "X",
  status: "playing",
  winner: null,
};

// Statistics object*/
let stats = {
  xWins: 0,
  oWins: 0,
  draws: 0,
  totalGames: 0,
};

// DOM references declared globally for easy access
let cells, statusText;
let statsX, statsO, statsD, statsTotal;


// Updates the statistics UI on the page*/
function updateStatsUI() {
  statsX.textContent = `X Wins: ${stats.xWins}`;
  statsO.textContent = `O Wins: ${stats.oWins}`;
  statsD.textContent = `Draws: ${stats.draws}`;
  statsTotal.textContent = `Total Games: ${stats.totalGames}`;
}

// Saves statistics to localStorage using JSON serialization
function saveStats() {
  if (!hasStorage()) return;
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

// Loads statistics from localStorage and updates UI
function loadStats() {
  if (!hasStorage()) return updateStatsUI();

  const saved = localStorage.getItem(STATS_KEY);
  if (saved) {
    stats = { ...stats, ...JSON.parse(saved) };
  }
  updateStatsUI();
}


//Saves the entire game state object to localStorage

function saveGameState() {
  if (!hasStorage()) return;
  localStorage.setItem(GAME_KEY, JSON.stringify(gameState));
}

// Loads a saved game state from localStorage and updates the UI Returns true if a saved game was loaded, false otherwise
function loadGameState() {
  if (!hasStorage()) return false;

  const saved = localStorage.getItem(GAME_KEY);
  if (!saved) return false;

  const data = JSON.parse(saved);

  if (!data.board || !data.currentPlayer) return false;

  gameState = { ...gameState, ...data };
  applyBoardToUI();
  updateStatusText();
  return true;
}

// Updates the status message area 
 
function setStatusClass(cls) {
  statusText.classList.remove("status-info", "status-win", "status-draw");
  if (cls) statusText.classList.add(cls);
}

function updateStatusText() {
  if (gameState.status === "won") {
    setStatusClass("status-win");
    statusText.textContent = `Player ${gameState.winner} wins!`;
  } else if (gameState.status === "draw") {
    setStatusClass("status-draw");
    statusText.textContent = "It's a draw!";
  } else {
    setStatusClass("status-info");
    statusText.textContent = `Current Player: ${gameState.currentPlayer}`;
  }
}


//All winning combinations needed to detect a Tic-Tac-Toe win:

 
const WIN_LINES = [
  [0, 1, 2], // row 1
  [3, 4, 5], // row 2
  [6, 7, 8], // row 3
  [0, 3, 6], // col 1
  [1, 4, 7], // col 2
  [2, 5, 8], // col 3
  [0, 4, 8], // diag
  [2, 4, 6], // diag
];

//Checks the board for a winner 
function checkWinner(board3x3) {
  const b = board3x3.flat();

  for (const [a, bIdx, c] of WIN_LINES) {
    if (b[a] && b[a] === b[bIdx] && b[a] === b[c]) {
      return { player: b[a], line: [a, bIdx, c] };
    }
  }
  return null;
}

//Checks if all cells are filled and no winner exists.

function checkDraw(board3x3) {
  return board3x3.flat().every(cell => cell !== "");
}


//Starts a completely new game clears board resets status sets current player to X refreshes UI
 
function newGame() {
  gameState.board = emptyBoard();
  gameState.currentPlayer = "X";
  gameState.status = "playing";
  gameState.winner = null;

  applyBoardToUI();
  updateStatusText();
  saveGameState(); 
}

//Places 'X' or 'O' at the correct index in the board auto-saves afterward 
 
function handleMove(index) {
  if (gameState.status !== "playing") return;

  const row = Math.floor(index / 3);
  const col = index % 3;

  if (gameState.board[row][col] !== "") return; // cell already taken

  // Place mark
  gameState.board[row][col] = gameState.currentPlayer;

  // Update UI version of grid
  applyBoardToUI();

  // Check for winner or draw
  const winnerInfo = checkWinner(gameState.board);

  if (winnerInfo) {
    // A player won
    gameState.status = "won";
    gameState.winner = winnerInfo.player;

    // Update stats
    if (winnerInfo.player === "X") stats.xWins++;
    if (winnerInfo.player === "O") stats.oWins++;
    stats.totalGames++;
    saveStats();

  } else if (checkDraw(gameState.board)) {
    // It's a draw
    gameState.status = "draw";
    stats.draws++;
    stats.totalGames++;
    saveStats();

  } else {
    // Continue game
    gameState.currentPlayer =
      gameState.currentPlayer === "X" ? "O" : "X";
  }

  updateStatusText();
  updateStatsUI();

  // Automatically save game after each move 
  saveGameState();
}

// Updates the board UI to match gameState.board
function applyBoardToUI() {
  gameState.board.flat().forEach((value, idx) => {
    const cell = cells[idx];
    cell.textContent = value;
    cell.disabled = value !== "" || gameState.status !== "playing";

    // Set color class if needed
    cell.classList.remove("player-x", "player-o");
    if (value === "X") cell.classList.add("player-x");
    if (value === "O") cell.classList.add("player-o");
  });
}


document.addEventListener("DOMContentLoaded", () => {
  // Load HTML references
  cells = document.querySelectorAll(".cell");
  statusText = document.getElementById("status-text");

  statsX = document.getElementById("stats-x-wins");
  statsO = document.getElementById("stats-o-wins");
  statsD = document.getElementById("stats-draws");
  statsTotal = document.getElementById("stats-total-games");

 
  demoLocalStorage();

  // Load statistics 
  loadStats();

  // Load saved game or start a fresh one 
  if (!loadGameState()) {
    newGame();
  }

  // Cell click handlers
  cells.forEach(cell => {
    cell.addEventListener("click", e => {
      const idx = parseInt(e.target.dataset.index, 10);
      handleMove(idx);
    });
  });

  // start new game
  document.getElementById("new-game-btn").addEventListener("click", newGame);

  // reset stats
  document.getElementById("reset-stats-btn").addEventListener("click", () => {
    if (!confirm("Reset all game statistics?")) return;

    stats = { xWins: 0, oWins: 0, draws: 0, totalGames: 0 };
    saveStats();
    updateStatsUI();
  });

  log("Game ready. Click a cell to play!");
});
