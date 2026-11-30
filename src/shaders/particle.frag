precision highp float;

uniform vec3 uColorObsidian;
uniform vec3 uColorTerracotta;

varying float vAccent;
varying float vDisplacement;
varying float vShade;
varying float vAlpha;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);

  if (dist > 0.5) {
    discard;
  }

  float circleMask = smoothstep(0.5, 0.14, dist);

  float terracottaMix = clamp(max(vAccent, vDisplacement * 1.15), 0.0, 1.0);
  vec3 sculpturalObsidian = uColorObsidian * mix(0.85, 1.18, vShade);
  vec3 finalColor = mix(sculpturalObsidian, uColorTerracotta, terracottaMix);

  gl_FragColor = vec4(finalColor, circleMask * vAlpha);
}
