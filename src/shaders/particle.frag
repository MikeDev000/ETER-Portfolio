precision highp float;

uniform vec3 uColorObsidian;
uniform vec3 uColorTerracotta;

varying float vAccent;
varying float vDisplacement;
varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);

  if (dist > 0.5) {
    discard;
  }

  float circleMask = smoothstep(0.5, 0.15, dist);

  float terracottaMix = clamp(max(vAccent, vDisplacement * 0.75), 0.0, 1.0);
  vec3 finalColor = mix(uColorObsidian, uColorTerracotta, terracottaMix);

  gl_FragColor = vec4(finalColor, circleMask * vAlpha);
}
