export const backgroundVertex = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

// Slow swirl of thick paint, drawn in large square pixels
export const backgroundFragment = /* glsl */ `
uniform vec2 uSize;
uniform float uPixel;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

void main() {
  vec2 frag = (floor(gl_FragCoord.xy / uPixel) + 0.5) * uPixel;
  vec2 p = (frag - 0.5 * uSize) / length(uSize) * 2.0;

  float r = length(p);
  float a = atan(p.y, p.x) + 2.6 * (1.0 - r) + uTime * 0.05;
  vec2 q = vec2(cos(a), sin(a)) * r * 5.5;

  float t = uTime * 0.22;
  for (int i = 0; i < 4; i++) {
    float k = float(i) + 1.0;
    q += vec2(sin(q.y * 0.9 + t + k * 1.7), cos(q.x * 0.8 - t * 0.8 + k * 2.3)) * 0.85;
  }

  float v = 0.5 + 0.5 * sin(q.x * 0.9 + 0.6 * sin(q.y * 1.3));
  float w = 0.5 + 0.5 * sin(q.y * 1.1 - q.x * 0.4);
  vec3 color = mix(uColorA, uColorB, smoothstep(0.42, 0.58, v));
  color = mix(color, uColorC, smoothstep(0.66, 0.78, w * (0.55 + 0.45 * v)));
  color *= 1.0 - 0.35 * r * r;
  color *= 0.965 + 0.035 * step(1.0, mod(gl_FragCoord.y / uPixel * 2.0, 2.0));
  gl_FragColor = vec4(color, 1.0);
}
`;
