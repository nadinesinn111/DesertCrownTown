var kibbles = ["🐭", "🪶", "🧶", "🦴", "🪙", "🐟"];
var board = [];
var columns = 9;
var rows = 9;
var score = 0;

var selectedCandy;
var toBeDroppedCandy;

window.onload = function() {
    startGame();

    window.setInterval(function() {
        candyCrush();
        slideCandies();
        newCandy();
    }, 120);
};

function randomKibble() {
    return kibbles[Math.floor(Math.random() * kibbles.length)];
}

function startGame() {
    for (let r = 0; r < rows; r++) {
        let row = [];
        for (let c = 0; c < columns; c++) {
            let candy = document.createElement("div");
            candy.id = r.toString() + "-" + c.toString();
            candy.innerText = randomKibble();
            candy.draggable = true;

            candy.addEventListener("dragstart", dragStart);
            candy.addEventListener("dragover", dragOver);
            candy.addEventListener("dragenter", dragEnter);
            candy.addEventListener("dragleave", dragLeave);
            candy.addEventListener("drop", dragDrop);
            candy.addEventListener("dragend", dragEnd);

            document.getElementById("board").append(candy);
            row.push(candy);
        }
        board.push(row);
    }
}

function dragStart() {
    selectedCandy = this;
}

function dragOver(e) {
    e.preventDefault();
}

function dragEnter(e) {
    e.preventDefault();
}

function dragLeave() {}

function dragDrop() {
    toBeDroppedCandy = this;
}

function dragEnd() {
    if (!selectedCandy || !toBeDroppedCandy) return;
    if (selectedCandy.innerText === "" || toBeDroppedCandy.innerText === "") return;

    let currCoords = selectedCandy.id.split("-");
    let r = parseInt(currCoords[0]);
    let c = parseInt(currCoords[1]);

    let otherCoords = toBeDroppedCandy.id.split("-");
    let r2 = parseInt(otherCoords[0]);
    let c2 = parseInt(otherCoords[1]);

    let moveLeft = c2 == c - 1 && r == r2;
    let moveRight = c2 == c + 1 && r == r2;
    let moveUp = r2 == r - 1 && c == c2;
    let moveDown = r2 == r + 1 && c == c2;

    if (moveLeft || moveRight || moveUp || moveDown) {
        let currText = selectedCandy.innerText;
        let otherText = toBeDroppedCandy.innerText;
        selectedCandy.innerText = otherText;
        toBeDroppedCandy.innerText = currText;

        if (!isValid()) {
            selectedCandy.innerText = currText;
            toBeDroppedCandy.innerText = otherText;
        }
    }
}

function candyCrush() {
    threeCrush();
}

function threeCrush() {
    // Check rows
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns - 2; c++) {
            let k1 = board[r][c];
            let k2 = board[r][c + 1];
            let k3 = board[r][c + 2];
            if (k1.innerText == k2.innerText && k2.innerText == k3.innerText && k1.innerText !== "") {
                let isCoin = k1.innerText === "🪙";
                k1.innerText = "";
                k2.innerText = "";
                k3.innerText = "";
                score += isCoin ? 60 : 30;
                document.getElementById("score").innerText = score;
            }
        }
    }

    // Check columns
    for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows - 2; r++) {
            let k1 = board[r][c];
            let k2 = board[r + 1][c];
            let k3 = board[r + 2][c];
            if (k1.innerText == k2.innerText && k2.innerText == k3.innerText && k1.innerText !== "") {
                let isCoin = k1.innerText === "🪙";
                k1.innerText = "";
                k2.innerText = "";
                k3.innerText = "";
                score += isCoin ? 60 : 30;
                document.getElementById("score").innerText = score;
            }
        }
    }
}

function isValid() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns - 2; c++) {
            let k1 = board[r][c];
            let k2 = board[r][c + 1];
            let k3 = board[r][c + 2];
            if (k1.innerText == k2.innerText && k2.innerText == k3.innerText && k1.innerText !== "") {
                return true;
            }
        }
    }
    for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows - 2; r++) {
            let k1 = board[r][c];
            let k2 = board[r + 1][c];
            let k3 = board[r + 2][c];
            if (k1.innerText == k2.innerText && k2.innerText == k3.innerText && k1.innerText !== "") {
                return true;
            }
        }
    }
    return false;
}

function slideCandies() {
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

function newCandy() {
    for (let c = 0; c < columns; c++) {
        if (board[0][c].innerText === "") {
            board[0][c].innerText = randomKibble();
        }
    }
}
