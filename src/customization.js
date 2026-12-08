const STORAGE_KEY = "pieceCustomization";
const defaults = {
    1: { color: "#26342e", shape: "circle" },
    2: { color: "#fffdf6", shape: "circle" }
};
const shapes = new Set(["circle", "square", "diamond", "triangle"]);

export function getPieceCustomization() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return [1, 2].reduce((result, player) => {
            const choice = saved?.[player] || {};
            result[player] = {
                color: /^#[0-9a-f]{6}$/i.test(choice.color) ? choice.color : defaults[player].color,
                shape: shapes.has(choice.shape) ? choice.shape : defaults[player].shape
            };
            return result;
        }, {});
    } catch {
        return structuredClone(defaults);
    }
}

function saveCustomization(customization) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customization));
    applyLegendColors(customization);
    document.dispatchEvent(new CustomEvent("piece-customization-change"));
}

function applyLegendColors(customization) {
    document.documentElement.style.setProperty("--player-1-color", customization[1].color);
    document.documentElement.style.setProperty("--player-2-color", customization[2].color);
}

export function initCustomize() {
    const trigger = document.querySelector(".customize-trigger");
    const menu = document.querySelector("#customize-menu.popup-menu");
    if (!trigger || !menu) return;

    const form = menu.querySelector(".customize-form");
    const closeButton = menu.querySelector(".popup-close");
    const resetButton = menu.querySelector(".customize-reset");
    const customization = getPieceCustomization();
    applyLegendColors(customization);

    [1, 2].forEach((player) => {
        form.elements[`player-${player}-color`].value = customization[player].color;
        form.elements[`player-${player}-shape`].value = customization[player].shape;
    });

    function setOpen(open, returnFocus = false) {
        trigger.setAttribute("aria-expanded", String(open));
        menu.hidden = !open;
        if (open) form.elements["player-1-color"].focus();
        if (!open && returnFocus) trigger.focus();
    }

    trigger.addEventListener("click", () => setOpen(trigger.getAttribute("aria-expanded") !== "true"));
    closeButton.addEventListener("click", () => setOpen(false, true));
    form.addEventListener("input", (event) => {
        if (!event.target.name) return;
        const match = event.target.name.match(/^player-(1|2)-(color|shape)$/);
        if (!match) return;
        customization[match[1]][match[2]] = event.target.value;
        saveCustomization(customization);
    });
    resetButton.addEventListener("click", () => {
        [1, 2].forEach((player) => Object.assign(customization[player], defaults[player]));
        form.reset();
        saveCustomization(customization);
    });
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
