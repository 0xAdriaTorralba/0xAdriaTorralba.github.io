export const cardVertex = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Colours are written as they are in the pixel art, with no colour conversion.
export const cardFragment = /* glsl */ `
uniform sampler2D uTexture;
uniform sampler2D uJoker;
uniform bool uHasJoker;
uniform vec2 uGrid;
uniform float uTime;
uniform float uDim;
uniform float uShadow;
uniform int uEdition;
uniform vec2 uTilt;

varying vec2 vUv;

// Keeps the pixels square and sharp at any size, without jagged edges
vec4 pixelArt(sampler2D tex, vec2 uv) {
  vec2 p = uv * uGrid;
  vec2 seam = floor(p + 0.5);
  p = seam + clamp((p - seam) / max(fwidth(p), vec2(1e-5)), -0.5, 0.5);
  return texture2D(tex, p / uGrid);
}

vec3 rainbow(float h) {
  return 0.5 + 0.5 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67)));
}

void main() {
  vec4 art = pixelArt(uTexture, vUv);
  if (art.a < 0.5) discard;
  if (uShadow > 0.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, uShadow);
    return;
  }

  vec3 color = art.rgb;
  float lum = dot(color, vec3(0.299, 0.587, 0.114));
  vec2 cell = (floor(vUv * uGrid) + 0.5) / uGrid;
  float drift = uTime * 0.12 + uTilt.x * 1.6 + uTilt.y * 1.1;

  if (uEdition == 1) {
    // Foil: cold silver waves
    float wave = sin(cell.x * 9.0 + cell.y * 5.0 + sin(cell.y * 8.0 + drift * 3.0) * 1.6 + drift * 9.0);
    color = mix(color, vec3(0.55, 0.78, 1.0), 0.16);
    color += vec3(0.75, 0.9, 1.0) * smoothstep(0.55, 1.0, wave) * 0.24;
  } else if (uEdition == 2) {
    // Holographic: rainbow bands over a fine grid
    vec2 g = abs(fract(vUv * uGrid / 8.0) - 0.5);
    float grid = smoothstep(0.42, 0.5, max(g.x, g.y));
    vec3 tint = rainbow(cell.x * 0.7 + cell.y * 0.9 + drift);
    color = mix(color, color * 0.55 + tint * 0.6, 0.38 + grid * 0.22);
  } else if (uEdition == 3) {
    // Polychrome: the hue flows over the whole card
    float flow = cell.x * 0.8 - cell.y * 0.6 + 0.18 * sin(cell.y * 9.0 + drift * 6.0) + drift;
    color = mix(color, rainbow(flow) * (0.35 + lum * 0.85), 0.36);
    color += 0.08;
  }

  if (uHasJoker) {
    // The joker floats over the stage: it slides with the tilt and drops a shadow
    vec2 slide = vec2(-uTilt.x, uTilt.y) * 0.13;
    slide.y += floor(sin(uTime * 1.7) * 1.5 + 0.5) / uGrid.y;
    vec2 uv = (vUv - 0.5) * 0.985 + 0.5 + slide;
    float shade = pixelArt(uJoker, uv - slide * 0.6 + vec2(-0.035, 0.03)).a;
    color = mix(color, color * 0.45, shade * 0.8);
    vec4 joker = pixelArt(uJoker, uv);
    vec3 ink = joker.rgb;
    float gleam = smoothstep(0.1, 0.0, abs(fract(cell.x * 0.5 + cell.y * 0.35 + uTilt.x * 0.9 + uTime * 0.09) - 0.5));
    ink += gleam * 0.16;
    if (uEdition == 3) ink = mix(ink, ink * 0.6 + rainbow(cell.y * 0.8 + drift) * 0.45, 0.22);
    color = mix(color, ink, joker.a);
  }

  color = mix(color, color * 0.38, uDim);
  gl_FragColor = vec4(color, 1.0);
}
`;
