// Cameras for the ceremony world. Shots are ~1 s long, so each one is a small, deliberate move.
// World: crystal at (0,3.9,-1.2) on a dais (top y=1). The one touching it stands at (0,1,1.0) facing -z.
// Queue comes from +z. Stands fill the -z half-circle behind the crystal.

export type ShotState = { shot: string; t: number; dur: number; abs: number; p: Record<string, any> };
export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
type V = [number, number, number];
const mix = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

export const SHOTS = [
  "wide_crane", "wide_low", "crystal_orbit", "crystal_close", "stands", "banner_up", "lineup", "queue_back",
  "face", "face_side", "hands", "eyes", "chosen_row", "examiner", "hero_alone", "system_window", "end_card", "title_card",
] as const;

export function cameraFor(st: ShotState): Cam {
  const { shot, t, dur, p } = st;
  const k = ease(t / Math.max(dur, 0.2));
  const m = p.flip ? -1 : 1; // mirror left/right
  const v = (a: V): V => [a[0] * m, a[1], a[2]];
  switch (shot) {
    case "wide_crane": // rising behind the queue, whole hall in view
      return { pos: mix(v([0, 3.2, 20]), v([0, 8.5, 24]), k), look: [0, 4.4, -2], fov: 52 };
    case "wide_low": // low and close to the floor, dais and banners towering
      return { pos: mix(v([-4, 0.9, 11]), v([-2, 1.4, 9]), k), look: [0, 4.6, -1.2], fov: 62 };
    case "crystal_orbit": {
      const a = (p.flip ? 2.4 : 0.7) + t * 0.5 * m;
      return { pos: [Math.sin(a) * 4.4, 4.6, -1.2 + Math.cos(a) * 4.4], look: [0, 3.9, -1.2], fov: 50 };
    }
    case "crystal_close":
      return { pos: mix(v([4.4, 4.8, 5.2]), v([3.6, 4.5, 4.4]), k), look: [0, 3.9, -1.2], fov: 44 };
    case "stands": { // from the stage toward the crowd
      const x = lerp(-2.5, 2.0, k) * m;
      return { pos: [x, 2.4, 3.2], look: [p.flip ? 4 : -4, 4.4 + (p.up ? 1 : 0), -12], fov: 58 };
    }
    case "banner_up":
      return { pos: mix(v([-3, 1.2, 8]), v([-3, 2.4, 8]), k), look: [p.flip ? 7 : -7, 11, -4], fov: 55 };
    case "lineup": // side-on tracking of the queue
      return { pos: mix([11, 2.4, 4.6], [11, 2.6, 6.2], k), look: [0, 2.2, 6.4], fov: 44 };
    case "queue_back": // over the waiting kids toward the crystal
      return { pos: mix([-0.6, 2.7, 9.6], [-0.4, 2.7, 8.6], k), look: [0, 3.6, -1.2], fov: 50 };
    case "face": // 3/4 front view of whoever touches the crystal
      return { pos: mix(v([3.6, 4.5, -0.6]), v([3.2, 4.45, -0.3]), k), look: [0, 4.15, 1.0], fov: 30 };
    case "face_side":
      return { pos: mix(v([-3.6, 4.5, -0.6]), v([-3.2, 4.45, -0.3]), k), look: [0, 4.15, 1.0], fov: 30 };
    case "hands": // hand meeting the crystal
      return { pos: mix(v([3.0, 3.9, 2.6]), v([2.5, 3.8, 2.0]), k), look: [0, 3.5, 0.3], fov: 46 };
    case "eyes": // extreme close up on the eyes
      return { pos: mix(v([1.4, 4.35, -1.5]), v([1.2, 4.3, -1.2]), k), look: [0, 4.2, 1.0], fov: 28, roll: p.tilt ? 0.12 * m : 0 };
    case "chosen_row":
      return { pos: mix([2.0, 2.6, 9.0], [0.8, 2.6, 8.0], k), look: [-6, 2.4, 3.2], fov: 50 };
    case "examiner":
      return { pos: mix([2.0, 1.6, 4.6], [2.4, 2.2, 4.0], k), look: [3.6, 3.6, -0.8], fov: 50 };
    case "hero_alone":
      return { pos: mix([0, 1.8, 7.0], [0, 2.4, 5.6], k), look: [0, 3.6, 1.0], fov: 50 };
    case "system_window":
      return { pos: mix([0, 4.4, 8.4], [0, 4.4, 7.4], k), look: [0, 4.0, -1.2], fov: 52 };
    case "end_card":
    case "title_card": {
      const a = t * 0.12;
      return { pos: [Math.sin(a) * 16, 9, Math.cos(a) * 16 + 2], look: [0, 4.0, -1.5], fov: 55 };
    }
    default:
      return { pos: [0, 5, 18], look: [0, 4, -2], fov: 52 };
  }
}
