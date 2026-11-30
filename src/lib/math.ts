import { easing } from "maath";

export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;

export function degToRad(deg: number): number {
  return deg * DEG_TO_RAD;
}

export function radToDeg(rad: number): number {
  return rad * RAD_TO_DEG;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(start: number, end: number, alpha: number): number {
  return start + (end - start) * alpha;
}

export function dampValue(
  current: { value: number },
  target: number,
  smoothTime: number,
  delta: number
): boolean {
  return easing.damp(current, "value", target, smoothTime, delta);
}

export interface CylinderArcTransform {
  x: number;
  y: number;
  z: number;
  rotationY: number;
}

export function getConcaveCylinderTransform(
  angleDeg: number,
  radius: number,
  zElevationOffset = 0
): CylinderArcTransform {
  const angleRad = degToRad(angleDeg);
  const x = Math.sin(angleRad) * radius;
  const z = (Math.cos(angleRad) - 1) * radius * -0.55 - 1.2 + zElevationOffset;
  const rotationY = -angleRad * 0.85;

  return {
    x,
    y: 0,
    z,
    rotationY,
  };
}
