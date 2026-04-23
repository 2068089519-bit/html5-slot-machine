import Reel from "./Reel.js";
import Symbol from "./Symbol.js";

const MODES = {
  easy: { cols: 3, rows: 3, name: "简单", label: "简单 (3×3)" },
  medium: { cols: 5, rows: 5, name: "中等", label: "中等 (5×5)" },
  hard: { cols: 7, rows: 7, name: "困难", label: "困难 (7×7)" },
};

export default class Slot {
  constructor(domElement, config = {}) {
    Symbol.preload();

    this.container = domElement;
    this.reelsContainer = document.getElementById("reels");
    this.modeValue = document.getElementById("mode-value");

    this.currentMode = "medium";
    this.config = config;

    this.spinButton = document.getElementById("spin");
    this.spinButton.addEventListener("click", () => this.spin());

    this.autoPlayCheckbox = document.getElementById("autoplay");

    this.modeButtons = {
      easy: document.getElementById("mode-easy"),
      medium: document.getElementById("mode-medium"),
      hard: document.getElementById("mode-hard"),
    };

    this.modeButtons.easy.addEventListener("click", () => this.setMode("easy"));
    this.modeButtons.medium.addEventListener("click", () =>
      this.setMode("medium"),
    );
    this.modeButtons.hard.addEventListener("click", () => this.setMode("hard"));

    if (config.inverted) {
      this.container.classList.add("inverted");
    }

    this.initMode();
  }

  get modeConfig() {
    return MODES[this.currentMode];
  }

  createEmptySymbols(cols, rows) {
    const symbols = [];
    for (let i = 0; i < cols; i++) {
      const col = [];
      for (let j = 0; j < rows; j++) {
        col.push("death_star");
      }
      symbols.push(col);
    }
    return symbols;
  }

  createRandomSymbols(cols, rows) {
    const symbols = [];
    for (let i = 0; i < cols; i++) {
      const col = [];
      for (let j = 0; j < rows; j++) {
        col.push(Symbol.random());
      }
      symbols.push(col);
    }
    return symbols;
  }

  initMode() {
    this.container.setAttribute("data-mode", this.currentMode);
    const { cols, rows } = this.modeConfig;

    this.currentSymbols = this.createEmptySymbols(cols, rows);
    this.nextSymbols = this.createEmptySymbols(cols, rows);

    this.reelsContainer.innerHTML = "";
    for (let i = 0; i < cols; i++) {
      const reelDiv = document.createElement("div");
      reelDiv.classList.add("reel");
      this.reelsContainer.appendChild(reelDiv);
    }

    this.reels = Array.from(
      this.reelsContainer.getElementsByClassName("reel"),
    ).map(
      (reelContainer, idx) =>
        new Reel(reelContainer, idx, this.currentSymbols[idx], rows),
    );

    this.updateModeUI();
  }

  setMode(mode) {
    if (mode === this.currentMode) return;

    this.currentMode = mode;
    this.container.setAttribute("data-mode", mode);
    this.initMode();
  }

  updateModeUI() {
    Object.keys(this.modeButtons).forEach((key) => {
      this.modeButtons[key].classList.toggle(
        "active",
        key === this.currentMode,
      );
    });

    this.modeValue.textContent = this.modeConfig.label;
  }

  spin() {
    const { cols, rows } = this.modeConfig;

    this.currentSymbols = this.nextSymbols;
    this.nextSymbols = this.createRandomSymbols(cols, rows);

    this.onSpinStart(this.nextSymbols);

    return Promise.all(
      this.reels.map((reel) => {
        reel.renderSymbols(this.nextSymbols[reel.idx]);
        return reel.spin();
      }),
    ).then(() => this.onSpinEnd(this.nextSymbols));
  }

  onSpinStart(symbols) {
    this.spinButton.disabled = true;

    Object.values(this.modeButtons).forEach((btn) => {
      btn.disabled = true;
    });

    this.config.onSpinStart?.(symbols);
  }

  onSpinEnd(symbols) {
    this.spinButton.disabled = false;

    Object.values(this.modeButtons).forEach((btn) => {
      btn.disabled = false;
    });

    this.config.onSpinEnd?.(symbols);

    if (this.autoPlayCheckbox.checked) {
      return window.setTimeout(() => this.spin(), 200);
    }
  }
}
