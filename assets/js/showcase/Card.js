import { cardVertex, cardFragment } from "./shaders/card.glsl.js";
import { PX_W, PX_H, drawBack, drawJoker, jokerFor } from "./art.js";

export const CARD_H = PX_H / PX_W; // the card is 1 unit wide

const plane = new THREE.PlaneGeometry(1, CARD_H);
const grid = new THREE.Vector2(PX_W, PX_H);

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function material(texture, extra = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: cardVertex,
    fragmentShader: cardFragment,
    uniforms: {
      uTexture: { value: texture },
      uJoker: { value: extra.joker || null },
      uHasJoker: { value: Boolean(extra.joker) },
      uGrid: { value: grid },
      uTime: { value: 0 },
      uDim: { value: 0 },
      uShadow: { value: extra.shadow || 0 },
      uEdition: { value: extra.edition || 0 },
      uTilt: { value: new THREE.Vector2() },
    },
    transparent: Boolean(extra.shadow),
    depthWrite: !extra.shadow,
  });
}

let backTexture = null;

export class Card {
  constructor(data, index) {
    this.data = data;
    this.index = index;
    this.joker = jokerFor(data.url);
    this.dim = 0;
    this.targetDim = 0;
    this.shake = 0; // seconds left of the wobble
    this.wait = 0; // seconds before it follows its target

    const art = drawJoker(this.joker);
    const front = toTexture(art.stage);
    this.eyes = { open: toTexture(art.open), shut: toTexture(art.shut) };
    backTexture = backTexture || toTexture(drawBack());

    this.group = new THREE.Group();
    this.front = new THREE.Mesh(plane, material(front, { edition: this.joker.edition, joker: this.eyes.open }));
    this.front.userData.card = this;
    const back = new THREE.Mesh(plane, material(backTexture));
    back.rotation.y = Math.PI;
    this.shadow = new THREE.Mesh(plane, material(front, { shadow: 0.32 }));
    this.group.add(this.front, back, this.shadow);

    this.pos = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
    this.target = { ...this.pos };
  }

  moveTo(target, wait = 0) {
    Object.assign(this.target, { rx: 0, ry: 0, rz: 0 }, target);
    this.wait = wait;
  }

  // `offset` is the idle float and tilt, added on top of the resting position
  update(time, dt, offset, still) {
    const u = this.front.material.uniforms;
    this.wait -= dt;
    if (this.wait <= 0) {
      const k = still ? 1 : 1 - Math.exp(-dt * 11);
      for (const key in this.pos) this.pos[key] += (this.target[key] - this.pos[key]) * k;
    }
    this.dim += (this.targetDim - this.dim) * (still ? 1 : 1 - Math.exp(-dt * 12));

    let wobble = 0;
    if (this.shake > 0 && !still) {
      this.shake -= dt;
      wobble = Math.sin(this.shake * 42) * 0.11 * Math.max(0, this.shake / 0.4);
    }

    const { x, y, z, rx, ry, rz, s } = this.pos;
    this.group.position.set(x, y + offset.y, z);
    this.group.rotation.set(rx + offset.rx, ry + offset.ry, rz + offset.rz + wobble);
    this.group.scale.setScalar(s * (1 + Math.abs(wobble) * 0.4));

    // The shadow falls away from the light, more so when the card is lifted
    const lift = 0.035 + Math.max(0, z) * 0.12;
    this.shadow.position.set(lift * 0.5, -lift, -0.02);
    this.shadow.visible = Math.cos(ry) > 0.3;

    u.uTime.value = time;
    u.uJoker.value = !still && (time + this.index * 1.37) % 4.1 < 0.13 ? this.eyes.shut : this.eyes.open;
    u.uDim.value = this.dim;
    u.uTilt.value.set(this.group.rotation.y, this.group.rotation.x);
  }
}
