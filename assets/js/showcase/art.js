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
  // changes the filled cells, e.g. to print a pattern on a cloth
  dye(fn) {
    this.cells = this.cells.map((c, i) => c && fn(i % PX_W, Math.floor(i / PX_W), c));
    return this;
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
          else if ((x + y) % 2 && (!at(x + 4, y) || !at(x, y + 3))) this.set(x, y, tone(c, -0.16));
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

const harlequin = (x, y, c) => ((Math.floor((x + y) / 5) + Math.floor((x - y + 200) / 5)) % 2 ? tone(c, -0.2) : c);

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

// The front layer is drawn twice, the second time with the eyes shut
let blink = false;

function features(l, cx, cy, { mood = "grin", eye = INK, cheek = RED, nose = RED } = {}) {
  for (const s of [-1, 1]) {
    if (blink || (mood === "wink" && s === 1)) l.rect(cx + s * 5 - 2, cy - 2, 5, 1, eye);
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

function jester(ctx, { a, b, bell, mood, skin = SKIN, hair = ORANGE, cy = 40 }) {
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
  body.dye(harlequin).ink().over(ctx);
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
  for (const s of [-1, 1]) head.oval(cx + s * 12, cy + 1, 4, 5, hair).oval(cx + s * 13, cy + 6, 3, 4, hair);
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

const gloves = (ctx, spots) =>
  spots.forEach(([x, y]) =>
    layer(ctx, (l) => l.oval(x, y, 3, 3, WHITE))((d) => d.rect(x - 1, y - 1, 1, 3, "#c9c4bb").rect(x + 1, y - 1, 1, 3, "#c9c4bb"))
  );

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
    jester(ctx, { a: RED, b: "#ff8a65", bell: GOLD, hair: "#4db2f0" });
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
    jester(ctx, { a: GREEN, b: "#256b4b", bell: "#d8f27a", mood: "wink", hair: PURPLE });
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
    jester(ctx, { a: GOLD, b: "#fff0b8", bell: RED, hair: RED });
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
    })((d) => d.rect(28, 65, 2, 8, "#fff3c0").rect(35, 66, 3, 9, RED).rect(33, 68, 2, 2, RED).rect(33, 75, 7, 2, RED));
    gloves(ctx, [
      [18, 72],
      [53, 72],
    ]);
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
    jester(ctx, { a: PURPLE, b: "#ff6fae", bell: GOLD, mood: "oh", cy: 36, hair: "#46c2b3" });
    layer(ctx, (l) => bicycle(l, 20, 78, 9, RED, "#565b70"), CREAM);
    gloves(ctx, [
      [27, 65],
      [43, 63],
    ]);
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
      d.oval(38, 68, 9, 9, "#d6f0ff")
        .oval(43, 46, 3, 3, WHITE)
        .rect(43, blink ? 47 : 45, 2, blink ? 1 : 3, INK)
        .oval(34, 46, 2, 3, WHITE)
        .rect(34, blink ? 47 : 45, 2, blink ? 1 : 3, INK);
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
    const face = new Layer();
    features(face, 35, 61, { eye: "#15102b", cheek: "#ff8a8a", nose: GOLD });
    face.over(ctx);
    layer(ctx, (h) => hat(h, 35, 33, PURPLE, "#ff6fae", GOLD, 9));
  },
  default(ctx) {
    jester(ctx, { a: RED, b: BLUE, bell: GOLD, mood: "grin" });
  },
};

// ── One stage per project ─────────────────────────────────
const LEFT = 11;
const RIGHT = 60;
const TOP = 6;
const BOTTOM = 89;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Paints the whole stage: `f` goes from 0 to 1 along the colour ramp, dithered
function wash(l, ramp, f) {
  for (let y = TOP; y < BOTTOM; y++)
    for (let x = LEFT; x < RIGHT; x++) {
      const v = Math.max(0, Math.min(1, f(x, y))) * (ramp.length - 1);
      l.set(x, y, ramp[Math.min(ramp.length - 1, Math.floor(v + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16))]);
    }
}
const down = (x, y) => (y - TOP) / (BOTTOM - TOP);

function rays(l, a, b, cy = 46) {
  wash(l, [tone(a, 0.25), a, tone(a, -0.35)], (x, y) => Math.hypot(x - 35, y - cy) / 48);
  l.dye((x, y, c) =>
    Math.floor(((Math.atan2(y - cy, x - 35) + Math.PI) / (2 * Math.PI)) * 24) % 2 ? c : tone(b, -0.3 * Math.min(1, Math.hypot(x - 35, y - cy) / 48))
  );
}
const star = (l, x, y, c, r = 1) =>
  l
    .line(x - r, y, x + r, y, c)
    .line(x, y - r, x, y + r, c)
    .set(x, y, WHITE);
const stars = (l, list, c = "#fff3b0") => list.forEach(([x, y, r]) => star(l, x, y, c, r));
const cloud = (l, x, y, c = WHITE) =>
  l
    .oval(x, y, 4, 2, c)
    .oval(x + 5, y - 2, 4, 3, c)
    .oval(x + 10, y, 5, 2, c);
const heart = (l, x, y, c) => l.map(x, y, [".#.#.", "#####", "#####", ".###.", "..#.."], { "#": c });

function palm(l, x, y, h, dir) {
  for (let i = 0; i < h; i++) l.rect(x + dir * Math.round((i * i) / (h * 4)), y - i, 2, 1, i % 3 ? "#8a5a34" : "#6d4426");
  const tx = x + dir * Math.round(h / 4);
  for (const [dx, dy] of [
    [-9, 2],
    [-7, -4],
    [0, -7],
    [8, -4],
    [9, 3],
  ])
    l.line(tx, y - h, tx + dx, y - h + dy, "#2f9e5f", 2).line(tx, y - h, tx + dx * 0.6, y - h + dy * 0.4 - 1, "#57c97f");
}

const stages = {
  raycast_extensions(l) {
    rays(l, "#4a3391", "#3a2676");
    stars(l, [
      [15, 12, 2],
      [55, 11, 1],
      [14, 46, 1],
      [57, 44, 2],
      [16, 58, 1],
      [55, 58, 1],
      [24, 9, 0],
      [47, 8, 0],
    ]);
    for (const [x, y, c] of [
      [13, 24, RED],
      [51, 27, BLUE],
    ])
      l.rect(x, y, 7, 6, "#6b52bd")
        .rect(x, y, 7, 2, c)
        .rect(x + 1, y + 3, 4, 1, "#a893ea");
  },
  bike_vim_keybindings(l) {
    wash(l, ["#1d3b30", "#12261f", "#0c1a16"], (x, y) => Math.hypot(x - 35, y - 40) / 50);
    const code = [
      [9, 6, 12],
      [5, 14, 8],
      [14, 5, 9],
      [7, 11, 0],
      [12, 8, 7],
      [6, 16, 5],
      [10, 9, 10],
      [15, 4, 8],
      [8, 12, 6],
      [5, 7, 14],
      [11, 10, 4],
      [9, 13, 8],
      [6, 8, 11],
    ];
    code.forEach(([a, b, c], i) => {
      const y = 9 + i * 5;
      l.rect(13, y, 1, 2, "#3f7a5e")
        .rect(17, y, a, 2, "#3fae74")
        .rect(18 + a, y, b, 2, "#d8f27a")
        .rect(20 + a + b, y, Math.min(c, 37 - a - b), 2, "#2f7f9e");
    });
    l.rect(LEFT, 74, 49, 15, "#24503f");
  },
  sis(l) {
    [RED, ORANGE, GOLD, GREEN, BLUE, PURPLE].forEach((c, i) => l.rect(LEFT + Math.round(i * 8.17), TOP, 9, BOTTOM - TOP, tone(c, 0.12)));
    l.dye((x, y, c) => (y > 68 && (x + y) % 2 ? tone(c, -0.35) : y > 78 ? tone(c, -0.3) : (y < 20 && (x + y) % 2) || y < 11 ? tone(c, 0.3) : c));
    stars(
      l,
      [
        [14, 26, 1],
        [56, 24, 1],
        [13, 70, 1],
        [57, 46, 1],
      ],
      WHITE
    );
  },
  croisette_cc(l) {
    wash(l, ["#2f6fd0", "#4fa8ea", "#ffd9a0", "#ffb36b"], (x, y) => down(x, y) * 1.7);
    l.oval(35, 50, 15, 15, "#fff0b0").oval(35, 50, 12, 12, "#ffe27a");
    l.rect(LEFT, 58, 49, 31, "#1f7fc4");
    for (let i = 0; i < 26; i++) l.rect(LEFT + ((i * 17) % 45), 60 + ((i * 7) % 16), 4, 1, i % 3 ? "#5fc0ee" : "#fff0b0");
    l.rect(LEFT, 78, 49, 11, "#f0cf95");
    palm(l, 13, 80, 34, 1);
    palm(l, 56, 80, 30, -1);
    [
      [16, 10, RED],
      [27, 14, GREEN],
      [44, 9, PURPLE],
      [54, 16, RED],
      [22, 22, GOLD],
      [50, 27, WHITE],
      [15, 30, BLUE],
      [40, 8, GOLD],
    ].forEach(([x, y, c]) => l.rect(x, y, 2, 1, c));
  },
  wiki_xines(l) {
    wash(l, ["#ffd76a", "#ffb84d", "#f08a3c"], down);
    l.oval(45, 27, 11, 11, "#e8483f");
    l.poly(
      [
        [11, 68],
        [22, 50],
        [31, 62],
        [43, 46],
        [60, 66],
        [60, 89],
        [11, 89],
      ],
      "#d9743a"
    ).poly(
      [
        [11, 80],
        [20, 70],
        [34, 78],
        [50, 66],
        [60, 74],
        [60, 89],
        [11, 89],
      ],
      "#a8433a"
    );
    cloud(l, 14, 44, "#fff0c4");
    cloud(l, 46, 52, "#fff0c4");
    for (const x of [15, 55])
      l.rect(x, TOP, 1, 5, INK)
        .oval(x, 15, 3, 4, "#d8322b")
        .rect(x - 1, 11, 3, 1, GOLD)
        .rect(x - 1, 19, 3, 1, GOLD)
        .rect(x, 20, 1, 4, GOLD);
  },
  bicing_ios(l) {
    // Street grid with cut corners and a diagonal avenue
    l.rect(LEFT, TOP, 49, 83, "#66718c");
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 4; c++) {
        const x = LEFT + 1 + c * 12;
        const y = TOP + 1 + r * 12;
        const block = (r * 3 + c) % 5 === 0 ? "#8fd3a6" : (r + c) % 2 ? "#ffc9b0" : "#ffb79a";
        l.rect(x + 2, y, 6, 10, block)
          .rect(x, y + 2, 10, 6, block)
          .rect(x + 1, y + 1, 8, 8, block)
          .rect(x + 4, y + 4, 2, 2, tone(block, 0.5));
      }
    l.line(LEFT, 84, 58, 20, "#66718c", 3).line(LEFT, 85, 59, 20, "#e8483f");
    for (const [x, y, c] of [
      [15, 32, RED],
      [56, 40, BLUE],
      [14, 60, GREEN],
      [56, 72, RED],
    ])
      l.rect(x, y + 3, 1, 4, INK)
        .oval(x, y, 3, 3, c)
        .rect(x, y, 1, 1, WHITE);
  },
  raycast_bicing(l) {
    wash(l, ["#5b3fa8", "#c9579b", "#ff9a6b", "#ffd98a"], (x, y) => down(x, y) * 1.4);
    [
      [11, 40, 8],
      [19, 48, 7],
      [26, 36, 6],
      [44, 42, 7],
      [51, 33, 9],
    ].forEach(([x, y, w], i) => {
      l.rect(x, y, w, 40, "#3a2a5f").rect(x + w - 1, y, 1, 40, "#2a1d49");
      for (let j = y + 3; j < 74; j += 4) for (let k = x + 1; k < x + w - 2; k += 3) l.rect(k, j, 1, 2, (j * 7 + k + i) % 3 ? "#ffd98a" : "#6b4f9e");
    });
    l.rect(LEFT, 74, 49, 15, "#4a4d63").rect(LEFT, 74, 49, 1, "#8b8fa8");
    for (let x = 13; x < 60; x += 10) l.rect(x, 86, 6, 1, "#ffe27a");
    stars(l, [
      [15, 14, 1],
      [54, 12, 1],
      [48, 22, 0],
      [20, 26, 0],
    ]);
  },
  delegative(l) {
    wash(l, ["#2c2466", "#6b3fa0", "#e0608a", "#ffb07a"], (x, y) => down(x, y) * 1.3);
    stars(l, [
      [52, 11, 1],
      [16, 24, 1],
      [55, 32, 1],
      [45, 8, 0],
      [22, 12, 0],
    ]);
    l.poly(
      [
        [16, 60],
        [18, 40],
        [18.6, 18],
        [20.4, 18],
        [21, 40],
        [24, 60],
      ],
      "#2a1d49"
    )
      .rect(16, 40, 8, 2, "#2a1d49")
      .rect(15, 52, 10, 2, "#2a1d49")
      .rect(19, 12, 1, 7, "#2a1d49");
    l.rect(LEFT, 60, 49, 29, "#3a2a5f");
    for (const [x, y, c] of [
      [50, 48, RED],
      [55, 52, WHITE],
      [45, 53, BLUE],
    ])
      l.rect(x, y, 1, 14, "#1b1336").rect(x + 1, y, 5, 3, c);
  },
  sand_walker(l) {
    wash(l, ["#2f6f9e", "#5fb7c9", "#ffd9a0", "#ff9f6b"], (x, y) => down(x, y) * 1.35);
    l.oval(49, 26, 8, 8, "#fff0b0").oval(49, 26, 6, 6, "#ffe27a");
    l.poly(
      [
        [11, 66],
        [22, 50],
        [33, 66],
      ],
      "#c98a4a"
    ).poly(
      [
        [22, 50],
        [33, 66],
        [25, 66],
      ],
      "#a86a38"
    );
    l.poly(
      [
        [11, 72],
        [28, 62],
        [46, 70],
        [60, 63],
        [60, 89],
        [11, 89],
      ],
      "#e0a860"
    ).poly(
      [
        [11, 82],
        [30, 74],
        [48, 82],
        [60, 76],
        [60, 89],
        [11, 89],
      ],
      "#f5cc88"
    );
    for (const [x, y] of [
      [14, 78],
      [20, 80],
      [48, 74],
      [54, 72],
      [16, 86],
      [52, 86],
    ])
      l.rect(x, y, 4, 1, "#c98a4a");
    stars(
      l,
      [
        [15, 12, 1],
        [27, 10, 0],
        [20, 20, 0],
      ],
      WHITE
    );
  },
  twitter_recsys(l) {
    wash(l, ["#ffb35c", "#ffd98a", "#fff0c4"], (x, y) => 1 - Math.hypot(x - 35, y - 50) / 50);
    cloud(l, 14, 24);
    cloud(l, 47, 34);
    cloud(l, 13, 54);
    [
      [14, 34, RED],
      [53, 14, "#ff6fae"],
      [15, 10, "#ff6fae"],
      [54, 60, RED],
      [13, 80, "#ff6fae"],
      [54, 80, RED],
    ].forEach(([x, y, c]) => heart(l, x, y, c));
    l.rect(LEFT, 87, 49, 2, "#8a5a34");
  },
  data_vis_linguistics(l) {
    wash(l, ["#2f4a8a", "#223566", "#182548"], (x, y) => Math.hypot(x - 35, y - 45) / 52);
    for (let y = 12; y < 88; y += 8) l.rect(LEFT, y, 49, 1, "#3f5da3");
    for (let x = 17; x < 60; x += 8) l.rect(x, TOP, 1, 83, "#3f5da3");
    const pts = [
      [11, 58],
      [18, 46],
      [26, 52],
      [40, 30],
      [48, 38],
      [59, 14],
    ];
    pts.slice(1).forEach((p, i) => l.line(...pts[i], ...p, GOLD, 2));
    pts.slice(1, -1).forEach(([x, y]) => l.oval(x, y, 2, 2, "#ff8a65"));
    [
      [13, 24, 3, "#5fc0ee"],
      [20, 32, 2, "#ff6fae"],
      [54, 44, 2, "#8fd3a6"],
      [15, 74, 2, "#ff6fae"],
      [48, 10, 1, "#5fc0ee"],
    ].forEach(([x, y, r, c]) => l.oval(x, y, r, r, c));
  },
  fractal_explorer(l) {
    const ramp = ["#241a4d", "#3b2a86", "#5a3fc0", "#8a5bd6", "#d06ad0", "#ff8a8a", "#ffc46b", "#fff0a8"];
    for (let y = TOP; y < BOTTOM; y++)
      for (let x = LEFT; x < RIGHT; x++) {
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
  },
  default(l) {
    rays(l, "#e8a33a", "#d9822e");
  },
};

// `edition` picks the shine: 0 none, 1 foil, 2 holographic, 3 polychrome.
const JOKERS = {
  raycast_extensions: { kind: "Extension", edition: 2, accent: "#c8322b", glow: "#ffd84a" },
  bike_vim_keybindings: { kind: "Extension", edition: 1, accent: "#1f7a50", glow: "#9df27a" },
  sis: { kind: "App", edition: 0, accent: "#6b45b8", glow: "#c9b0ff" },
  croisette_cc: { kind: "Hackathon", edition: 3, accent: "#c77a00", glow: "#ffe27a" },
  wiki_xines: { kind: "Wiki", edition: 0, accent: "#c8322b", glow: "#ffc04d" },
  bicing_ios: { kind: "App", edition: 0, accent: "#1f6fb8", glow: "#8fd8ff" },
  raycast_bicing: { kind: "Extension", edition: 1, accent: "#8a3f9e", glow: "#ff9ad0" },
  delegative: { kind: "Hackathon", edition: 3, accent: "#3f5fc0", glow: "#ffb07a" },
  sand_walker: { kind: "Hackathon", edition: 0, accent: "#2f8a45", glow: "#ffe08a" },
  twitter_recsys: { kind: "Academic", edition: 0, accent: "#2577b8", glow: "#9fdcff" },
  data_vis_linguistics: { kind: "Academic", edition: 0, accent: "#c8322b", glow: "#ffc46b" },
  fractal_explorer: { kind: "Academic", edition: 2, accent: "#6b45b8", glow: "#ff9ae0" },
  default: { kind: "Project", edition: 0, accent: "#c8322b", glow: "#ffd84a" },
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

// The stage with its frame, and the joker that floats over it (eyes open and shut)
export function drawJoker(joker) {
  const { canvas: stage, ctx } = newCard(CREAM, "#a9a294");
  ctx.fillStyle = INK;
  ctx.fillRect(LEFT - 1, TOP - 1, RIGHT - LEFT + 2, BOTTOM - TOP + 2);
  const scene = new Layer();
  stages[joker.id](scene);
  scene.dye((x, y, c) => (x >= LEFT && x < RIGHT && y >= TOP && y < BOTTOM ? c : null)).over(ctx);

  const print = new Layer();
  const { accent } = joker;
  // everything in the margins is printed twice, the second time upside down
  const both = (x, y, c) => print.set(x, y, c).set(PX_W - 1 - x, PX_H - 1 - y, c);
  [..."JOKER"].forEach((ch, i) => GLYPHS[ch].forEach((row, j) => [...row].forEach((v, k) => v === "#" && both(4 + k, 8 + i * 7 + j, accent))));
  for (let y = -3; y <= 3; y++)
    for (let x = -2; x <= 2; x++) if (Math.abs(x) * 1.5 + Math.abs(y) <= 3) both(5 + x, 48 + y, x + y < -1 ? tone(accent, 0.5) : accent);
  for (let y = 56; y < 84; y += 4) both(5, y, tone(accent, 0.45));
  print.over(ctx);

  const front = (shut) => {
    const canvas = document.createElement("canvas");
    canvas.width = PX_W;
    canvas.height = PX_H;
    blink = shut;
    scenes[joker.id](canvas.getContext("2d"));
    blink = false;
    return canvas;
  };
  return { stage, open: front(false), shut: front(true) };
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
