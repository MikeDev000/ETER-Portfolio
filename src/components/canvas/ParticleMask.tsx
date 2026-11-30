"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import fragmentShader from "@/shaders/particle.frag";
import vertexShader from "@/shaders/particle.vert";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const COLOR_OBSIDIAN = new THREE.Color("#141413");
const COLOR_TERRACOTTA = new THREE.Color("#C84B31");
const COLOR_NEON_MAGENTA = new THREE.Color("#E62E8A");

const FACE_BASE_WIDTH_UNITS = 1.702;
const FACE_BASE_HEIGHT_UNITS = 2.312;
const REFERENCE_ROW_PITCH_PX = 4.0;

export type MaskSourceMode = "procedural" | "depthMap";

export interface ParticleMaskBuffers {
  count: number;
  rows: number;
  cols: number;
  positions: Float32Array;
  phases: Float32Array;
  accents: Float32Array;
  sizes: Float32Array;
  randomScatters: Float32Array;
}

const SPHERE_VERTEX_SHADER = /* glsl */ `
attribute float aPhase;
attribute float aLayer;
attribute float aSize;
attribute vec3 aRandomDir;
attribute vec3 aOrbitAxis;

uniform float uTime;
uniform float uPixelRatio;
uniform float uHover;
uniform float uIntroProgress;
uniform vec3 uLocalPointer;

varying float vDepth;
varying float vMagentaMix;
varying float vAlpha;
varying float vIsCoreGlow;

vec3 rotateAroundAxis(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  float introEase = smoothstep(0.0, 1.0, uIntroProgress);

  if (aLayer > 1.5) {
    vec4 mvGlow = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * mvGlow;
    float breathPulse = 0.92 + 0.14 * sin(uTime * 1.45);
    gl_PointSize = aSize * uPixelRatio * breathPulse * (1.0 + uHover * 0.22) * (5.9 / max(-mvGlow.z, 1.0));
    vDepth = 0.5;
    vMagentaMix = 0.38 + 0.22 * (0.5 + 0.5 * sin(uTime * 1.45));
    vAlpha = introEase * (0.28 + 0.1 * sin(uTime * 1.45) + uHover * 0.12);
    vIsCoreGlow = 1.0;
    return;
  }

  vIsCoreGlow = 0.0;

  float orbitSpeed = mix(0.38, 0.72, aLayer) * (1.0 + uHover * 0.85);
  float angle = uTime * orbitSpeed + aPhase;
  vec3 orbited = rotateAroundAxis(position, normalize(aOrbitAxis), angle);

  float sphereBreath = 1.0 + sin(uTime * 1.45 + aPhase * 0.35) * 0.065;
  vec3 pos = orbited * sphereBreath;

  vec3 wander = vec3(
    sin(uTime * 1.7 + aPhase * 1.3) * aRandomDir.x,
    cos(uTime * 1.5 + aPhase * 1.7) * aRandomDir.y,
    sin(uTime * 1.9 + aPhase * 2.1) * aRandomDir.z
  ) * 0.022;
  pos += wander;

  vec3 toPointer = pos - uLocalPointer;
  float ptrDist = length(toPointer);
  float localSwirl = (1.0 - smoothstep(0.0, 0.28, ptrDist)) * uHover;
  vec3 randomChaos = normalize(aRandomDir + cross(aOrbitAxis, pos)) * (
    sin(uTime * 5.2 + aPhase * 3.7) * 0.048 * uHover +
    localSwirl * 0.045
  );
  pos += randomChaos + normalize(pos + vec3(0.0001)) * (uHover * 0.024);

  vec3 finalPos = mix(pos + aRandomDir * 1.2, pos, introEase);

  vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float normalizedDepth = clamp((finalPos.z / 0.22) * 0.5 + 0.5, 0.0, 1.0);
  vDepth = normalizedDepth;

  float breathWave = 0.5 + 0.5 * sin(uTime * 1.45 + aPhase * 0.5);
  vMagentaMix = clamp(0.16 + breathWave * 0.34 + uHover * 0.14, 0.0, 0.64);

  float depthScale = mix(0.65, 1.32, normalizedDepth);
  float perspectiveSize = aSize * depthScale * uPixelRatio * (5.9 / max(-mvPosition.z, 1.0));
  gl_PointSize = clamp(perspectiveSize * (1.0 + uHover * 0.18), 1.2 * uPixelRatio, 6.4 * uPixelRatio);

  vAlpha = introEase * mix(0.32, 0.94, normalizedDepth);
}
`;

const SPHERE_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uColorObsidian;
uniform vec3 uColorTerracotta;
uniform vec3 uColorMagenta;

varying float vDepth;
varying float vMagentaMix;
varying float vAlpha;
varying float vIsCoreGlow;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float dist = length(centered);

  if (dist > 0.5) {
    discard;
  }

  if (vIsCoreGlow > 0.5) {
    float radialGlow = pow(1.0 - dist * 2.0, 2.2);
    vec3 glowColor = mix(uColorTerracotta, uColorMagenta, vMagentaMix);
    gl_FragColor = vec4(glowColor, radialGlow * vAlpha);
    return;
  }

  float core = smoothstep(0.5, 0.08, dist);
  float hotCenter = smoothstep(0.24, 0.0, dist);

  vec3 depthBase = mix(uColorObsidian, uColorTerracotta, smoothstep(0.1, 0.72, vDepth));
  vec3 particleColor = mix(depthBase, uColorMagenta, vMagentaMix);
  particleColor = mix(particleColor, vec3(1.0, 0.88, 0.95), hotCenter * vMagentaMix * 0.38);

  gl_FragColor = vec4(particleColor, core * vAlpha);
}
`;

function gaussian(dx: number, dy: number, sx: number, sy: number): number {
  return Math.exp(-(dx * dx) / (2 * sx * sx) - (dy * dy) / (2 * sy * sy));
}

function faceDepth(nx: number, ny: number): number | null {
  const r2 = nx * nx * 1.15 + ny * ny * 0.88;
  if (r2 >= 1.0) return null;
  let z = Math.sqrt(Math.max(0, 1.0 - r2)) * 0.72;

  z += gaussian(nx, ny - 0.28, 0.34, 0.08) * 0.14;

  const eyeL = gaussian(nx + 0.25, ny - 0.14, 0.12, 0.075);
  const eyeR = gaussian(nx - 0.25, ny - 0.14, 0.12, 0.075);
  z -= (eyeL + eyeR) * 0.24;

  const lidL = gaussian(nx + 0.25, ny - 0.14, 0.06, 0.032);
  const lidR = gaussian(nx - 0.25, ny - 0.14, 0.06, 0.032);
  z += (lidL + lidR) * 0.08;

  const noseBridge = gaussian(nx, ny - 0.02, 0.068, 0.22) * 0.26;
  const noseTip = gaussian(nx, ny + 0.17, 0.085, 0.075) * 0.22;
  const nostrilL = gaussian(nx + 0.085, ny + 0.21, 0.045, 0.035) * 0.07;
  const nostrilR = gaussian(nx - 0.085, ny + 0.21, 0.045, 0.035) * 0.07;
  z += noseBridge + noseTip + nostrilL + nostrilR;

  const cheekL = gaussian(nx + 0.36, ny + 0.1, 0.16, 0.13);
  const cheekR = gaussian(nx - 0.36, ny + 0.1, 0.16, 0.13);
  z += (cheekL + cheekR) * 0.13;

  const upperLip = gaussian(nx, ny + 0.39, 0.16, 0.038) * 0.11;
  const mouthCrease = gaussian(nx, ny + 0.44, 0.15, 0.016) * 0.13;
  const lowerLip = gaussian(nx, ny + 0.49, 0.13, 0.042) * 0.11;
  z += upperLip - mouthCrease + lowerLip;

  z -= gaussian(nx, ny + 0.56, 0.12, 0.04) * 0.06;
  z += gaussian(nx, ny + 0.68, 0.15, 0.11) * 0.12;

  return z;
}

function insideFaceSilhouette(nx: number, ny: number): boolean {
  let halfWidth = 0.72;
  if (ny > 0.35) {
    const tTop = (ny - 0.35) / 0.6;
    if (tTop > 1.0) return false;
    halfWidth = 0.72 * Math.sqrt(Math.max(0, 1.0 - tTop * tTop));
  } else if (ny < -0.1) {
    const tJaw = (-0.1 - ny) / 0.8;
    if (tJaw > 1.0) return false;
    halfWidth = 0.72 * (1.0 - 0.58 * Math.pow(tJaw, 1.35));
  } else {
    halfWidth = 0.73 - Math.abs(ny - 0.12) * 0.05;
  }
  return Math.abs(nx) <= halfWidth && ny <= 0.95 && ny >= -0.9;
}

function createScanlineFaceBuffers(isMobile = false): ParticleMaskBuffers {
  // Adaptive LOD: 128x152 (~8,600 pts) on Desktop, 88x104 (~4,100 pts) on Mobile (<768px)
  const rows = isMobile ? 88 : 128;
  const cols = isMobile ? 104 : 152;
  const sizeBoost = isMobile ? 1.08 : 1.0;

  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const pts: Array<{
    x: number;
    y: number;
    z: number;
    phase: number;
    isAccent: number;
    size: number;
    sx: number;
    sy: number;
    sz: number;
  }> = [];

  for (let r = 0; r < rows; r++) {
    const ny = 0.94 - (r / (rows - 1)) * 1.84;
    for (let c = 0; c < cols; c++) {
      const nx = -0.76 + (c / (cols - 1)) * 1.52;
      if (!insideFaceSilhouette(nx, ny)) continue;

      const z = faceDepth(nx, ny);
      if (z === null) continue;

      const eps = 0.025;
      const zx = faceDepth(nx + eps, ny);
      const zy = faceDepth(nx, ny + eps);
      const dzdx = zx !== null ? (zx - z) / eps : 0;
      const dzdy = zy !== null ? (zy - z) / eps : 0;

      const len = Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1.0);
      const normX = -dzdx / len;
      const normY = -dzdy / len;
      const normZ = 1.0 / len;

      // Anatomical cavity occlusion (eyes, nasal sides, philtrum/mouth fissure, sub-chin)
      const eyeSocketL = gaussian(nx + 0.25, ny - 0.14, 0.11, 0.062);
      const eyeSocketR = gaussian(nx - 0.25, ny - 0.14, 0.11, 0.062);
      const noseFlankL = gaussian(nx + 0.095, ny + 0.04, 0.045, 0.18);
      const noseFlankR = gaussian(nx - 0.095, ny + 0.04, 0.045, 0.18);
      const nostrils =
        gaussian(nx + 0.075, ny + 0.22, 0.042, 0.028) +
        gaussian(nx - 0.075, ny + 0.22, 0.042, 0.028);
      const mouthLine = gaussian(nx, ny + 0.44, 0.15, 0.022);
      const underLip = gaussian(nx, ny + 0.55, 0.11, 0.038);
      const browArch =
        gaussian(nx + 0.24, ny - 0.24, 0.14, 0.032) +
        gaussian(nx - 0.24, ny - 0.24, 0.14, 0.032);

      const cavityDarkness =
        (eyeSocketL + eyeSocketR) * 0.52 +
        (noseFlankL + noseFlankR) * 0.38 +
        nostrils * 0.48 +
        mouthLine * 0.58 +
        underLip * 0.34 +
        browArch * 0.32;

      const rawShade = normX * 0.58 + normY * 0.28 + normZ * 0.78 - cavityDarkness;
      const shade = Math.max(0, Math.min(1, rawShade));
      const shadowWeight = 1.0 - shade;

      const edgeFade = 1.0 - Math.pow(Math.abs(nx) / 0.74, 3.0);
      const keepProb = 0.28 + shadowWeight * 0.72;
      if (nextRand() > keepProb * edgeFade + 0.14) continue;

      const isTerracotta =
        (nx > 0.08 && shade > 0.68 && nextRand() < 0.72) ||
        nextRand() < 0.075;
      const jitterZ = isTerracotta ? (nextRand() - 0.3) * 0.035 : 0;

      const theta = nextRand() * Math.PI * 2;
      const phi = Math.acos(2 * nextRand() - 1);
      const radius = 0.6 + nextRand() * 1.4;

      // Halftone dot sizing: larger in anatomical shadows/cavities, finer on illuminated highlights
      const halftoneSize = isTerracotta
        ? 1.95 + shadowWeight * 0.45
        : 1.05 + Math.pow(shadowWeight, 1.15) * 1.45;

      pts.push({
        x: nx * 1.12,
        y: ny * 1.25,
        z: z * 1.15 + jitterZ,
        phase: r * 0.12 + c * 0.05,
        isAccent: isTerracotta ? 1.0 : 0.0,
        size: halftoneSize * sizeBoost,
        sx: Math.sin(phi) * Math.cos(theta) * radius,
        sy: Math.sin(phi) * Math.sin(theta) * radius,
        sz: Math.cos(phi) * radius,
      });
    }
  }

  const count = pts.length;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const accents = new Float32Array(count);
  const sizes = new Float32Array(count);
  const randomScatters = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const p = pts[i];
    const idx = i * 3;
    positions[idx] = p.x;
    positions[idx + 1] = p.y;
    positions[idx + 2] = p.z;

    phases[i] = p.phase;
    accents[i] = p.isAccent;
    sizes[i] = p.size;

    randomScatters[idx] = p.sx;
    randomScatters[idx + 1] = p.sy;
    randomScatters[idx + 2] = p.sz;
  }

  return {
    count,
    rows,
    cols,
    positions,
    phases,
    accents,
    sizes,
    randomScatters,
  };
}

/**
 * Prepared depth-map sampler for future 3D face scan assets
 * (`/textures/face-depth.webp` & `/textures/face-albedo.webp`).
 */
export function sampleDepthImageDataToBuffers(
  depthData: ImageData,
  isMobile = false
): ParticleMaskBuffers {
  const { width, height, data } = depthData;
  const fallback = createScanlineFaceBuffers(isMobile);

  if (width === 0 || height === 0) {
    return fallback;
  }

  let cursor = 0;
  const targetCount = fallback.count;
  const gridDiv = isMobile ? 96 : 136;
  const stepX = Math.max(1, Math.floor(width / gridDiv));
  const stepY = Math.max(1, Math.floor(height / gridDiv));

  for (let y = 0; y < height && cursor < targetCount; y += stepY) {
    for (let x = 0; x < width && cursor < targetCount; x += stepX) {
      const pixelIndex = (y * width + x) * 4;
      const depthVal = data[pixelIndex] / 255;
      const alphaVal = data[pixelIndex + 3] / 255;
      if (alphaVal < 0.15 || depthVal < 0.06) continue;

      const nx = (x / width - 0.5) * 2.0;
      const ny = -(y / height - 0.5) * 2.0;
      const idx3 = cursor * 3;

      fallback.positions[idx3] = nx * 1.12;
      fallback.positions[idx3 + 1] = ny * 1.25;
      fallback.positions[idx3 + 2] = (depthVal - 0.35) * 1.15;
      cursor++;
    }
  }

  return fallback;
}

function createEntrySphereGeometry(isMobile: boolean): THREE.BufferGeometry {
  const particleCount = isMobile ? 420 : 720;
  const totalCount = particleCount + 1;

  const positions = new Float32Array(totalCount * 3);
  const phases = new Float32Array(totalCount);
  const layers = new Float32Array(totalCount);
  const sizes = new Float32Array(totalCount);
  const randomDirs = new Float32Array(totalCount * 3);
  const orbitAxes = new Float32Array(totalCount * 3);

  let seed = 9071;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < particleCount; i++) {
    const idx3 = i * 3;
    const t = i / (particleCount - 1);
    const yUnit = 1 - t * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yUnit * yUnit));
    const theta = goldenAngle * i;

    const layerRoll = nextRand();
    let shellRadius = 0.135;
    let layerFlag = 0.5;
    if (layerRoll < 0.28) {
      shellRadius = 0.055 + nextRand() * 0.08;
      layerFlag = 0.0;
    } else if (layerRoll > 0.84) {
      shellRadius = 0.155 + nextRand() * 0.038;
      layerFlag = 1.0;
    } else {
      shellRadius = 0.135 + (nextRand() - 0.5) * 0.024;
      layerFlag = 0.5;
    }

    positions[idx3] = Math.cos(theta) * radiusAtY * shellRadius;
    positions[idx3 + 1] = yUnit * shellRadius;
    positions[idx3 + 2] = Math.sin(theta) * radiusAtY * shellRadius;

    phases[i] = nextRand() * Math.PI * 2;
    layers[i] = layerFlag;
    sizes[i] = (1.7 + nextRand() * 1.9) * (isMobile ? 1.12 : 1.0);

    const rTheta = nextRand() * Math.PI * 2;
    const rPhi = Math.acos(2 * nextRand() - 1);
    randomDirs[idx3] = Math.sin(rPhi) * Math.cos(rTheta);
    randomDirs[idx3 + 1] = Math.sin(rPhi) * Math.sin(rTheta);
    randomDirs[idx3 + 2] = Math.cos(rPhi);

    const aTheta = nextRand() * Math.PI * 2;
    const aPhi = Math.acos(2 * nextRand() - 1);
    orbitAxes[idx3] = Math.sin(aPhi) * Math.cos(aTheta);
    orbitAxes[idx3 + 1] = Math.sin(aPhi) * Math.sin(aTheta);
    orbitAxes[idx3 + 2] = Math.cos(aPhi);
  }

  const glowIdx = particleCount;
  const glowIdx3 = glowIdx * 3;
  positions[glowIdx3] = 0;
  positions[glowIdx3 + 1] = 0;
  positions[glowIdx3 + 2] = 0;
  phases[glowIdx] = 0;
  layers[glowIdx] = 2.0;
  sizes[glowIdx] = 68.0;
  randomDirs[glowIdx3] = 0;
  randomDirs[glowIdx3 + 1] = 0;
  randomDirs[glowIdx3 + 2] = 1;
  orbitAxes[glowIdx3] = 0;
  orbitAxes[glowIdx3 + 1] = 1;
  orbitAxes[glowIdx3 + 2] = 0;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aLayer", new THREE.BufferAttribute(layers, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aRandomDir", new THREE.BufferAttribute(randomDirs, 3));
  geo.setAttribute("aOrbitAxis", new THREE.BufferAttribute(orbitAxes, 3));
  return geo;
}

function EntryParticleSphere3D({ isMobile }: { isMobile: boolean }) {
  const sphereGroupRef = useRef<THREE.Group>(null);
  const sphereMatRef = useRef<THREE.ShaderMaterial>(null);
  const hoverStateRef = useRef<{ value: number }>({ value: 0 });
  const introStateRef = useRef<{ value: number }>({ value: 0 });
  const localPointerTargetRef = useRef<THREE.Vector3>(
    new THREE.Vector3(0, 0, 1)
  );
  const localPointerCurrentRef = useRef<THREE.Vector3>(
    new THREE.Vector3(0, 0, 1)
  );

  const sphereGeometry = useMemo(
    () => createEntrySphereGeometry(isMobile),
    [isMobile]
  );

  const sphereUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: {
        value:
          typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1,
      },
      uHover: { value: 0 },
      uIntroProgress: { value: 0 },
      uLocalPointer: { value: new THREE.Vector3(0, 0, 1) },
      uColorObsidian: { value: COLOR_OBSIDIAN },
      uColorTerracotta: { value: COLOR_TERRACOTTA },
      uColorMagenta: { value: COLOR_NEON_MAGENTA },
    }),
    []
  );

  useEffect(() => {
    const material = sphereMatRef.current;
    return () => {
      sphereGeometry.dispose();
      material?.dispose();
    };
  }, [sphereGeometry]);

  const handleSpherePointerMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    if (!sphereGroupRef.current) return;
    localPointerTargetRef.current.copy(event.point);
    sphereGroupRef.current.worldToLocal(localPointerTargetRef.current);
    usePortfolioStore.getState().setSphereHovered(true);
  };

  const handleSpherePointerOut = () => {
    usePortfolioStore.getState().setSphereHovered(false);
  };

  const handleSphereClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    usePortfolioStore.getState().setPhase("gallery");
  };

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const { phase, sphereHovered, pointerNormalized } =
      usePortfolioStore.getState();
    const isIntro = phase === "intro";

    easing.damp(
      introStateRef.current,
      "value",
      isIntro ? 1.0 : 0.0,
      isIntro ? 0.48 : 0.22,
      safeDelta
    );

    if (sphereGroupRef.current) {
      sphereGroupRef.current.visible = introStateRef.current.value > 0.01;
      if (!sphereGroupRef.current.visible) return;
    }

    easing.damp(
      hoverStateRef.current,
      "value",
      isIntro && sphereHovered ? 1.0 : 0.0,
      0.16,
      safeDelta
    );
    easing.damp3(
      localPointerCurrentRef.current,
      localPointerTargetRef.current,
      0.12,
      safeDelta
    );

    if (sphereMatRef.current) {
      sphereMatRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      sphereMatRef.current.uniforms.uPixelRatio.value = state.viewport.dpr;
      sphereMatRef.current.uniforms.uHover.value = hoverStateRef.current.value;
      sphereMatRef.current.uniforms.uIntroProgress.value =
        introStateRef.current.value;
      sphereMatRef.current.uniforms.uLocalPointer.value.copy(
        localPointerCurrentRef.current
      );
    }

    if (sphereGroupRef.current) {
      sphereGroupRef.current.rotation.y =
        state.clock.elapsedTime * 0.24 + pointerNormalized.x * 0.35;
      sphereGroupRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.4) * 0.12 -
        pointerNormalized.y * 0.25;
    }
  });

  return (
    <group ref={sphereGroupRef} position={[0, -1.02, 0.45]}>
      <points geometry={sphereGeometry}>
        <shaderMaterial
          ref={sphereMatRef}
          vertexShader={SPHERE_VERTEX_SHADER}
          fragmentShader={SPHERE_FRAGMENT_SHADER}
          uniforms={sphereUniforms}
          transparent
          depthWrite={false}
        />
      </points>

      <mesh
        onPointerMove={handleSpherePointerMove}
        onPointerOver={handleSpherePointerMove}
        onPointerOut={handleSpherePointerOut}
        onClick={handleSphereClick}
      >
        <sphereGeometry args={[0.32, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function ParticleMask() {
  // Only re-renders when crossing the 768px mobile/desktop breakpoint
  const isMobile = useThree((state) => state.size.width < 768);

  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pointerTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4));
  const pointerCurrentRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4));
  const pointerActiveTargetRef = useRef<number>(0);
  const pointerActiveStateRef = useRef<{ value: number }>({ value: 0 });
  const introStateRef = useRef<{ value: number }>({ value: 0 });

  const buffers = useMemo(
    () => createScanlineFaceBuffers(isMobile),
    [isMobile]
  );

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(buffers.positions, 3)
    );
    geo.setAttribute("aPhase", new THREE.BufferAttribute(buffers.phases, 1));
    geo.setAttribute("aAccent", new THREE.BufferAttribute(buffers.accents, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(buffers.sizes, 1));
    geo.setAttribute(
      "aRandomScatter",
      new THREE.BufferAttribute(buffers.randomScatters, 3)
    );
    return geo;
  }, [buffers]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: {
        value:
          typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1,
      },
      uPointScale: {
        value:
          typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1,
      },
      uPointer: { value: new THREE.Vector3(0, 0, 4) },
      uPointerActive: { value: 0 },
      uIntroProgress: { value: 0 },
      uColorObsidian: { value: COLOR_OBSIDIAN },
      uColorTerracotta: { value: COLOR_TERRACOTTA },
    }),
    []
  );

  useEffect(() => {
    const material = materialRef.current;
    return () => {
      geometry.dispose();
      material?.dispose();
    };
  }, [geometry]);

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!groupRef.current) return;
    pointerTargetRef.current.copy(event.point);
    groupRef.current.worldToLocal(pointerTargetRef.current);
    pointerActiveTargetRef.current = 1.0;
    usePortfolioStore
      .getState()
      .setPointerWorld(
        pointerTargetRef.current.x,
        pointerTargetRef.current.y,
        pointerTargetRef.current.z,
        true
      );
  };

  const handlePointerOut = () => {
    pointerActiveTargetRef.current = 0.0;
    usePortfolioStore.getState().setPointerWorld(0, 0, 10, false);
  };

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const storeState = usePortfolioStore.getState();
    const isIntro = storeState.phase === "intro";

    // Responsive mask scale: 1.0 on Desktop, proportionally fitted to 76% width on narrow mobile viewports
    const widthFit = (state.viewport.width * 0.76) / FACE_BASE_WIDTH_UNITS;
    const heightFit = (state.viewport.height * 0.65) / FACE_BASE_HEIGHT_UNITS;
    const maskScale = Math.max(0.54, Math.min(1.0, widthFit, heightFit));

    // Compute exact rendered scanline pitch in CSS pixels to keep halftone density invariant
    const renderedFaceHeightPx =
      state.size.height *
      ((FACE_BASE_HEIGHT_UNITS * maskScale) /
        Math.max(state.viewport.height, 0.1));
    const rowPitchCssPx = renderedFaceHeightPx / buffers.rows;
    const pitchRatio = Math.max(
      0.72,
      Math.min(1.45, rowPitchCssPx / REFERENCE_ROW_PITCH_PX)
    );
    const pointScale = state.viewport.dpr * pitchRatio;

    easing.damp(
      introStateRef.current,
      "value",
      isIntro ? 1.0 : 0.0,
      isIntro ? 0.48 : 0.24,
      safeDelta
    );

    if (groupRef.current) {
      groupRef.current.visible = introStateRef.current.value > 0.01;
      if (!groupRef.current.visible) return;
    }

    easing.damp3(
      pointerCurrentRef.current,
      pointerTargetRef.current,
      0.09,
      safeDelta
    );
    easing.damp(
      pointerActiveStateRef.current,
      "value",
      pointerActiveTargetRef.current,
      0.14,
      safeDelta
    );

    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uPixelRatio.value = state.viewport.dpr;
      materialRef.current.uniforms.uPointScale.value = pointScale;
      materialRef.current.uniforms.uIntroProgress.value =
        introStateRef.current.value;
      materialRef.current.uniforms.uPointer.value.copy(
        pointerCurrentRef.current
      );
      materialRef.current.uniforms.uPointerActive.value =
        pointerActiveStateRef.current.value;
    }

    if (groupRef.current) {
      groupRef.current.scale.setScalar(maskScale);

      // On mobile without active touch, add a subtle autonomous breathing sway so the sculpture feels alive
      const idleTouchSwayY =
        isMobile && pointerActiveTargetRef.current === 0
          ? Math.sin(state.clock.elapsedTime * 0.55) * 0.08
          : 0;
      const idleTouchSwayX =
        isMobile && pointerActiveTargetRef.current === 0
          ? Math.cos(state.clock.elapsedTime * 0.42) * 0.035
          : 0;

      const targetRotY = storeState.pointerNormalized.x * 0.32 + idleTouchSwayY;
      const targetRotX =
        -storeState.pointerNormalized.y * 0.18 + idleTouchSwayX;

      easing.dampE(
        groupRef.current.rotation,
        [targetRotX, targetRotY, 0],
        0.2,
        safeDelta
      );
    }
  });

  return (
    <group>
      <group ref={groupRef} position={[0, 0.42, 0]}>
        <points geometry={geometry}>
          <shaderMaterial
            ref={materialRef}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            uniforms={uniforms}
            transparent
            depthWrite={false}
          />
        </points>

        <mesh
          position={[0, 0, 0.38]}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          onPointerUp={handlePointerOut}
          onPointerOut={handlePointerOut}
        >
          <planeGeometry args={[3.2, 3.4]} />
          <meshBasicMaterial
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      <EntryParticleSphere3D isMobile={isMobile} />
    </group>
  );
}
