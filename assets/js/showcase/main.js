import { Deck, DeckState } from "./Deck.js";
import { CARD_H } from "./Card.js";
import { backgroundVertex, backgroundFragment } from "./shaders/background.glsl.js";
import { glowVertex, glowFragment } from "./shaders/glow.glsl.js";

// ── DOM refs ──────────────────────────────────────────────
const byId = (id) => document.getElementById(id);
const wrapper = byId("showcase-wrapper");
const loading = byId("showcase-loading");
const nameTag = byId("showcase-name");
const detail = byId("showcase-detail");

// Guard: show the error on the page if something blows up
window.addEventListener("error", (e) => {
  loading.textContent = "Error: " + e.message;
  loading.classList.remove("hidden");
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = "ontouchstart" in window || navigator.maxTouchPoints > 0;
const panelBelow = window.matchMedia("(max-width: 768px)");

// ── Three.js core ─────────────────────────────────────────
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
wrapper.appendChild(renderer.domElement);

// ── Background ────────────────────────────────────────────
// Green felt in the light theme, red and blue paint in the dark one
const tables = {
  light: ["#3f7a63", "#356a56", "#4f8f75"],
  dark: ["#b23a34", "#1f5f8f", "#16232b"],
};
const raw = (hex) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
const background = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    vertexShader: backgroundVertex,
    fragmentShader: backgroundFragment,
    uniforms: {
      uSize: { value: new THREE.Vector2() },
      uPixel: { value: 4 },
      uTime: { value: 0 },
      uColorA: { value: null },
      uColorB: { value: null },
      uColorC: { value: null },
    },
    depthTest: false,
    depthWrite: false,
  })
);
background.frustumCulled = false;
background.renderOrder = -1;
scene.add(background);

function applyTheme() {
  const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const [a, b, c] = tables[theme].map(raw);
  Object.assign(background.material.uniforms, { uColorA: { value: a }, uColorB: { value: b }, uColorC: { value: c } });
}
applyTheme();
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

// ── Deck ──────────────────────────────────────────────────
const deck = new Deck(window.__SHOWCASE_PROJECTS__ || [], scene, { mobile: isMobile, reducedMotion });

// The part of the view that the open panel leaves free, as fractions
function freeSpace() {
  if (!detail.classList.contains("visible")) return null;
  return panelBelow.matches ? { w: 1, h: detail.offsetTop / wrapper.clientHeight } : { w: detail.offsetLeft / wrapper.clientWidth, h: 1 };
}

function resize() {
  const w = wrapper.clientWidth;
  const h = wrapper.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.getDrawingBufferSize(background.material.uniforms.uSize.value);
  background.material.uniforms.uPixel.value = 4 * renderer.getPixelRatio();

  const viewH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  deck.panel = freeSpace();
  deck.setView(viewH * camera.aspect, viewH);
}
window.addEventListener("resize", resize);
resize();
deck.start();
loading.classList.add("hidden");

// ── Rays and sparks behind the open card ──────────────────
const glow = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.ShaderMaterial({
    vertexShader: glowVertex,
    fragmentShader: glowFragment,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 }, uColor: { value: new THREE.Color() } },
    transparent: true,
    depthWrite: false,
  })
);
scene.add(glow);

function updateGlow(time, dt) {
  const u = glow.material.uniforms;
  const card = deck.focused;
  u.uPower.value += ((card ? 1 : 0) - u.uPower.value) * (reducedMotion ? 1 : Math.min(1, dt * 7));
  u.uTime.value = reducedMotion ? 0 : time;
  glow.visible = u.uPower.value > 0.01;
  if (!card) return;
  u.uColor.value = raw(card.joker.glow);
  glow.position.set(card.pos.x, card.pos.y, card.pos.z - 0.45);
  glow.scale.setScalar(card.pos.s * 3.1);
}

// ── Pointer ───────────────────────────────────────────────
const mouse = new THREE.Vector2(9, 9); // outside the view until the pointer moves
const raycaster = new THREE.Raycaster();

wrapper.addEventListener("pointermove", (e) => {
  const rect = wrapper.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
});
wrapper.addEventListener("pointerleave", () => mouse.set(9, 9));

function updateHover() {
  if (isMobile) return;
  if (deck.state === DeckState.FOCUS && Math.abs(mouse.x) <= 1) deck.pointer = { x: mouse.x / 2, y: mouse.y / 2 };
  if (deck.state !== DeckState.SPREAD) return;
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(
    deck.cards.map((c) => c.front),
    false
  )[0];
  deck.setHovered(hit ? hit.object.userData.card : null);
  if (hit) deck.pointer = { x: hit.uv.x - 0.5, y: hit.uv.y - 0.5 };
  wrapper.style.cursor = hit ? "pointer" : "default";
}

// ── Swipe and gyroscope (touch) ───────────────────────────
const gyro = { x: 0, y: 0 };

if (isMobile) {
  const SWIPE_THRESHOLD = 30; // px
  let start = null;
  wrapper.addEventListener("touchstart", (e) => (start = e.touches[0]), { passive: true });
  wrapper.addEventListener(
    "touchmove",
    (e) => {
      if (start && deck.state === DeckState.CAROUSEL) deck.dragOffset = ((e.touches[0].clientX - start.clientX) / wrapper.clientWidth) * deck.view.w;
    },
    { passive: true }
  );
  wrapper.addEventListener("touchcancel", () => (deck.dragOffset = 0));
  wrapper.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (deck.state === DeckState.CAROUSEL) {
      // Let go from where the finger left the cards
      deck.cards.forEach((card) => (card.pos.x += deck.dragOffset));
      deck.carouselNav(Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) ? -Math.sign(dx) : 0);
    }
    deck.dragOffset = 0;
  });
}

if (isMobile && !reducedMotion) {
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const listen = () =>
    window.addEventListener("deviceorientation", (e) => {
      if (e.beta == null || e.gamma == null) return;
      gyro.x = clamp(e.gamma / 30);
      gyro.y = clamp((e.beta - 45) / 30);
    });
  // iOS asks for permission, and only after a gesture
  const startGyro = () => {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission()
        .then((p) => p === "granted" && listen())
        .catch(() => {});
    } else listen();
  };
  wrapper.addEventListener("click", startGyro, { once: true });
}

// ── Click / tap → open and close ──────────────────────────
// Taps arrive here as clicks too. Acting on touchend would hide the panel
// before the browser delivers the click to the link under the finger.
wrapper.addEventListener("click", (e) => {
  if (detail.contains(e.target)) return;
  if (deck.state === DeckState.FOCUS) closeDetail();
  else if (deck.current) openDetail(deck.current);
});
byId("showcase-detail-close").addEventListener("click", closeDetail);

function openDetail(card) {
  const { data, joker } = card;
  byId("showcase-detail-title").textContent = data.title || "";
  byId("showcase-detail-date").textContent = data.date || "";
  byId("showcase-detail-desc").textContent = data.description || "";
  const kind = byId("showcase-detail-kind");
  kind.textContent = joker.kind;
  kind.dataset.kind = joker.kind;

  const links = [
    ["GitHub", data.github, "blue"],
    ["Demo", data.demo, "green"],
    ["X", data.twitter, "grey"],
    ["LinkedIn", data.linkedin, "grey"],
    ["Details", data.url, "red"],
  ];
  byId("showcase-detail-links").replaceChildren(
    ...links
      .filter(([, href]) => href)
      .map(([label, href, colour]) => {
        const a = document.createElement("a");
        a.textContent = label;
        a.href = href;
        a.dataset.colour = colour;
        if (label !== "Details") Object.assign(a, { target: "_blank", rel: "noopener" });
        return a;
      })
  );

  detail.classList.add("visible");
  deck.panel = freeSpace();
  deck.transitionTo(DeckState.FOCUS, card.index);
  wrapper.style.cursor = "default";
}

function closeDetail() {
  detail.classList.remove("visible");
  deck.transitionTo(deck.homeState);
}

// ── Name under the current card ───────────────────────────
const corner = new THREE.Vector3();

function updateName() {
  const card = deck.current;
  nameTag.classList.toggle("visible", Boolean(card));
  if (!card) return;
  if (nameTag.textContent !== card.data.title) nameTag.textContent = card.data.title;
  corner.set(card.group.position.x, card.group.position.y - (CARD_H / 2) * card.pos.s, card.group.position.z).project(camera);
  const half = nameTag.offsetWidth / 2 + 8;
  const x = ((corner.x + 1) / 2) * wrapper.clientWidth;
  const y = ((1 - corner.y) / 2) * wrapper.clientHeight + (isMobile ? 14 : -10);
  const left = Math.max(half, Math.min(wrapper.clientWidth - half, x));
  const top = Math.min(wrapper.clientHeight - nameTag.offsetHeight - 6, y);
  nameTag.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px) translateX(-50%)`;
}

// ── Render loop ───────────────────────────────────────────
let prev = 0;

function animate(t) {
  const time = t / 1000;
  const dt = prev ? Math.min(time - prev, 0.1) : 0.016;
  prev = time;

  updateHover();
  deck.tilt.x += (gyro.x - deck.tilt.x) * Math.min(1, dt * 5);
  deck.tilt.y += (gyro.y - deck.tilt.y) * Math.min(1, dt * 5);
  background.material.uniforms.uTime.value = reducedMotion ? 12 : time + 12;
  deck.update(time, dt);
  updateGlow(time, dt);
  updateName();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
