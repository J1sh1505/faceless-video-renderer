// Cameras for the town world. Road runs along z; school at z=-34; the hero starts around z=6 facing -z.
import { ShotState, Cam } from "../rank/shots";
type V = [number, number, number];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const mix = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

export function townCamera(st: ShotState): Cam {
  const { shot, t, dur, p } = st;
  const k = ease(t / Math.max(dur, 0.2));
  const m = p.flip ? -1 : 1;
  const v = (a: V): V => [a[0] * m, a[1], a[2]];
  switch (shot) {
    case "street_wide": return { pos: mix(v([6, 7, 24]), v([3, 5, 18]), k), look: [0, 2.5, -10], fov: 52 };
    case "street_low": return { pos: mix(v([-3, 0.8, 12]), v([-1.5, 1.1, 9]), k), look: [0, 2.4, -6], fov: 60 };
    case "follow": return { pos: mix(v([-7, 2.6, 8]), v([-7, 2.6, 2]), k), look: [0, 2.2, 3], fov: 46 };
    case "face": return { pos: mix(v([2.6, 3.4, 3.1]), v([2.3, 3.4, 2.9]), k), look: [0, 3.2, 6], fov: 30 };
    case "face_front": return { pos: mix([0.6, 3.1, 0.2], [0.3, 3.1, 1.0], k), look: [0, 3.0, 6], fov: 32 };
    case "feet": return { pos: mix(v([2.2, 0.8, 9]), v([1.6, 0.7, 8.2]), k), look: [0, 0.5, 6], fov: 42 };
    case "crowd": return { pos: mix(v([0, 3.2, -2]), v([0, 3.8, -3]), k), look: [0, 3.2, 10], fov: 56 };
    case "tail": return { pos: mix(v([4, 2.4, 10]), v([3, 2.2, 8.5]), k), look: [0, 1.3, 2], fov: 46 };
    case "cat_eye": return { pos: mix([1.2, 5.0, -2], [0.7, 4.9, -4], k), look: [0, 4.6, -12], fov: 34 };
    case "cat_head": return { pos: mix(v([6, 4, 4]), v([5, 4.6, 2]), k), look: [0, 4.2, -12], fov: 50 };
    case "ride": return { pos: mix(v([-8, 3.5, -4]), v([-8, 3.5, -10]), k), look: [0, 3, -12], fov: 50 };
    case "school": return { pos: mix(v([4, 3, -18]), v([2, 3.5, -22]), k), look: [0, 4, -34], fov: 50 };
    case "end_card": return { pos: [0, 6, 26], look: [0, 3, -10], fov: 55 };
    default: return { pos: [0, 5, 22], look: [0, 2.5, -8], fov: 52 };
  }
}
