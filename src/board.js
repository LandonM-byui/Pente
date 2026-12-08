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

function place(r, c){
    if (!state.game_won){   
        if (state.board[r][c] == 0) {
            state.last_placement.push([r, c])
            state.last_capture.push([])
            recordHistory(`Player ${state.turn} placed at row ${r + 1}, column ${c + 1}.`)
            switch (state.turn){
                case 1:
                    state.board[r][c] = 1;
                    placePiece(r,c,1)
                    removalCheck(r, c)
                    turn.textContent = `Player 2's turn`
                    winCheck(r, c)
                    state.turn = 2;
                    break;
                case 2:
                    state.board[r][c] = 2;
                    placePiece(r,c,2)
                    removalCheck(r,c)
                    turn.textContent = `Player 1's turn`
                    winCheck(r, c)
                    state.turn = 1;
                    break;
            }
            updateUndoButton();
            saveState()
        }
        else{
            recordHistory(`No move: row ${r + 1}, column ${c + 1} is already occupied.`)
            saveState()
        }
    }
    else {
        recordHistory("No move: the game is over. Reset to start a new game.")
        saveState()
    }
}

function winCheck(r, c){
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

            count += countDirection(r, c, check[key][0], check[key][1]);
            count += countDirection(r, c, -check[key][0], -check[key][1]);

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

function countDirection(r, c, dr, dc) {
    let count = 0;
    let row = r + dr;
    let col = c + dc;

    while (
        row >= 0 &&
        row < state.board.length &&
        col >= 0 &&
        col < state.board[row].length &&
        state.board[row][col] === state.turn
    ) {
        count++;
        row += dr;
        col += dc;
    }

    return count;
}

function removalCheck(r,c,current=null, list = []){
    if (current === null){
        for (let key in check){
            if ((r + check[key][0] >= 0) && (c + check[key][1] >= 0) && (r + check[key][0] <= state.board.length -1) && (c + check[key][1] <= state.board[r].length -1)) {
                if ((state.board[r + check[key][0]][c + check[key][1]] != state.turn) && ((state.board[r + check[key][0]][c + check[key][1]] != 0))){
                    
                    let removal = removalCheck(r + check[key][0], c + check[key][1], check[key], [[r + check[key][0],c + check[key][1]]])
                    if (removal !== null && removal.length == 2){
                        remove(removal)
                    }
                }
            }
        }
    }
    else {
        if ((r + current[0] >= 0) && (c + current[1] >= 0) && (r + current[0] <= state.board.length - 1) && (c + current[1] <= state.board[r].length -1)) {
            if ((state.board[r + current[0]][c + current[1]] != state.turn) && ((state.board[r + current[0]][c + current[1]] != 0))){
                list.push([r + current[0], c + current[1]])
                return removalCheck(r + current[0], c + current[1], current, list)
            }
            else if (state.board[r + current[0]][c + current[1]] == state.turn){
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

function remove(coords){
    state.last_capture.at(-1).push(coords)

    state.board[coords[0][0]][coords[0][1]] = 0;
    removePiece(coords[0][0],coords[0][1])

    state.board[coords[1][0]][coords[1][1]] = 0;
    removePiece(coords[1][0],coords[1][1])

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
