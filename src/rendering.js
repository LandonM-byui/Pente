import { state } from "./state.js";

const historyList = document.getElementById("history-list");
const historyEmpty = document.getElementById("history-empty");
const historyCount = document.getElementById("history-count");

function updateHistorySummary() {
  const count = state.history.length;
  historyEmpty.hidden = count > 0;
  historyCount.textContent = `${count} ${count === 1 ? "event" : "events"}`;
}

function appendHistoryEntry(entry) {
  const item = document.createElement("li");
  const time = document.createElement("time");
  const message = document.createElement("span");

  time.dateTime = entry.timestamp;
  time.textContent = new Date(entry.timestamp).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
  message.textContent = entry.message;
  item.append(time, message);
  historyList.append(item);
}

export function recordHistory(message) {
  const entry = {
    message,
    timestamp: new Date().toISOString()
  };

  state.history.push(entry);
  appendHistoryEntry(entry);
  updateHistorySummary();
  historyList.scrollTop = historyList.scrollHeight;
}

export function renderHistory() {
  historyList.replaceChildren();
  state.history.forEach(appendHistoryEntry);
  updateHistorySummary();
  historyList.scrollTop = historyList.scrollHeight;
}

export function saveState() {
    const savedState = {
        board: state.board,
        turn: state.turn,
        player1_captures: state.player1_captures,
        player2_captures: state.player2_captures,
        last_placement: state.last_placement,
        last_capture: state.last_capture,
        game_won: state.game_won,
        player1_wins: state.player1_wins,
        player2_wins: state.player2_wins,
        history: state.history
    };

    localStorage.setItem(`game${state.game}`, JSON.stringify(savedState));
}

export function loadLocalState() {
  try{
    const savedState = localStorage.getItem(`game${state.game}`);

    if (!savedState) {
        return false;
    }

    Object.assign(state, JSON.parse(savedState));
    state.history ??= [];
    return true;
  } catch (error){
    return false;
  }
}

