import {state} from './state.js'
import { place, initInstructions } from './board.js'
import { loadLocalState } from './rendering.js'
import { getPieceCustomization, initCustomize } from './customization.js'

const board = document.querySelector(".board")

const BOARD_SIZE = 19
const CELL_SIZE = 10
const SVG_NAMESPACE = "http://www.w3.org/2000/svg"

function boardGenerator(board) {
    board.replaceChildren()

    const svg = document.createElementNS(SVG_NAMESPACE, "svg")
    svg.setAttribute("viewBox", `0 0 ${BOARD_SIZE * CELL_SIZE} ${BOARD_SIZE * CELL_SIZE}`)

    const background = document.createElementNS(SVG_NAMESPACE, "rect")
    background.classList.add("board-background")
    background.setAttribute("width", BOARD_SIZE * CELL_SIZE)
    background.setAttribute("height", BOARD_SIZE * CELL_SIZE)
    background.setAttribute("fill", "#fddea3")
    svg.append(background)

    let index = 0
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const tile = tileGenerator(col, row, index)
            if (col === 0 && row === 0) {
                tile.append(lineGenerator(5, 5, 10, 5))
                tile.append(lineGenerator(5, 5, 5, 10))
            } else if (col === 0 && row === BOARD_SIZE - 1) {
                tile.append(lineGenerator(5, 5, 10, 5))
                tile.append(lineGenerator(5, 5, 5, 0))
            } else if (col === BOARD_SIZE - 1 && row === 0) {
                tile.append(lineGenerator(0, 5, 5, 5))
                tile.append(lineGenerator(5, 5, 5, 10))
            } else if (col === BOARD_SIZE - 1 && row === BOARD_SIZE - 1) {
                tile.append(lineGenerator(0, 5, 5, 5))
                tile.append(lineGenerator(5, 0, 5, 5))
            } else {
                if (col < BOARD_SIZE - 1) {
                    tile.append(lineGenerator(5, 5, 10, 5))
                }
                if (col > 0) {
                    tile.append(lineGenerator(0, 5, 5, 5))
                }
                if (row < BOARD_SIZE - 1) {
                    tile.append(lineGenerator(5, 5, 5, 10))
                }
                if (row > 0) {
                    tile.append(lineGenerator(5, 0, 5, 5))
                }
            }
            svg.append(tile)
            index++
        }
    }

    board.append(svg)
}

function tileGenerator(col, row, id) {
    const tile = document.createElementNS(SVG_NAMESPACE, "g")
    tile.setAttribute("transform", `translate(${col * CELL_SIZE},${row * CELL_SIZE})`)
    tile.append(rectGenerator(id))
    if (((col != 0) && (row != 0) && ((col <= 17) && (row <= 17)))){
        tile.addEventListener("click",() => {place(row - 1, col - 1)})
        state.shown_board[row-1][col-1] = tile
    }
    return tile
}

export function placePiece(row, col, p) {
    const customization = getPieceCustomization()[p];
    const piece = pieceGenerator(customization.shape);
    piece.classList.add("piece", `player-${p}`);
    piece.style.setProperty("--piece-color", customization.color);
    piece.setAttribute("pointer-events", "none");

    state.shown_board[row][col].append(piece);
}

function pieceGenerator(shape) {
    if (shape === "square") {
        const piece = document.createElementNS(SVG_NAMESPACE, "rect");
        piece.setAttribute("x", "1.5"); piece.setAttribute("y", "1.5");
        piece.setAttribute("width", "7"); piece.setAttribute("height", "7");
        piece.setAttribute("rx", "0.7");
        return piece;
    }
    const piece = document.createElementNS(SVG_NAMESPACE, shape === "circle" ? "circle" : "polygon");
    if (shape === "circle") {
        piece.setAttribute("cx", "5"); piece.setAttribute("cy", "5"); piece.setAttribute("r", "3.5");
    } else if (shape === "diamond") {
        piece.setAttribute("points", "5,1 9,5 5,9 1,5");
    } else {
        piece.setAttribute("points", "5,1 9,9 1,9");
    }
    return piece;
}

export function removePiece(row, col) {
            state.shown_board[row][col].querySelector(".piece")?.remove();
}

function rectGenerator(id) {
    const rect = document.createElementNS(SVG_NAMESPACE, "rect")
    rect.setAttribute("id", `cell-${id}`)
    rect.setAttribute("width", CELL_SIZE)
    rect.setAttribute("height", CELL_SIZE)
    rect.setAttribute("fill-opacity", "0")
    rect.setAttribute("pointer-events", "all")
    return rect
}

function lineGenerator(x1, y1, x2, y2) {
    const line = document.createElementNS(SVG_NAMESPACE, "line")
    line.classList.add("board-line")
    line.setAttribute("x1", x1)
    line.setAttribute("y1", y1)
    line.setAttribute("x2", x2)
    line.setAttribute("y2", y2)
    return line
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

boardGenerator(board)
renderSavedBoard();
initCustomize();
initInstructions();
document.addEventListener("piece-customization-change", () => {
    document.querySelectorAll(".piece").forEach((piece) => piece.remove());
    renderSavedBoard();
});
