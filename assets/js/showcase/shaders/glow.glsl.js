export const glowVertex = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Turning rays and rising sparks, on a coarse pixel grid
export const glowFragment = /* glsl */ `
uniform float uTime;
uniform float uPower;
uniform vec3 uColor;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.5);
}

void main() {
  vec2 p = (floor(vUv * 150.0) + 0.5) / 150.0 - 0.5;
  float r = length(p);
  float a = atan(p.y, p.x);

  float beam = step(0.5, fract(a / 6.28318 * 14.0 + uTime * 0.06));
  float thin = step(0.72, fract(a / 6.28318 * 9.0 - uTime * 0.04));
  float fade = smoothstep(0.5, 0.12, r);
  float alpha = (beam * 0.34 + thin * 0.22) * fade;

  // One spark per column, each with its own speed and phase
  vec2 q = vec2((p.x + 0.5) * 44.0, p.y + 0.5);
  float id = floor(q.x);
  float h = hash(vec2(id, 3.0));
  float y = fract(q.y - uTime * (0.08 + 0.12 * h) - h * 7.0);
  float size = 0.004 + 0.007 * hash(vec2(id, 9.0));
  float spark = step(abs(y - 0.5), size) * step(abs(fract(q.x) - 0.5), size * 44.0);
  spark *= step(0.25, h) * smoothstep(0.5, 0.36, r);

  vec3 color = mix(uColor, vec3(1.0), spark * 0.6);
  gl_FragColor = vec4(color, max(alpha, spark) * uPower);
}
`;
