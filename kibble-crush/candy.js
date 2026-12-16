var candies = ["🐟", "🪙", "🐭", "🪶", "🧶", "🦴"];
var board = [];
var rows = 9;
var columns = 9;
var score = 0;
var turns = 20;
var gameOver = false;

var currTile;
var otherTile;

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

            tile.addEventListener("dragstart", dragStart);
            tile.addEventListener("dragover", dragOver);
            tile.addEventListener("dragenter", dragEnter);
            tile.addEventListener("dragleave", dragLeave);
            tile.addEventListener("drop", dragDrop);
            tile.addEventListener("dragend", dragEnd);

            document.getElementById("board").append(tile);
            row.push(tile);
        }
        board.push(row);
    }
}

function dragStart() {
    if (gameOver) return;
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
    if (currTile.innerText === "" || otherTile.innerText === "") return;

    let currCoords = currTile.id.split("-");
    let r = parseInt(currCoords[0]);
    let c = parseInt(currCoords[1]);

    let otherCoords = otherTile.id.split("-");
    let r2 = parseInt(otherCoords[0]);
    let c2 = parseInt(otherCoords[1]);

    let moveLeft = c2 == c - 1 && r == r2;
    let moveRight = c2 == c + 1 && r == r2;
    let moveUp = r2 == r - 1 && c == c2;
    let moveDown = r2 == r + 1 && c == c2;

    let isAdjacent = moveLeft || moveRight || moveUp || moveDown;

    if (isAdjacent) {
        let currImg = currTile.innerText;
        let otherImg = otherTile.innerText;
        currTile.innerText = otherImg;
        otherTile.innerText = currImg;

        let validMove = checkValid();
        if (!validMove) {
            currTile.innerText = currImg;
            otherTile.innerText = otherImg;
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
    currTile = null;
    otherTile = null;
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
