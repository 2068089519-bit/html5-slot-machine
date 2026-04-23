import Symbol from "./Symbol.js";

export default class Reel {
  constructor(reelContainer, idx, initialSymbols, visibleRows = 3) {
    this.reelContainer = reelContainer;
    this.idx = idx;
    this.visibleRows = visibleRows;

    this.symbolContainer = document.createElement("div");
    this.symbolContainer.classList.add("icons");
    this.reelContainer.appendChild(this.symbolContainer);

    this.animation = this.symbolContainer.animate(
      [
        { top: 0, filter: "blur(0)" },
        { filter: "blur(2px)", offset: 0.5 },
        {
          top: this.calculateFinalTop(),
          filter: "blur(0)",
        },
      ],
      {
        duration: this.factor * 1000,
        easing: "ease-in-out",
      },
    );
    this.animation.cancel();

    initialSymbols.forEach((symbol) =>
      this.symbolContainer.appendChild(new Symbol(symbol).img),
    );
  }

  get factor() {
    return 1 + Math.pow(this.idx / 2, 2);
  }

  calculateFinalTop() {
    const factorInt = Math.floor(this.factor);
    const rows = this.visibleRows;
    return `calc((${factorInt * 10} / ${rows}) * -100% - (${
      factorInt * 10
    } * 3px))`;
  }

  renderSymbols(nextSymbols) {
    const fragment = document.createDocumentFragment();
    const factorInt = Math.floor(this.factor);
    const rows = this.visibleRows;

    for (let i = rows; i < rows + factorInt * 10; i++) {
      const icon = new Symbol(
        i >= 10 * factorInt - rows + 1
          ? nextSymbols[i - factorInt * 10]
          : undefined,
      );
      fragment.appendChild(icon.img);
    }

    this.symbolContainer.appendChild(fragment);
  }

  spin() {
    this.animation = this.symbolContainer.animate(
      [
        { top: 0, filter: "blur(0)" },
        { filter: "blur(2px)", offset: 0.5 },
        {
          top: this.calculateFinalTop(),
          filter: "blur(0)",
        },
      ],
      {
        duration: this.factor * 1000,
        easing: "ease-in-out",
      },
    );

    const animationPromise = new Promise(
      (resolve) => (this.animation.onfinish = resolve),
    );
    const timeoutPromise = new Promise((resolve) =>
      setTimeout(resolve, this.factor * 1000),
    );

    this.animation.play();

    return Promise.race([animationPromise, timeoutPromise]).then(() => {
      if (this.animation.playState !== "finished") this.animation.finish();

      const max = this.symbolContainer.children.length - this.visibleRows;

      for (let i = 0; i < max; i++) {
        this.symbolContainer.firstChild.remove();
      }
    });
  }
}
