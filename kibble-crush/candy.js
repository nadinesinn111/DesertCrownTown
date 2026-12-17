var candies = ["🐟", "🪙", "🐭", "🪶", "🧶", "🦴"];
var board = [];
var rows = 9;
var columns = 9;
var score = 0;
var turns = 20;
var gameOver = false;

var currTile = null;
var otherTile = null;
var selectedTile = null;
var touchStartX = 0;
var touchStartY = 0;

// Built-in Web Audio sound effects (no mp3 files needed)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === "match") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    } else if (type === "invalid") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.18);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
    } else if (type === "gameover") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.5);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.start(now);
        osc.stop(now + 0.55);
    }
}

window.onload = function () {
    startGame();

    window.setInterval(function () {
        if (!gameOver) {
            crushCandy();
            slideCandy();
            generateCandy();
        }
    }, 100);
};

function randomCandy() {
    return candies[Math.floor(Math.random() * candies.length)];
}

function startGame() {
    for (let r = 0; r < rows; r++) {
        let row = [];
        for (let c = 0; c < columns; c++) {
            let tile = document.createElement("div");
            tile.id = r.toString() + "-" + c.toString();
            tile.innerText = randomCandy();
            tile.draggable = true;

            // Desktop Drag Events
            tile.addEventListener("dragstart", dragStart);
            tile.addEventListener("dragover", dragOver);
            tile.addEventListener("dragenter", dragEnter);
            tile.addEventListener("dragleave", dragLeave);
            tile.addEventListener("drop", dragDrop);
            tile.addEventListener("dragend", dragEnd);

            // Mobile Touch & Desktop Click Events
            tile.addEventListener("touchstart", handleTouchStart, { passive: false });
            tile.addEventListener("touchend", handleTouchEnd, { passive: false });
            tile.addEventListener("click", handleTileClick);

            document.getElementById("board").append(tile);
            row.push(tile);
        }
        board.push(row);
    }
}

function clearSelection() {
    if (selectedTile) {
        selectedTile.classList.remove("selected");
        selectedTile = null;
    }
}

function handleTileClick() {
    if (gameOver || this.innerText === "") return;

    if (!selectedTile) {
        selectedTile = this;
        selectedTile.classList.add("selected");
        return;
    }

    if (selectedTile === this) {
        clearSelection();
        return;
    }

    let firstTile = selectedTile;
    clearSelection();
    attemptSwap(firstTile, this);
}

function handleTouchStart(e) {
    if (gameOver) return;
    e.preventDefault();
    currTile = this;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}

function handleTouchEnd(e) {
    if (gameOver || !currTile) return;
    e.preventDefault();

    let touchEndX = e.changedTouches[0].clientX;
    let touchEndY = e.changedTouches[0].clientY;

    let diffX = touchEndX - touchStartX;
    let diffY = touchEndY - touchStartY;

    // If finger barely moved, treat it as a tap-to-select / tap-to-swap
    if (Math.abs(diffX) < 15 && Math.abs(diffY) < 15) {
        handleTileClick.call(currTile);
        currTile = null;
        return;
    }

    clearSelection();

    let coords = currTile.id.split("-");
    let r = parseInt(coords[0]);
    let c = parseInt(coords[1]);
    let targetR = r;
    let targetC = c;

    if (Math.abs(diffX) > Math.abs(diffY)) {
        targetC = diffX > 0 ? c + 1 : c - 1;
    } else {
        targetR = diffY > 0 ? r + 1 : r - 1;
    }

    if (targetR >= 0 && targetR < rows && targetC >= 0 && targetC < columns) {
        attemptSwap(currTile, board[targetR][targetC]);
    }

    currTile = null;
}

function dragStart() {
    if (gameOver) return;
    clearSelection();
    currTile = this;
}

function dragOver(e) {
    e.preventDefault();
}

function dragEnter(e) {
    e.preventDefault();
}

function dragLeave() {}

function dragDrop() {
    if (gameOver) return;
    otherTile = this;
}

function dragEnd() {
    if (gameOver || !currTile || !otherTile) return;
    attemptSwap(currTile, otherTile);
    currTile = null;
    otherTile = null;
}

function attemptSwap(tile1, tile2) {
    if (!tile1 || !tile2) return;
    if (tile1.innerText === "" || tile2.innerText === "") return;

    let coords1 = tile1.id.split("-");
    let r = parseInt(coords1[0]);
    let c = parseInt(coords1[1]);

    let coords2 = tile2.id.split("-");
    let r2 = parseInt(coords2[0]);
    let c2 = parseInt(coords2[1]);

    let moveLeft = c2 == c - 1 && r == r2;
    let moveRight = c2 == c + 1 && r == r2;
    let moveUp = r2 == r - 1 && c == c2;
    let moveDown = r2 == r + 1 && c == c2;

    let isAdjacent = moveLeft || moveRight || moveUp || moveDown;

    if (isAdjacent) {
        let img1 = tile1.innerText;
        let img2 = tile2.innerText;
        tile1.innerText = img2;
        tile2.innerText = img1;

        let validMove = checkValid();
        if (!validMove) {
            tile1.innerText = img1;
            tile2.innerText = img2;
            playSound("invalid");
        } else {
            turns -= 1;
            document.getElementById("turns").innerText = turns;
            if (turns <= 0) {
                gameOver = true;
                setTimeout(function () {
                    playSound("gameover");
                    if (confirm("Out of turns! You earned " + score + " Kibble Coins. Play again?")) {
                        location.reload();
                    }
                }, 400);
            }
        }
    }
}

function crushCandy() {
    crushThree();
    document.getElementById("score").innerText = score;
}

function crushThree() {
    let matched = false;

    // Check rows
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns - 2; c++) {
            let candy1 = board[r][c];
            let candy2 = board[r][c + 1];
            let candy3 = board[r][c + 2];
            if (candy1.innerText == candy2.innerText && candy2.innerText == candy3.innerText && candy1.innerText !== "") {
                candy1.innerText = "";
                candy2.innerText = "";
                candy3.innerText = "";
                score += 10;
                matched = true;
            }
        }
    }

    // Check columns
    for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows - 2; r++) {
            let candy1 = board[r][c];
            let candy2 = board[r + 1][c];
            let candy3 = board[r + 2][c];
            if (candy1.innerText == candy2.innerText && candy2.innerText == candy3.innerText && candy1.innerText !== "") {
                candy1.innerText = "";
                candy2.innerText = "";
                candy3.innerText = "";
                score += 10;
                matched = true;
            }
        }
    }

    if (matched) {
        playSound("match");
    }
}

function checkValid() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns - 2; c++) {
            let candy1 = board[r][c];
            let candy2 = board[r][c + 1];
            let candy3 = board[r][c + 2];
            if (candy1.innerText == candy2.innerText && candy2.innerText == candy3.innerText && candy1.innerText !== "") {
                return true;
            }
        }
    }

    for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows - 2; r++) {
            let candy1 = board[r][c];
            let candy2 = board[r + 1][c];
            let candy3 = board[r + 2][c];
            if (candy1.innerText == candy2.innerText && candy2.innerText == candy3.innerText && candy1.innerText !== "") {
                return true;
            }
        }
    }
    return false;
}

function slideCandy() {
    for (let c = 0; c < columns; c++) {
        let ind = rows - 1;
        for (let r = columns - 1; r >= 0; r--) {
            if (board[r][c].innerText !== "") {
                board[ind][c].innerText = board[r][c].innerText;
                ind -= 1;
            }
        }
        for (let r = ind; r >= 0; r--) {
            board[r][c].innerText = "";
        }
    }
}

function generateCandy() {
    for (let c = 0; c < columns; c++) {
        if (board[0][c].innerText === "") {
            board[0][c].innerText = randomCandy();
        }
    }
}
