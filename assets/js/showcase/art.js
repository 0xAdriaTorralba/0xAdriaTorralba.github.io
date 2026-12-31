// Original pixel art for the joker cards. Everything is drawn in code on a small
// grid (71×95, one cell per pixel), so there are no image files to load.

export const PX_W = 71;
export const PX_H = 95;

const INK = "#2b2d3a";
const CREAM = "#f6efdf";
const SKIN = "#fbe3cf";
const WHITE = "#ffffff";
const RED = "#e8483f";
const BLUE = "#2f8fe0";
const GREEN = "#3fae74";
const GOLD = "#f5b52e";
const PURPLE = "#8a5bd6";
const ORANGE = "#f08030";

const GLYPHS = {
  J: ["..#", "..#", "..#", "#.#", "###"],
  O: ["###", "#.#", "#.#", "#.#", "###"],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"],
  E: ["###", "#..", "##.", "#..", "###"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"],
  H: ["#.#", "#.#", "###", "#.#", "#.#"],
  L: ["#..", "#..", "#..", "#..", "###"],
};

function tone(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => mix(v).toString(16).padStart(2, "0")).join("");
}

// A layer of flat colours. `ink()` adds the light, the shade and the outline.
class Layer {
  constructor() {
    this.cells = new Array(PX_W * PX_H).fill(null);
  }
  get(x, y) {
    return x < 0 || y < 0 || x >= PX_W || y >= PX_H ? null : this.cells[y * PX_W + x];
  }
  set(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < PX_W && y < PX_H) this.cells[y * PX_W + x] = c;
    return this;
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) this.set(x, y, c);
    return this;
  }
  ring(cx, cy, r, c, t = 1.2) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++)
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) if (Math.abs(Math.hypot(x - cx, y - cy) - r) < t / 2 + 0.15) this.set(x, y, c);
    return this;
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t, c);
    return this;
  }
  poly(pts, c) {
    for (let y = 0; y < PX_H; y++)
      for (let x = 0; x < PX_W; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i];
          const [xj, yj] = pts[j];
          if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.set(x, y, c);
      }
    return this;
  }
  // rows of characters; `key` maps each character to a colour
  map(x, y, rows, key) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => key[ch] && this.set(x + i, y + j, key[ch])));
    return this;
  }
  glyph(x, y, ch, c) {
    return this.map(x, y, GLYPHS[ch], { "#": c });
  }
  ink(outline = INK) {
    const src = this.cells.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= PX_W || y >= PX_H ? null : src[y * PX_W + x]);
    for (let y = 0; y < PX_H; y++)
      for (let x = 0; x < PX_W; x++) {
        const c = at(x, y);
        if (c) {
          if (c === INK) continue;
          if (!at(x + 1, y) || !at(x, y + 1) || !at(x + 2, y)) this.set(x, y, tone(c, -0.24));
          else if (!at(x - 1, y) || !at(x, y - 1)) this.set(x, y, tone(c, 0.35));
        } else if (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1)) this.set(x, y, outline);
      }
    return this;
  }
  over(ctx) {
    this.cells.forEach((c, i) => {
      if (!c) return;
      ctx.fillStyle = c;
      ctx.fillRect(i % PX_W, Math.floor(i / PX_W), 1, 1);
    });
  }
}

// ── Jester parts ──────────────────────────────────────────
function hat(l, cx, y, a, b, bell = GOLD, w = 11) {
  l.poly(
    [
      [cx - w, y + 1],
      [cx - w - 3, y - 9],
      [cx - w - 9, y - 9],
      [cx - w - 7, y - 15],
      [cx - w + 1, y - 17],
      [cx - 1, y - 7],
      [cx, y + 1],
    ],
    a
  );
  l.poly(
    [
      [cx + w + 1, y + 1],
      [cx + w + 4, y - 9],
      [cx + w + 10, y - 9],
      [cx + w + 8, y - 15],
      [cx + w, y - 17],
      [cx + 2, y - 7],
      [cx, y + 1],
    ],
    b
  );
  l.poly(
    [
      [cx - 6, y + 1],
      [cx - 5, y - 12],
      [cx, y - 22],
      [cx + 6, y - 12],
      [cx + 7, y + 1],
    ],
    tone(a, -0.18)
  );
  l.rect(cx - w, y, w * 2 + 1, 3, bell);
  l.oval(cx - w - 9, y - 6, 2, 2, bell)
    .oval(cx + w + 10, y - 6, 2, 2, bell)
    .oval(cx, y - 23, 2, 2, bell);
}

function features(l, cx, cy, { mood = "grin", eye = INK, cheek = RED, nose = RED } = {}) {
  for (const s of [-1, 1]) {
    if (mood === "wink" && s === 1) l.rect(cx + 3, cy - 2, 5, 1, eye);
    else l.rect(cx + s * 5 - 1, cy - 4, 3, 4, WHITE).rect(cx + s * 5, cy - 3, 2, 3, eye);
    l.rect(cx + s * 5 - 1, cy - 7, 3, 1, eye).rect(cx + s * 9 - 1, cy + 2, 2, 2, cheek);
  }
  if (nose) l.oval(cx, cy + 1, 1, 1, nose);
  if (mood === "oh") l.oval(cx, cy + 6, 2, 2, INK);
  else {
    l.rect(cx - 7, cy + 4, 1, 1, INK).rect(cx + 7, cy + 4, 1, 1, INK);
    l.rect(cx - 6, cy + 5, 13, 1, INK)
      .rect(cx - 5, cy + 6, 11, 2, WHITE)
      .rect(cx - 4, cy + 8, 9, 1, INK);
    for (const x of [-3, 0, 3]) l.rect(cx + x, cy + 6, 1, 2, "#c9c4bb");
  }
}

function jester(ctx, { a, b, bell, mood, skin = SKIN, cy = 40 }) {
  const cx = 35;
  const body = new Layer();
  body
    .poly(
      [
        [13, 89],
        [16, 68],
        [27, 61],
        [35, 60],
        [35, 89],
      ],
      a
    )
    .poly(
      [
        [35, 60],
        [44, 61],
        [55, 68],
        [58, 89],
        [35, 89],
      ],
      b
    );
  body.ink().over(ctx);
  const ruff = new Layer();
  for (let i = 0; i < 6; i++)
    ruff.poly(
      [
        [18 + i * 6, 58],
        [24.5 + i * 6, 58],
        [21 + i * 6, 67],
      ],
      i % 2 ? CREAM : bell || GOLD
    );
  ruff.rect(19, 56, 34, 3, CREAM).ink().over(ctx);
  const head = new Layer();
  head.oval(cx, cy + 3, 12, 14, skin);
  hat(head, cx, cy - 9, a, b, bell);
  head.ink();
  features(head, cx, cy + 2, { mood });
  head.over(ctx);
}

const layer = (ctx, draw, outline) => {
  const l = new Layer();
  draw(l);
  l.ink(outline).over(ctx);
  return (detail) => {
    const d = new Layer();
    detail(d);
    d.over(ctx);
  };
};

function bicycle(l, x, y, r, frame, tyre = INK) {
  const g = r * 2 + 6;
  for (const wx of [x, x + g]) l.ring(wx, y, r, tyre, 1.6).set(wx, y, tyre);
  l.line(x, y, x + g / 3, y - r, frame, 2)
    .line(x + g / 3, y - r, x + g - 3, y - r, frame, 2)
    .line(x + g / 3, y - r, x + g / 2, y, frame, 2);
  l.line(x, y, x + g / 2, y, frame, 2)
    .line(x + g / 2, y, x + g - 3, y - r, frame, 2)
    .line(x + g, y, x + g - 4, y - r - 4, frame, 2);
  l.rect(x + g / 3 - 3, y - r - 3, 7, 2, tyre).rect(x + g - 7, y - r - 5, 6, 2, tyre);
}

// ── One joker per project ─────────────────────────────────
const scenes = {
  raycast_extensions(ctx) {
    jester(ctx, { a: RED, b: "#ff8a65", bell: GOLD, mood: "grin" });
    layer(ctx, (l) =>
      l.poly(
        [
          [38, 58],
          [24, 75],
          [33, 75],
          [29, 89],
          [47, 70],
          [37, 70],
          [43, 58],
        ],
        "#ffd84a"
      )
    );
    [
      [17, 70, BLUE],
      [54, 70, GREEN],
      [17, 81, PURPLE],
      [54, 81, ORANGE],
    ].forEach(([x, y, c]) => layer(ctx, (l) => l.rect(x - 3, y - 3, 7, 7, c)));
  },
  bike_vim_keybindings(ctx) {
    jester(ctx, { a: GREEN, b: "#256b4b", bell: "#d8f27a", mood: "wink" });
    ["H", "J", "K", "L"].forEach((ch, i) => {
      const x = 13 + i * 11.5;
      layer(ctx, (l) => l.rect(x, 73, 10, 12, "#d9d4ca"))((d) => d.rect(x + 1, 73, 8, 9, WHITE).glyph(Math.round(x) + 4, 75, ch, INK));
    });
  },
  sis(ctx) {
    const six = [RED, ORANGE, GOLD, GREEN, BLUE, PURPLE];
    layer(ctx, (l) => {
      l.rect(17, 34, 37, 50, "#fffaf0");
      hat(l, 35, 33, PURPLE, BLUE, GOLD, 14);
    })((d) => {
      for (let y = 40; y < 68; y += 5) d.rect(20, y, 31, 1, "#cfe0f0");
      features(d, 35, 52);
      six.forEach((c, i) => d.oval(21 + i * 5.7, 75, 2, 2, c));
    });
    layer(ctx, (l) =>
      l.poly(
        [
          [52, 58],
          [56, 55],
          [62, 74],
          [60, 80],
          [57, 76],
        ],
        GOLD
      )
    );
  },
  croisette_cc(ctx) {
    jester(ctx, { a: GOLD, b: "#fff0b8", bell: RED, mood: "grin" });
    layer(ctx, (l) => {
      l.ring(24, 70, 5, GOLD, 2).ring(47, 70, 5, GOLD, 2);
      l.poly(
        [
          [24, 62],
          [48, 62],
          [46, 75],
          [39, 80],
          [33, 80],
          [26, 75],
        ],
        "#ffcf3f"
      );
      l.rect(33, 80, 6, 4, "#d9951c").rect(27, 84, 18, 5, "#8a4b2a");
    })((d) => d.rect(35, 66, 3, 9, RED).rect(33, 68, 2, 2, RED).rect(33, 75, 7, 2, RED));
  },
  wiki_xines(ctx) {
    layer(ctx, (l) => {
      l.rect(14, 35, 43, 50, "#c8322b").rect(17, 81, 40, 4, CREAM);
      hat(l, 35, 34, RED, GOLD, "#ffe08a", 15);
    })((d) => {
      d.rect(18, 39, 1, 40, "#ffb3a8");
      features(d, 36, 50, { nose: GOLD, cheek: GOLD });
      // 文, "writing"
      d.rect(35, 64, 3, 2, GOLD).rect(27, 67, 19, 2, GOLD);
      d.line(31, 69, 43, 78, GOLD, 2).line(41, 69, 29, 78, GOLD, 2);
    });
  },
  bicing_ios(ctx) {
    layer(ctx, (l) => {
      l.rect(19, 32, 33, 54, "#3b4256");
      hat(l, 35, 32, BLUE, GREEN, WHITE, 13);
    })((d) => {
      d.rect(21, 37, 29, 44, "#bfe6ff").rect(31, 83, 9, 1, "#8b93a8");
      d.rect(21, 66, 29, 15, "#8fd3a6");
      features(d, 35, 48);
      bicycle(d, 27, 74, 4, RED);
    });
  },
  raycast_bicing(ctx) {
    jester(ctx, { a: PURPLE, b: "#ff6fae", bell: GOLD, mood: "oh", cy: 36 });
    layer(ctx, (l) => bicycle(l, 20, 78, 9, RED, "#565b70"), CREAM);
  },
  delegative(ctx) {
    layer(ctx, (l) => {
      l.rect(12, 42, 47, 43, "#4f78d8").rect(10, 38, 51, 6, "#6c93ee");
    })((d) => {
      d.rect(24, 40, 23, 2, INK);
      features(d, 35, 58);
      d.rect(15, 75, 41, 6, GOLD).rect(17, 77, 37, 1, "#b37a12").rect(17, 79, 30, 1, "#b37a12");
    });
    layer(ctx, (l) => l.rect(27, 24, 17, 17, WHITE))((d) => d.line(30, 30, 34, 34, GREEN, 2).line(34, 34, 40, 28, GREEN, 2).rect(26, 41, 19, 1, INK));
    layer(ctx, (l) => hat(l, 35, 26, PURPLE, RED, GOLD, 9));
  },
  sand_walker(ctx) {
    const sky = new Layer();
    sky
      .oval(50, 24, 7, 7, "#ffe27a")
      .poly(
        [
          [12, 80],
          [28, 68],
          [46, 76],
          [59, 70],
          [59, 89],
          [12, 89],
        ],
        "#e0a860"
      )
      .poly(
        [
          [12, 89],
          [12, 84],
          [40, 78],
          [59, 85],
          [59, 89],
        ],
        "#f0c27c"
      );
    sky.over(ctx);
    layer(ctx, (l) => {
      l.rect(25, 36, 21, 47, "#4fae5c").oval(35, 36, 10, 6, "#4fae5c");
      l.rect(14, 56, 12, 6, "#4fae5c").rect(14, 45, 6, 14, "#4fae5c").rect(45, 62, 12, 6, "#4fae5c").rect(51, 50, 6, 14, "#4fae5c");
      hat(l, 35, 34, RED, BLUE, GOLD, 9);
    })((d) => {
      features(d, 35, 50);
      for (const [x, y] of [
        [28, 64],
        [40, 67],
        [33, 72],
        [28, 78],
        [41, 78],
        [16, 50],
        [54, 55],
      ])
        d.rect(x, y, 1, 2, "#d9f5c8");
    });
  },
  twitter_recsys(ctx) {
    layer(ctx, (l) => {
      l.poly(
        [
          [10, 62],
          [24, 58],
          [24, 74],
        ],
        "#2577b8"
      )
        .oval(34, 62, 17, 18, "#4db2f0")
        .oval(39, 47, 13, 13, "#4db2f0");
      l.poly(
        [
          [50, 46],
          [61, 50],
          [50, 54],
        ],
        ORANGE
      )
        .rect(30, 80, 2, 8, ORANGE)
        .rect(39, 80, 2, 8, ORANGE);
      hat(l, 39, 37, RED, GOLD, WHITE, 9);
    })((d) => {
      d.oval(38, 68, 9, 9, "#d6f0ff").oval(43, 46, 3, 3, WHITE).rect(43, 45, 2, 3, INK).oval(34, 46, 2, 3, WHITE).rect(34, 45, 2, 3, INK);
      d.poly(
        [
          [18, 58],
          [31, 60],
          [24, 74],
          [19, 70],
        ],
        "#2f8fd0"
      );
      d.map(35, 64, [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."], { "#": RED });
    });
  },
  data_vis_linguistics(ctx) {
    layer(ctx, (l) => l.rect(13, 60, 12, 25, BLUE))((d) => d.rect(16, 66, 2, 3, INK).rect(20, 66, 2, 3, INK).rect(17, 73, 4, 1, INK));
    layer(ctx, (l) => l.rect(46, 50, 12, 35, GREEN))((d) => d.rect(49, 56, 2, 3, INK).rect(53, 56, 2, 3, INK).rect(50, 62, 4, 3, INK));
    layer(ctx, (l) => {
      l.rect(23, 36, 25, 49, RED);
      hat(l, 35, 35, GOLD, PURPLE, WHITE, 11);
    })((d) => features(d, 35, 50, { nose: GOLD, cheek: "#ffb0a8" }));
    layer(ctx, (l) => l.rect(11, 85, 49, 3, CREAM));
  },
  fractal_explorer(ctx) {
    const ramp = ["#241a4d", "#3b2a86", "#5a3fc0", "#8a5bd6", "#d06ad0", "#ff8a8a", "#ffc46b", "#fff0a8"];
    const l = new Layer();
    for (let y = 8; y < 88; y++)
      for (let x = 12; x < 59; x++) {
        const cr = (y - 60) / 25;
        const ci = (x - 35) / 25;
        let zr = 0;
        let zi = 0;
        let n = 0;
        while (n < 40 && zr * zr + zi * zi < 4) {
          [zr, zi] = [zr * zr - zi * zi + cr, 2 * zr * zi + ci];
          n++;
        }
        l.set(x, y, n === 40 ? "#15102b" : ramp[Math.min(ramp.length - 1, Math.floor(n / 1.6))]);
      }
    l.over(ctx);
    const face = new Layer();
    features(face, 35, 61, { eye: "#15102b", cheek: "#ff8a8a", nose: GOLD });
    face.over(ctx);
    layer(ctx, (h) => hat(h, 35, 33, PURPLE, "#ff6fae", GOLD, 9));
  },
  default(ctx) {
    jester(ctx, { a: RED, b: BLUE, bell: GOLD, mood: "grin" });
  },
};

// `edition` picks the shine: 0 none, 1 foil, 2 holographic, 3 polychrome.
const JOKERS = {
  raycast_extensions: { kind: "Extension", edition: 2, back: ["#ffd9c9", "#ffc3ac"] },
  bike_vim_keybindings: { kind: "Extension", edition: 1, back: ["#d9f2e0", "#bfe6cc"] },
  sis: { kind: "App", edition: 0, back: ["#dcd6fa", "#c8bff3"] },
  croisette_cc: { kind: "Hackathon", edition: 3, back: ["#5cc3e8", "#46acd2"] },
  wiki_xines: { kind: "Wiki", edition: 0, back: ["#ffe9b0", "#ffdc8a"] },
  bicing_ios: { kind: "App", edition: 0, back: ["#ffd3da", "#ffbcc7"] },
  raycast_bicing: { kind: "Extension", edition: 1, back: ["#bfe9e4", "#a2dbd4"] },
  delegative: { kind: "Hackathon", edition: 3, back: ["#ffd0a8", "#ffbd87"] },
  sand_walker: { kind: "Hackathon", edition: 0, back: ["#9fdcf2", "#8bcfe8"] },
  twitter_recsys: { kind: "Academic", edition: 0, back: ["#ffe6a3", "#ffd97a"] },
  data_vis_linguistics: { kind: "Academic", edition: 0, back: ["#d3e4f7", "#bdd5f0"] },
  fractal_explorer: { kind: "Academic", edition: 2, back: ["#241a4d", "#241a4d"] },
  default: { kind: "Project", edition: 0, back: ["#e6e0d2", "#d8d0be"] },
};

export function jokerFor(url) {
  const slug = (url || "").split("/").filter(Boolean).pop();
  const id = JOKERS[slug] ? slug : "default";
  return { id, ...JOKERS[id] };
}

function newCard(fill, edge) {
  const canvas = document.createElement("canvas");
  canvas.width = PX_W;
  canvas.height = PX_H;
  const ctx = canvas.getContext("2d");
  // stepped corners: one inset per row, from the outside in
  const inset = [5, 3, 2, 1, 1];
  const shape = (c, m) => {
    ctx.fillStyle = c;
    for (let y = m; y < PX_H - m; y++) {
      const i = m + (inset[Math.min(y - m, PX_H - 1 - m - y)] || 0);
      ctx.fillRect(i, y, PX_W - i * 2, 1);
    }
  };
  shape(edge, 0);
  shape(fill, 1);
  return { canvas, ctx };
}

export function drawFront(joker) {
  const { canvas, ctx } = newCard(CREAM, "#a9a294");
  const [light, dark] = joker.back;
  for (let y = 6; y < 89; y++)
    for (let x = 11; x < 60; x++) {
      ctx.fillStyle = Math.floor((x + y) / 6) % 2 ? light : dark;
      ctx.fillRect(x, y, 1, 1);
    }
  const text = new Layer();
  [..."JOKER"].forEach((ch, i) => {
    text.glyph(5, 8 + i * 7, ch, INK);
    // the same word upside down in the opposite corner
    GLYPHS[ch].forEach((row, j) => [...row].forEach((v, k) => v === "#" && text.set(PX_W - 6 - k, PX_H - 9 - i * 7 - j, INK)));
  });
  text.over(ctx);
  scenes[joker.id](ctx);
  return canvas;
}

export function drawBack() {
  const { canvas, ctx } = newCard(CREAM, "#a9a294");
  for (let y = 5; y < 90; y++)
    for (let x = 5; x < 66; x++) {
      const d = Math.abs(((x - 35 + 700) % 12) - 6) + Math.abs(((y - 47 + 720) % 12) - 6);
      ctx.fillStyle = d < 3 ? "#ffb3a0" : d < 6 ? "#d8433b" : "#b02f33";
      ctx.fillRect(x, y, 1, 1);
    }
  layer(ctx, (l) => l.oval(35, 47, 19, 19, CREAM));
  layer(ctx, (l) => hat(l, 35, 54, RED, BLUE, GOLD, 7));
  return canvas;
}
