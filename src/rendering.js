import { state } from "./state.js";

const STORAGE_KEY = "currentState";

export function showToast(message, duration = 3000) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    toast.addEventListener("transitionend", () => toast.remove(), { once: true });
  }, duration);
}

export function saveState(){
    const savedState = {
        board: state.board,
        turn: state.turn,
        player1_captures: state.player1_captures,
        player2_captures: state.player2_captures,
        last_placement: state.last_placement,
        last_capture: state.last_capture,
        game_won: state.game_won,
        player1_wins: state.player1_wins,
        player2_wins: state.player2_wins
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
}

export function loadLocalState(){
    const savedState = localStorage.getItem(STORAGE_KEY);

    if (!savedState) {
        return false;
    }

    Object.assign(state, JSON.parse(savedState));
    return true;
}

export function renderSavedBoard() {
    for (let row = 0; row < state.board.length; row++) {
        for (let col = 0; col < state.board[row].length; col++) {
            const player = state.board[row][col];

            if (player === 1 || player === 2) {
                placePiece(row, col, player);
            }
        }
    }
}