export const state = {
    game: 1,
    turn : 1,
    board: Array.from({length: 17}, () => Array(17).fill(0)),
    shown_board: Array.from({length: 17}, () => Array(17).fill(null)),
    player1_captures: 0,
    player2_captures: 0,
    last_placement: [],
    last_capture: [],
    game_won: false,
    player1_wins: 0,
    player2_wins: 0,
    history: []
};