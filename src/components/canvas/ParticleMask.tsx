"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import fragmentShader from "@/shaders/particle.frag";
import vertexShader from "@/shaders/particle.vert";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const TARGET_PARTICLE_COUNT = 18600;
const COLOR_OBSIDIAN = new THREE.Color("#141413");
const COLOR_TERRACOTTA = new THREE.Color("#C84B31");

export type MaskSourceMode = "procedural" | "depthMap";

export interface ParticleMaskBuffers {
  count: number;
  positions: Float32Array;
  normals: Float32Array;
  phases: Float32Array;
  accents: Float32Array;
  sizes: Float32Array;
  shades: Float32Array;
  randomScatters: Float32Array;
}

function gaussian(dx: number, dy: number, sx: number, sy: number): number {
  return Math.exp(-(dx * dx) / (2 * sx * sx) - (dy * dy) / (2 * sy * sy));
}

function evaluateAnatomicalFaceDepth(nx: number, ny: number): number | null {
  const r2 = nx * nx * 1.14 + ny * ny * 0.86;
  if (r2 >= 1.0) return null;

  let z = Math.sqrt(Math.max(0, 1.0 - r2)) * 0.74;

  // Supraorbital brow arch
  z += gaussian(nx, ny - 0.28, 0.34, 0.08) * 0.145;

  // Recessed orbital sockets
  const eyeL = gaussian(nx + 0.25, ny - 0.14, 0.12, 0.075);
  const eyeR = gaussian(nx - 0.25, ny - 0.14, 0.12, 0.075);
  z -= (eyeL + eyeR) * 0.245;

  // Eyelid convexity inside orbital cavity
  const lidL = gaussian(nx + 0.25, ny - 0.14, 0.06, 0.032);
  const lidR = gaussian(nx - 0.25, ny - 0.14, 0.06, 0.032);
  z += (lidL + lidR) * 0.085;

  // Classical Greek nasal bridge, tip & alar wings
  const noseBridge = gaussian(nx, ny - 0.02, 0.068, 0.22) * 0.265;
  const noseTip = gaussian(nx, ny + 0.17, 0.085, 0.075) * 0.225;
  const nostrilL = gaussian(nx + 0.085, ny + 0.21, 0.045, 0.035) * 0.072;
  const nostrilR = gaussian(nx - 0.085, ny + 0.21, 0.045, 0.035) * 0.072;
  z += noseBridge + noseTip + nostrilL + nostrilR;

  // Zygomatic cheekbones
  const cheekL = gaussian(nx + 0.36, ny + 0.1, 0.16, 0.13);
  const cheekR = gaussian(nx - 0.36, ny + 0.1, 0.16, 0.13);
  z += (cheekL + cheekR) * 0.135;

  // Philtrum, upper lip, oral fissure, lower lip
  const upperLip = gaussian(nx, ny + 0.39, 0.16, 0.038) * 0.115;
  const mouthCrease = gaussian(nx, ny + 0.44, 0.15, 0.016) * 0.135;
  const lowerLip = gaussian(nx, ny + 0.49, 0.13, 0.042) * 0.115;
  z += upperLip - mouthCrease + lowerLip;

  // Mentolabial sulcus & chin prominence
  z -= gaussian(nx, ny + 0.56, 0.12, 0.04) * 0.065;
  z += gaussian(nx, ny + 0.68, 0.15, 0.11) * 0.125;

  return z;
}

function isInsideBustSilhouette(nx: number, ny: number): boolean {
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

function createProceduralBustBuffers(targetCount: number): ParticleMaskBuffers {
  const positions = new Float32Array(targetCount * 3);
  const normals = new Float32Array(targetCount * 3);
  const phases = new Float32Array(targetCount);
  const accents = new Float32Array(targetCount);
  const sizes = new Float32Array(targetCount);
  const shades = new Float32Array(targetCount);
  const randomScatters = new Float32Array(targetCount * 3);

  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const rows = 204;
  const cols = 224;
  const candidates: Array<{
    x: number;
    y: number;
    z: number;
    nx: number;
    ny: number;
    nz: number;
    phase: number;
    accent: number;
    size: number;
    shade: number;
    sx: number;
    sy: number;
    sz: number;
  }> = [];

  for (let r = 0; r < rows; r++) {
    const baseNy = 0.94 - (r / (rows - 1)) * 1.84;
    for (let c = 0; c < cols; c++) {
      const baseNx = -0.76 + (c / (cols - 1)) * 1.52;
      const nx = baseNx + (nextRand() - 0.5) * 0.0022;
      const ny = baseNy + (nextRand() - 0.5) * 0.0022;

      if (!isInsideBustSilhouette(nx, ny)) continue;

      const z = evaluateAnatomicalFaceDepth(nx, ny);
      if (z === null) continue;

      const eps = 0.024;
      const zx = evaluateAnatomicalFaceDepth(nx + eps, ny);
      const zy = evaluateAnatomicalFaceDepth(nx, ny + eps);
      const dzdx = zx !== null ? (zx - z) / eps : 0;
      const dzdy = zy !== null ? (zy - z) / eps : 0;

      const invLen = 1 / Math.sqrt(dzdx * dzdx + dzdy * dzdy + 1.0);
      const normX = -dzdx * invLen;
      const normY = -dzdy * invLen;
      const normZ = invLen;

      const shade = Math.max(
        0,
        Math.min(1, normX * 0.55 + normY * 0.25 + normZ * 0.8)
      );
      const edgeFade = 1.0 - Math.pow(Math.abs(nx) / 0.74, 3.0);
      const keepProb = 0.48 + (1.0 - shade) * 0.52;

      if (nextRand() > keepProb * edgeFade + 0.24) continue;

      const isTerracotta =
        (nx > 0.12 && shade > 0.75 && nextRand() < 0.42) ||
        nextRand() < 0.055;
      const zDisplace = isTerracotta ? (nextRand() - 0.25) * 0.042 : 0;

      const theta = nextRand() * Math.PI * 2;
      const phi = Math.acos(2 * nextRand() - 1);
      const radius = 0.6 + nextRand() * 1.4;

      candidates.push({
        x: nx * 0.88,
        y: ny * 0.98,
        z: z * 0.96 + zDisplace,
        nx: normX,
        ny: normY,
        nz: normZ,
        phase: r * 0.11 + c * 0.05,
        accent: isTerracotta ? 1.0 : 0.0,
        size: isTerracotta
          ? 1.85 + nextRand() * 0.8
          : 1.3 + (1.0 - shade) * 0.7,
        shade,
        sx: Math.sin(phi) * Math.cos(theta) * radius,
        sy: Math.sin(phi) * Math.sin(theta) * radius,
        sz: Math.cos(phi) * radius,
      });
    }
  }

  const totalCandidates = candidates.length;
  const finalCount = Math.min(targetCount, totalCandidates);

  for (let i = 0; i < finalCount; i++) {
    const srcIdx = Math.min(
      totalCandidates - 1,
      Math.floor((i / finalCount) * totalCandidates)
    );
    const p = candidates[srcIdx];
    const idx3 = i * 3;

    positions[idx3] = p.x;
    positions[idx3 + 1] = p.y;
    positions[idx3 + 2] = p.z;

    normals[idx3] = p.nx;
    normals[idx3 + 1] = p.ny;
    normals[idx3 + 2] = p.nz;

    phases[i] = p.phase;
    accents[i] = p.accent;
    sizes[i] = p.size;
    shades[i] = p.shade;

    randomScatters[idx3] = p.sx;
    randomScatters[idx3 + 1] = p.sy;
    randomScatters[idx3 + 2] = p.sz;
  }

  return {
    count: finalCount,
    positions,
    normals,
    phases,
    accents,
    sizes,
    shades,
    randomScatters,
  };
}

/**
 * Prepared depth-map + albedo sampler for future 3D face scan assets
 * (`/textures/face-depth.webp` & `/textures/face-albedo.webp`).
 */
export function sampleDepthImageDataToBuffers(
  depthData: ImageData,
  targetCount = TARGET_PARTICLE_COUNT
): ParticleMaskBuffers {
  const { width, height, data } = depthData;
  const buffers = createProceduralBustBuffers(targetCount);

  if (width === 0 || height === 0) {
    return buffers;
  }

  let cursor = 0;
  const stepX = Math.max(1, Math.floor(width / 150));
  const stepY = Math.max(1, Math.floor(height / 150));

  for (let y = 0; y < height && cursor < targetCount; y += stepY) {
    for (let x = 0; x < width && cursor < targetCount; x += stepX) {
      const pixelIndex = (y * width + x) * 4;
      const depthVal = data[pixelIndex] / 255;
      const alphaVal = data[pixelIndex + 3] / 255;
      if (alphaVal < 0.15 || depthVal < 0.06) continue;

      const nx = (x / width - 0.5) * 2.0;
      const ny = -(y / height - 0.5) * 2.0;
      const idx3 = cursor * 3;

      buffers.positions[idx3] = nx * 0.96;
      buffers.positions[idx3 + 1] = ny * 1.08;
      buffers.positions[idx3 + 2] = (depthVal - 0.35) * 1.05;
      buffers.shades[cursor] = depthVal;
      cursor++;
    }
  }

  return buffers;
}

export function ParticleMask() {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pointerTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4));
  const pointerCurrentRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 4));
  const pointerActiveTargetRef = useRef<number>(0);
  const pointerActiveStateRef = useRef<{ value: number }>({ value: 0 });
  const introStateRef = useRef<{ value: number }>({ value: 0 });

  const buffers = useMemo(
    () => createProceduralBustBuffers(TARGET_PARTICLE_COUNT),
    []
  );

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(buffers.positions, 3)
    );
    geo.setAttribute(
      "aNormalDir",
      new THREE.BufferAttribute(buffers.normals, 3)
    );
    geo.setAttribute("aPhase", new THREE.BufferAttribute(buffers.phases, 1));
    geo.setAttribute("aAccent", new THREE.BufferAttribute(buffers.accents, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(buffers.sizes, 1));
    geo.setAttribute("aShade", new THREE.BufferAttribute(buffers.shades, 1));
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
    const localPoint = groupRef.current.worldToLocal(event.point.clone());
    pointerTargetRef.current.copy(localPoint);
    pointerActiveTargetRef.current = 1.0;
    usePortfolioStore
      .getState()
      .setPointerWorld(localPoint.x, localPoint.y, localPoint.z, true);
  };

  const handlePointerOut = () => {
    pointerActiveTargetRef.current = 0.0;
    usePortfolioStore.getState().setPointerWorld(0, 0, 10, false);
  };

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const storeState = usePortfolioStore.getState();

    easing.damp(introStateRef.current, "value", 1.0, 0.48, safeDelta);

    easing.damp3(
      pointerCurrentRef.current,
      pointerTargetRef.current,
      0.11,
      safeDelta
    );
    easing.damp(
      pointerActiveStateRef.current,
      "value",
      pointerActiveTargetRef.current,
      0.16,
      safeDelta
    );

    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uIntroProgress.value =
        introStateRef.current.value;
      materialRef.current.uniforms.uPointer.value.copy(
        pointerCurrentRef.current
      );
      materialRef.current.uniforms.uPointerActive.value =
        pointerActiveStateRef.current.value;
    }

    if (groupRef.current) {
      const targetRotY = -0.22 + storeState.pointerNormalized.x * 0.32;
      const targetRotX = 0.04 - storeState.pointerNormalized.y * 0.16;

      easing.dampE(
        groupRef.current.rotation,
        [
          targetRotX,
          targetRotY + Math.sin(state.clock.elapsedTime * 0.35) * 0.035,
          0,
        ],
        0.22,
        safeDelta
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.46, 0]}>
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
  );
}
