"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const RING_COUNT = 26;
const BEAM_OFFSETS = [-2, -1, 1, 2] as const;
const RAIL_POSITIONS: ReadonlyArray<readonly [number, number]> = [
  [-7, -5],
  [7, -5],
  [-7, 5],
  [7, 5],
  [-3.5, -5],
  [3.5, -5],
  [-3.5, 5],
  [3.5, 5],
  [-7, 0],
  [7, 0],
];

interface RingDescriptor {
  index: number;
  zPos: number;
  sizeVariant: 0 | 1 | 2;
  frameColorVariant: "warm" | "light" | "slate";
  isWarmBeam: boolean;
}

function buildEdgesFromBox(
  width: number,
  height: number,
  depth: number
): THREE.EdgesGeometry {
  const box = new THREE.BoxGeometry(width, height, depth);
  const edges = new THREE.EdgesGeometry(box);
  box.dispose();
  return edges;
}

export function TesseractScene() {
  const rootGroupRef = useRef<THREE.Group>(null);
  const corridorGroupRef = useRef<THREE.Group>(null);
  const hypercubeGroupRef = useRef<THREE.Group>(null);
  const outerCubeRef = useRef<THREE.LineSegments>(null);
  const innerCubeRef = useRef<THREE.LineSegments>(null);

  const depthProgressRef = useRef<{ value: number }>({ value: 0 });
  const smoothMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const resources = useMemo(() => {
    // Shared materials using strict Cyber-Classical token palette
    const warmLineMat = new THREE.LineBasicMaterial({
      color: "#C84B31",
      transparent: true,
      opacity: 0.65,
      toneMapped: false,
    });
    const lightLineMat = new THREE.LineBasicMaterial({
      color: "#F8F7F4",
      transparent: true,
      opacity: 0.35,
      toneMapped: false,
    });
    const slateLineMat = new THREE.LineBasicMaterial({
      color: "#64748B",
      transparent: true,
      opacity: 0.45,
      toneMapped: false,
    });

    const warmBeamMat = new THREE.MeshBasicMaterial({
      color: "#C84B31",
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const travertineBeamMat = new THREE.MeshBasicMaterial({
      color: "#E5E2DC",
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });

    const dustPointsMat = new THREE.PointsMaterial({
      color: "#F8F7F4",
      size: 0.08,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
      depthWrite: false,
      toneMapped: false,
    });

    // 3 shared lattice ring geometries & 3 shared striated beam geometries (for sizes 14, 16.5, 19)
    const sizes = [14, 16.5, 19] as const;
    const ringEdgesGeos = sizes.map((s) =>
      buildEdgesFromBox(s, s * 0.72, 0.4)
    );
    const beamGeos = sizes.map((s) => new THREE.PlaneGeometry(0.06, s * 1.4));

    // Merged Z-corridor rail geometries (2 draw calls total instead of 10)
    const warmRailVerts: number[] = [];
    const slateRailVerts: number[] = [];
    RAIL_POSITIONS.forEach(([rx, ry], idx) => {
      const targetArr = idx % 3 === 0 ? warmRailVerts : slateRailVerts;
      targetArr.push(rx, ry, 14, rx, ry, -100);
    });

    const warmRailsGeo = new THREE.BufferGeometry();
    warmRailsGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(warmRailVerts, 3)
    );

    const slateRailsGeo = new THREE.BufferGeometry();
    slateRailsGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(slateRailVerts, 3)
    );

    // 4D Hypercube Core geometries (outer 5.5 + inner 2.8 + 8 4D projection struts)
    const outerCubeGeo = buildEdgesFromBox(5.5, 5.5, 5.5);
    const innerCubeGeo = buildEdgesFromBox(2.8, 2.8, 2.8);

    // Deterministic 420 dimensional dust particles along Z (+10 to -95)
    const dustCount = 420;
    const dustPositions = new Float32Array(dustCount * 3);
    let seed = 7411;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let p = 0; p < dustCount; p++) {
      dustPositions[p * 3] = (nextRand() - 0.5) * 24;
      dustPositions[p * 3 + 1] = (nextRand() - 0.5) * 16;
      dustPositions[p * 3 + 2] = 10 - nextRand() * 105;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(dustPositions, 3)
    );

    // 26 corridor ring descriptors matching Stitch layout
    const rings: RingDescriptor[] = [];
    for (let i = 0; i < RING_COUNT; i++) {
      const sizeVariant = (i % 3) as 0 | 1 | 2;
      const frameColorVariant =
        i % 4 === 0 ? "warm" : i % 2 === 0 ? "light" : "slate";
      rings.push({
        index: i,
        zPos: 8 - i * 4.0,
        sizeVariant,
        frameColorVariant,
        isWarmBeam: i % 3 === 0,
      });
    }

    return {
      warmLineMat,
      lightLineMat,
      slateLineMat,
      warmBeamMat,
      travertineBeamMat,
      dustPointsMat,
      ringEdgesGeos,
      beamGeos,
      warmRailsGeo,
      slateRailsGeo,
      outerCubeGeo,
      innerCubeGeo,
      dustGeo,
      rings,
    };
  }, []);

  // Explicit VRAM cleanup on unmount
  useEffect(() => {
    return () => {
      resources.ringEdgesGeos.forEach((g) => g.dispose());
      resources.beamGeos.forEach((g) => g.dispose());
      resources.warmRailsGeo.dispose();
      resources.slateRailsGeo.dispose();
      resources.outerCubeGeo.dispose();
      resources.innerCubeGeo.dispose();
      resources.dustGeo.dispose();

      resources.warmLineMat.dispose();
      resources.lightLineMat.dispose();
      resources.slateLineMat.dispose();
      resources.warmBeamMat.dispose();
      resources.travertineBeamMat.dispose();
      resources.dustPointsMat.dispose();
    };
  }, [resources]);

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.1);
    const { phase, aboutStage, pointerNormalized } =
      usePortfolioStore.getState();
    const isAbout = phase === "about";

    if (rootGroupRef.current) {
      rootGroupRef.current.visible = isAbout;
    }
    if (!isAbout) return;

    const targetProgress = aboutStage / 3;
    easing.damp(
      depthProgressRef.current,
      "value",
      targetProgress,
      0.28,
      safeDelta
    );

    easing.damp(
      smoothMouseRef.current,
      "x",
      pointerNormalized.x,
      0.18,
      safeDelta
    );
    easing.damp(
      smoothMouseRef.current,
      "y",
      pointerNormalized.y,
      0.18,
      safeDelta
    );

    const currentCameraZ = 12 - depthProgressRef.current.value * 75;
    const elapsed = state.clock.elapsedTime;

    if (corridorGroupRef.current) {
      corridorGroupRef.current.rotation.z = smoothMouseRef.current.x * 0.04;
    }

    if (hypercubeGroupRef.current) {
      hypercubeGroupRef.current.position.set(2.5, 0.5, currentCameraZ - 22);
    }

    if (outerCubeRef.current) {
      outerCubeRef.current.rotation.x = elapsed * 0.14;
      outerCubeRef.current.rotation.y = elapsed * 0.21;
    }

    if (innerCubeRef.current) {
      innerCubeRef.current.rotation.x = -elapsed * 0.28;
      innerCubeRef.current.rotation.z = elapsed * 0.19;
    }
  });

  return (
    <group ref={rootGroupRef} visible={false}>
      {/* Tesseract Architectural Corridor */}
      <group ref={corridorGroupRef}>
        {resources.rings.map((ring) => {
          const ringMat =
            ring.frameColorVariant === "warm"
              ? resources.warmLineMat
              : ring.frameColorVariant === "light"
                ? resources.lightLineMat
                : resources.slateLineMat;
          const beamMat = ring.isWarmBeam
            ? resources.warmBeamMat
            : resources.travertineBeamMat;

          return (
            <group key={ring.index}>
              <lineSegments
                geometry={resources.ringEdgesGeos[ring.sizeVariant]}
                material={ringMat}
                position={[0, 0, ring.zPos]}
              />
              {BEAM_OFFSETS.map((b) => (
                <mesh
                  key={b}
                  geometry={resources.beamGeos[ring.sizeVariant]}
                  material={beamMat}
                  position={[b * 3.4, 0, ring.zPos - 1.5]}
                />
              ))}
            </group>
          );
        })}

        {/* Long Z-axis Corridor Rails */}
        <lineSegments
          geometry={resources.warmRailsGeo}
          material={resources.warmLineMat}
        />
        <lineSegments
          geometry={resources.slateRailsGeo}
          material={resources.slateLineMat}
        />
      </group>

      {/* Floating 4D Hypercube Core */}
      <group ref={hypercubeGroupRef} position={[2.5, 0.5, -10]}>
        <lineSegments
          ref={outerCubeRef}
          geometry={resources.outerCubeGeo}
          material={resources.lightLineMat}
        />
        <lineSegments
          ref={innerCubeRef}
          geometry={resources.innerCubeGeo}
          material={resources.warmLineMat}
        />
      </group>

      {/* Dimensional Dust Particles */}
      <points
        geometry={resources.dustGeo}
        material={resources.dustPointsMat}
      />
    </group>
  );
}
