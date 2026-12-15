import {state} from './state.js'
import { placePiece, removePiece, renderSavedBoard } from './generator.js';
import { recordHistory, renderHistory, saveState, loadLocalState } from './rendering.js';
const check = {"t-l": [-1, -1], "t-m": [-1,0], "t-r": [-1, 1], "m-l": [0, -1], "m-r": [0, 1], "b-l": [1, -1], "b-m": [1, 0], "b-r": [1, 1]}
const turn = document.querySelector(".turn p")
const captures = [document.querySelector("#player_1_pieces p"), document.querySelector("#player_2_pieces p")]
const undoButton = document.querySelector("#undo")

const selectedGame = Number(new URLSearchParams(window.location.search).get("game"));
if (selectedGame >= 1 && selectedGame <= 3) {
    state.game = selectedGame;
}

function updateTurnDisplay() {
    turn.textContent = `Player ${state.turn}'s turn`;
}

function updateUndoButton() {
    undoButton.disabled = state.last_placement.length === 0;
}

function updateCaptureDisplay(player) {
    captures[player - 1].textContent = String(state[`player${player}_captures`]);
}

loadLocalState();
updateTurnDisplay();
updateUndoButton();
updateCaptureDisplay(1);
updateCaptureDisplay(2);
renderHistory();

undoButton.addEventListener("click", undo);

function place(row, col){
    if (!state.game_won){   
        if (state.board[row][col] == 0) {
            state.last_placement.push([row, col])
            state.last_capture.push([])
            recordHistory(`Player ${state.turn} placed at row ${row + 1}, column ${col + 1}.`)
            switch (state.turn){
                case 1:
                    state.board[row][col] = 1;
                    placePiece(row, col, 1)
                    removalCheck(row, col)
                    turn.textContent = `Player 2's turn`
                    winCheck(row, col)
                    state.turn = 2;
                    break;
                case 2:
                    state.board[row][col] = 2;
                    placePiece(row, col, 2)
                    removalCheck(row, col)
                    turn.textContent = `Player 1's turn`
                    winCheck(row, col)
                    state.turn = 1;
                    break;
            }
            updateUndoButton();
            saveState()
        }
        else{
            recordHistory(`No move: row ${row + 1}, column ${col + 1} is already occupied.`)
            saveState()
        }
    }
    else {
        recordHistory("No move: the game is over. Reset to start a new game.")
        saveState()
    }
}

function winCheck(row, col){
    if (state[`player${state.turn}_captures`] == 5){
        turn.textContent = `Player ${state.turn} wins by captures!`
        recordHistory(`Player ${state.turn} wins by capturing five pairs.`)
        state[`player${state.turn}_wins`] += 1
        state.game_won = true;
        state.last_capture = []
        state.last_placement = []
    }
    else {
        const directions = ["m-r", "b-m", "b-r", "b-l"];

        for (const key of directions) {
            let count = 1;

            count += countDirection(row, col, check[key][0], check[key][1]);
            count += countDirection(row, col, -check[key][0], -check[key][1]);

            if (count >= 5) {
                turn.textContent = `Player ${state.turn} wins!`
                recordHistory(`Player ${state.turn} wins with five in a row.`)
                state[`player${state.turn}_wins`] += 1
                state.game_won = true;
                state.last_capture = []
                state.last_placement = []
            }
        }

    }

}

function countDirection(row, col, dRow, dCol) {
    let count = 0;
    let nextRow = row + dRow;
    let nextCol = col + dCol;

    while (
        nextRow >= 0 &&
        nextRow < state.board.length &&
        nextCol >= 0 &&
        nextCol < state.board[nextRow].length &&
        state.board[nextRow][nextCol] === state.turn
    ) {
        count++;
        nextRow += dRow;
        nextCol += dCol;
    }

    return count;
}

function removalCheck(row, col, direction=null, list = []){
    if (direction === null){
        for (let key in check){
            if ((row + check[key][0] >= 0) && (col + check[key][1] >= 0) && (row + check[key][0] <= state.board.length -1) && (col + check[key][1] <= state.board[row].length -1)) {
                if ((state.board[row + check[key][0]][col + check[key][1]] != state.turn) && ((state.board[row + check[key][0]][col + check[key][1]] != 0))){
                    
                    let removal = removalCheck(row + check[key][0], col + check[key][1], check[key], [[row + check[key][0], col + check[key][1]]])
                    if (removal !== null && removal.length == 2){
                        remove(removal)
                    }
                }
            }
        }
    }
    else {
        if ((row + direction[0] >= 0) && (col + direction[1] >= 0) && (row + direction[0] <= state.board.length - 1) && (col + direction[1] <= state.board[row].length -1)) {
            if ((state.board[row + direction[0]][col + direction[1]] != state.turn) && ((state.board[row + direction[0]][col + direction[1]] != 0))){
                list.push([row + direction[0], col + direction[1]])
                return removalCheck(row + direction[0], col + direction[1], direction, list)
            }
            else if (state.board[row + direction[0]][col + direction[1]] == state.turn){
                return list;
            }
        }
    }
    return null;
}

document.querySelector("#reset").addEventListener("click", reset)
function reset(){
    state.board = state.board.map(row => row.map(() => 0))
    state.shown_board.forEach(row => {
        row.forEach(column => column.querySelector(".piece")?.remove())
    });
    state.turn = 1
    updateTurnDisplay()
    state.player1_captures = 0;
    state.player2_captures = 0;
    state.game_won = false;
    updateCaptureDisplay(1);
    updateCaptureDisplay(2);
    state.last_capture = []
    state.last_placement = []
    updateUndoButton()
    recordHistory("A new game started.")
    saveState()
}

function remove(captureSet){
    state.last_capture.at(-1).push(captureSet)

    const [[firstRow, firstCol], [secondRow, secondCol]] = captureSet;
    state.board[firstRow][firstCol] = 0;
    removePiece(firstRow, firstCol)

    state.board[secondRow][secondCol] = 0;
    removePiece(secondRow, secondCol)

    state[`player${state.turn}_captures`] += 1;
    updateCaptureDisplay(state.turn);
    recordHistory(`Player ${state.turn} captured a pair.`)
}

function undo() {
    if (state.last_placement.length === 0){
        updateTurnDisplay();
        recordHistory("There is no move to undo.")
        saveState()
        return;
    }

    const piece_to_remove = state.last_placement.pop()
    const pieces_to_replace = state.last_capture.pop()

    const playerWhoMoved = state.turn === 1 ? 2 : 1;
    const capturedPlayer = state.turn;

    state.board[piece_to_remove[0]][piece_to_remove[1]] = 0;
    removePiece(piece_to_remove[0], piece_to_remove[1]);

    let pointsToRemove = 0;

    for (const captureSet of pieces_to_replace) {
        for (const [row, col] of captureSet) {
            state.board[row][col] = capturedPlayer;
            placePiece(row, col, capturedPlayer);
        }

        pointsToRemove += 1;
    }

    state[`player${playerWhoMoved}_captures`] -= pointsToRemove;

    updateCaptureDisplay(playerWhoMoved);

    state.turn = playerWhoMoved;
    updateTurnDisplay();
    updateUndoButton();
    recordHistory(`Undid Player ${playerWhoMoved}'s move.`)
    saveState()
}

function initInstructions() {
    const trigger = document.querySelector(".instructions-trigger");
    const popup = document.querySelector("#instructions-popup.popup-menu");
    if (!trigger || !popup) return;

    const closeButton = popup.querySelector(".popup-close");

    function setOpen(open, returnFocus = false) {
        trigger.setAttribute("aria-expanded", String(open));
        popup.hidden = !open;
        if (!open && returnFocus) trigger.focus();
    }

    trigger.addEventListener("click", () => setOpen(trigger.getAttribute("aria-expanded") !== "true"));
    closeButton.addEventListener("click", () => setOpen(false, true));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && trigger.getAttribute("aria-expanded") === "true") {
            event.preventDefault();
            setOpen(false, true);
        }
    });
    document.addEventListener("pointerdown", (event) => {
        if (!trigger.parentElement.contains(event.target)) setOpen(false);
    });
}

const initHowTo = initInstructions;

export { place, winCheck, countDirection, removalCheck, remove, undo, initInstructions, initHowTo };
