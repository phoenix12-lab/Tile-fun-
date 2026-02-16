const board = document.getElementById("board");
const tray = document.getElementById("tray");
const message = document.getElementById("message");
const nextLevelBtn = document.getElementById("nextLevel");
const startBtn = document.getElementById("startBtn");
const levelIndicator = document.getElementById("levelIndicator");

// Music setup
const bgMusic = document.getElementById("bgMusic");
let musicStarted = false;

let trayTiles = [];
let level = parseInt(localStorage.getItem("tileFunLevel")) || 1;
let gameOver = false;

// Symbols
const symbols = ["🍎","🍌","🍇","🍒","🍍","🥝","🥭","🍉","🍓","🍑","🍐","🍊"];

/* ---------- START GAME BUTTON ---------- */
startBtn.onclick = () => {
    if (!musicStarted) {
        bgMusic.volume = 0.4;
        bgMusic.play().catch(err => console.log("Music blocked:", err));
        musicStarted = true;
    }
    startBtn.style.display = "none";
    generateLevel(level);
};

/* ---------- GENERATE LEVEL ---------- */
function generateLevel(level) {
    board.innerHTML = "";
    trayTiles = [];
    gameOver = false;
    tray.innerHTML = "";
    message.textContent = "";
    levelIndicator.textContent = `Level: ${level}`;

    const tileCount = Math.min(36 + level * 2, 180);

    for (let i = 0; i < tileCount; i++) {
        const tile = document.createElement("div");
        tile.className = "tile";
        tile.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        tile.style.left = Math.random() * (board.clientWidth - 60) + "px";
        tile.style.top = Math.random() * (board.clientHeight - 60) + "px";
        tile.style.zIndex = i;
        tile.onclick = () => selectTile(tile);
        board.appendChild(tile);
    }

    updateTileStates();
}

/* ---------- CHECK IF TILE IS UNCOVERED ---------- */
function isTileUncovered(tile) {
    const rect = tile.getBoundingClientRect();
    const tiles = Array.from(board.querySelectorAll(".tile"));

    for (const other of tiles) {
        if (other === tile) continue;
        if (parseInt(other.style.zIndex) > parseInt(tile.style.zIndex)) {
            const r = other.getBoundingClientRect();
            const overlap =
                !(rect.right < r.left ||
                  rect.left > r.right ||
                  rect.bottom < r.top ||
                  rect.top > r.bottom);
            if (overlap) return false;
        }
    }
    return true;
}

/* ---------- UPDATE TILE VISUALS ---------- */
function updateTileStates() {
    const tiles = board.querySelectorAll(".tile");
    tiles.forEach(tile => {
        if (isTileUncovered(tile)) {
            tile.classList.remove("blocked");
        } else {
            tile.classList.add("blocked");
        }
    });
}

/* ---------- TILE SELECTION ---------- */
function selectTile(tile) {
    if (gameOver) return;

    if (!isTileUncovered(tile)) {
        message.textContent = "Tile is blocked!";
        return;
    }

    // Add tile to tray and remove from board
    tile.remove();
    trayTiles.push(tile.textContent);
    updateTray();
    updateTileStates();
    checkMatches();

    // Check tray limit = 7
    if (trayTiles.length >= 7) {
        const canMatch = symbols.some(sym => trayTiles.filter(t => t === sym).length >= 3);
        if (!canMatch) {
            message.textContent = "GAME OVER ❌";
            gameOver = true;
            bgMusic.pause(); // stop music

            // Show Restart button
            showRestartButton();
        }
    }

    // Check win condition
    if (board.querySelectorAll(".tile").length === 0 && !gameOver) {
        message.textContent = "LEVEL COMPLETED 🎉";
        localStorage.setItem("tileFunLevel", level);
    }
}

/* ---------- UPDATE TRAY ---------- */
function updateTray() {
    tray.innerHTML = "";
    trayTiles.forEach(sym => {
        const t = document.createElement("div");
        t.className = "tray-tile";
        t.textContent = sym;
        tray.appendChild(t);
    });
}

/* ---------- CHECK MATCHES ---------- */
function checkMatches() {
    const counts = {};
    trayTiles.forEach(t => counts[t] = (counts[t] || 0) + 1);

    for (const sym in counts) {
        if (counts[sym] >= 3) {
            trayTiles = trayTiles.filter(t => t !== sym);
            updateTray();
        }
    }
}

/* ---------- NEXT LEVEL ---------- */
nextLevelBtn.onclick = () => {
    if (board.querySelectorAll(".tile").length > 0) {
        message.textContent = "Finish the current level first!";
        return;
    }
    level++;
    localStorage.setItem("tileFunLevel", level);
    generateLevel(level);
};

/* ---------- RESTART BUTTON ---------- */
function showRestartButton() {
    const restartBtn = document.createElement("button");
    restartBtn.textContent = "Restart Level";
    restartBtn.id = "restartBtn";
    restartBtn.style.marginTop = "10px";
    message.appendChild(document.createElement("br"));
    message.appendChild(restartBtn);

    restartBtn.onclick = () => {
        restartBtn.remove();
        trayTiles = [];
        tray.innerHTML = "";
        gameOver = false;
        message.textContent = "";
        generateLevel(level);
    };
}