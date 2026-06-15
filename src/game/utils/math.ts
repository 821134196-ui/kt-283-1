import { Vector2 } from '../types';

export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const lerp = (a: number, b: number, t: number): number => {
  return a + (b - a) * t;
};

export const distance = (x1: number, y1: number, x2: number, y2: number): number => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
};

export const distanceSq = (x1: number, y1: number, x2: number, y2: number): number => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return dx * dx + dy * dy;
};

export const normalize = (x: number, y: number): Vector2 => {
  const len = Math.sqrt(x * x + y * y);
  if (len === 0) return { x: 0, y: 0 };
  return { x: x / len, y: y / len };
};

export const angle = (x1: number, y1: number, x2: number, y2: number): number => {
  return Math.atan2(y2 - y1, x2 - x1);
};

export const randomRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

export const randomInt = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

export const randomDirection = (): Vector2 => {
  const angle = Math.random() * Math.PI * 2;
  return { x: Math.cos(angle), y: Math.sin(angle) };
};

export const circleCollision = (
  x1: number, y1: number, r1: number,
  x2: number, y2: number, r2: number
): boolean => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distSq = dx * dx + dy * dy;
  const radiusSum = r1 + r2;
  return distSq <= radiusSum * radiusSum;
};

export const pointInCircle = (
  px: number, py: number,
  cx: number, cy: number, r: number
): boolean => {
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy <= r * r;
};

export const vector2Add = (a: Vector2, b: Vector2): Vector2 => {
  return { x: a.x + b.x, y: a.y + b.y };
};

export const vector2Sub = (a: Vector2, b: Vector2): Vector2 => {
  return { x: a.x - b.x, y: a.y - b.y };
};

export const vector2Mul = (v: Vector2, scalar: number): Vector2 => {
  return { x: v.x * scalar, y: v.y * scalar };
};

export const vector2Length = (v: Vector2): number => {
  return Math.sqrt(v.x * v.x + v.y * v.y);
};

export const vector2Normalize = (v: Vector2): Vector2 => {
  const len = vector2Length(v);
  if (len === 0) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
};

export const vector2Distance = (a: Vector2, b: Vector2): number => {
  return distance(a.x, a.y, b.x, b.y);
};
