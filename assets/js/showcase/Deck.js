import { Card, CARD_H } from "./Card.js";

export const DeckState = { INTRO: 0, SPREAD: 1, FOCUS: 2, CAROUSEL: 3 };

const CAMERA_Z = 5;

export class Deck {
  constructor(projects, scene, { mobile = false, reducedMotion = false } = {}) {
    this.state = DeckState.INTRO;
    this.homeState = mobile ? DeckState.CAROUSEL : DeckState.SPREAD;
    this.reducedMotion = reducedMotion;
    this.focusedIndex = -1;
    this.carouselIndex = 0;
    this.dragOffset = 0;
    this.hovered = null;
    this.pointer = { x: 0, y: 0 }; // over the hovered card, -0.5 to 0.5
    this.tilt = { x: 0, y: 0 }; // phone orientation
    this.view = { w: 7, h: 4 }; // visible world size at z = 0
    this.panel = null; // part of the view the detail panel leaves free

    this.cards = projects.map((project, i) => {
      const card = new Card(project, i);
      scene.add(card.group);
      return card;
    });
  }

  // Face-down pile in the middle, then the deal
  start() {
    this.cards.forEach((card, i) => {
      card.moveTo({ x: i * 0.012, y: i * 0.012, z: i * 0.01, ry: Math.PI, s: this._carouselScale() * 0.8 });
      Object.assign(card.pos, card.target);
    });
    setTimeout(() => this.transitionTo(this.homeState), this.reducedMotion ? 0 : 700);
  }

  setView(w, h) {
    this.view = { w, h };
    if (this.state !== DeckState.INTRO) this._layout(0);
  }

  transitionTo(state, focusIndex = -1) {
    const deal = this.state === DeckState.INTRO;
    this.state = state;
    this.focusedIndex = focusIndex;
    this.hovered = null;
    this._layout(deal && !this.reducedMotion ? 0.07 : 0);
    if (focusIndex >= 0) {
      this.pointer = { x: 0, y: 0 };
      if (!this.reducedMotion) this.cards[focusIndex].pos.ry -= Math.PI * 2; // one full spin on the way in
    }
  }

  _layout(step) {
    if (this.state === DeckState.SPREAD) this._layoutRows(step);
    else if (this.state === DeckState.CAROUSEL) this._layoutCarousel(step);
    else if (this.state === DeckState.FOCUS) this._layoutFocus();
  }

  // Rows of whole cards, with the number of columns that gives the largest ones
  _layoutRows(step = 0) {
    const n = this.cards.length;
    const { w, h } = this.view;
    let best = { s: 0, cols: n };
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const s = Math.min((w * 0.94) / (cols * 1.14), (h * 0.93) / (rows * CARD_H * 1.13));
      if (s > best.s) best = { s, cols };
    }
    const { s, cols } = best;
    const rows = Math.ceil(n / cols);

    this.cards.forEach((card, i) => {
      const row = Math.floor(i / cols);
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const x = ((i % cols) - (inRow - 1) / 2) * 1.14 * s;
      const y = ((rows - 1) / 2 - row) * 1.13 * CARD_H * s;
      card.moveTo({ x, y, z: i * 0.004, s }, i * step);
      card.targetDim = 0;
    });
  }

  _carouselScale() {
    return Math.min((this.view.h * 0.62) / CARD_H, this.view.w * 0.62);
  }

  _layoutCarousel(step = 0) {
    const s = this._carouselScale();
    this.cards.forEach((card, i) => {
      const d = i - this.carouselIndex;
      card.moveTo({ x: d * s * 1.1, y: d ? -0.06 : 0.04, z: d ? 0 : 0.2, rz: Math.max(-3, Math.min(3, d)) * -0.05, s: d ? s * 0.9 : s }, i * step);
      card.targetDim = d ? 0.45 : 0;
    });
  }

  _layoutFocus() {
    const { w, h } = this.view;
    const z = 0.9;
    const near = (CAMERA_Z - z) / CAMERA_Z; // closer to the camera looks larger
    const free = this.panel || { w: 1, h: 1 };
    const s = Math.min((h * free.h * 0.86) / CARD_H, w * free.w * 0.8) * near;
    this.cards.forEach((card, i) => {
      if (i === this.focusedIndex) {
        card.moveTo({ x: (-w / 2 + (w * free.w) / 2) * near, y: (h / 2 - (h * free.h) / 2) * near, z, s });
        card.targetDim = 0;
      } else {
        Object.assign(card.target, { z: i * 0.004 });
        card.targetDim = 0.8;
      }
    });
  }

  carouselNav(dir) {
    const next = Math.max(0, Math.min(this.cards.length - 1, this.carouselIndex + dir));
    if (next !== this.carouselIndex) this.cards[next].shake = 0.4;
    this.carouselIndex = next;
    this._layoutCarousel();
  }

  setHovered(card) {
    if (card === this.hovered) return;
    this.hovered = card;
    if (card) card.shake = 0.4;
  }

  get focused() {
    return this.state === DeckState.FOCUS ? this.cards[this.focusedIndex] : null;
  }

  // The card whose name is on show
  get current() {
    if (this.state === DeckState.SPREAD) return this.hovered;
    return this.state === DeckState.CAROUSEL ? this.cards[this.carouselIndex] : null;
  }

  update(time, dt) {
    const still = this.reducedMotion;
    if (still) time = 0; // freezes the idle float and the shine

    this.cards.forEach((card) => {
      const seed = card.index * 1.7;
      const resting = this.state !== DeckState.INTRO && !still;
      const offset = {
        y: resting ? Math.sin(time * 1.1 + seed) * 0.012 : 0,
        rx: (resting ? Math.sin(time * 0.9 + seed) * 0.05 : 0) + this.tilt.y * 0.25,
        ry: (resting ? Math.cos(time * 0.8 + seed * 1.3) * 0.07 : 0) + this.tilt.x * 0.35,
        rz: resting ? Math.sin(time * 0.7 + seed * 2.1) * 0.012 : 0,
      };

      if (this.state === DeckState.SPREAD) {
        const over = card === this.hovered;
        card.target.z = over ? 0.45 : card.index * 0.004;
        card.target.rx = over && !still ? -this.pointer.y * 0.5 : 0;
        card.target.ry = over && !still ? this.pointer.x * 0.6 : 0;
      }

      if (card === this.focused && !still) {
        // The open card sways more and looks at the pointer
        offset.ry += Math.sin(time * 0.9) * 0.14 + this.pointer.x * 0.5;
        offset.rx += Math.cos(time * 0.7) * 0.08 - this.pointer.y * 0.35;
      }

      card.update(time, dt, offset, still);
      if (this.state === DeckState.CAROUSEL) card.group.position.x += this.dragOffset;
    });
  }
}
