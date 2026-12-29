import * as THREE from "three";
import { Part } from "./part";
import { clamp, lerp, smooth, T } from "@/lib/timeline";

/** Chip layers, bottom to top: [width, height, centre height]. */
const LAYERS = [[1.42, 0.12, -0.07], [1.14, 0.06, 0.02], [0.84, 0.05, 0.075], [0.284, 0.05, 0.125]];
const N = 5; // the chip breaks into N x N tiles; the centre one is the die
const CELL = LAYERS[0][0] / N;

type Pose = { pos: THREE.Vector3; q: THREE.Quaternion; s: number };
const pose = (): Pose => ({ pos: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1 });
const mix = (a: Pose, b: Pose, t: number) => {
  a.pos.lerp(b.pos, t);
  a.q.slerp(b.q, t);
  a.s = lerp(a.s, b.s, t);
};

/**
 * The processor. It lives in the motherboard's socket, pops out, rides along
 * through Experience, then breaks into tiles that bind to the first project.
 */
export class Core {
  group = new THREE.Group();
  private chip = new Part();
  private tiles: { part: Part; home: THREE.Vector3; delay: number; spin: THREE.Vector3; anchor: number }[] = [];
  private at = pose();
  private to = pose();
  private tile = pose();
  private e = new THREE.Euler();
  private v = new THREE.Vector3();
  private dq = new THREE.Quaternion();

  constructor() {
    const c = this.chip;
    for (const [w, h, y] of LAYERS) c.box(w, h, w, [0, y, 0]);
    for (let i = 0; i < 9; i++) {
      const o = -0.36 + i * 0.09, h = 0.104;
      for (const d of [-1, 1]) c.path([[o, h, d * 0.17], [o, h, d * 0.4]]).path([[d * 0.17, h, o], [d * 0.4, h, o]]);
    }
    c.finish({ grid: 0.11, tint: 0x1a4fd0, fill: 0.58, xray: 0.2 });
    this.group.add(c.group);

    let n = 1;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const x = (i - (N - 1) / 2) * CELL, z = (j - (N - 1) / 2) * CELL;
        const part = new Part();
        for (const [w, h, y] of LAYERS) {
          // The part of this layer that falls inside the tile
          const x0 = Math.max(x - CELL / 2, -w / 2), x1 = Math.min(x + CELL / 2, w / 2);
          const z0 = Math.max(z - CELL / 2, -w / 2), z1 = Math.min(z + CELL / 2, w / 2);
          if (x1 - x0 > 0.02 && z1 - z0 > 0.02) part.box(x1 - x0, h, z1 - z0, [(x0 + x1) / 2 - x, y, (z0 + z1) / 2 - z]);
        }
        part.finish({ grid: 0.07, tint: 0x1f5cf0, fill: 0.72 });
        const die = i === (N - 1) / 2 && j === i;
        const r = (k: number) => {
          const f = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
          return (f - Math.floor(f)) * 2 - 1; // -1..1, repeatable
        };
        this.tiles.push({ part, home: new THREE.Vector3(x, 0, z), delay: die ? 1 : (i + 0.5 + r(4) * 0.4) / N, spin: new THREE.Vector3(r(1), r(2), r(3)), anchor: die ? 0 : n++ });
        this.group.add(part.group);
      }
  }

  /** seat = the socket on the board, pin = Mangaluru on the globe, anchors = where tiles bind (0 is the drone). */
  update(p: number, time: number, wire: number, solid: number, alpha: number, glow: number, seat: THREE.Object3D, pin: { x: number; y: number }, anchors: THREE.Object3D[], portrait: boolean) {
    const [p0, p1] = T.pop, [s0, s1] = T.shatter, [b0, b1] = T.bind;
    const { at, to } = this;
    const end = T.projects[0][1];
    this.group.visible = p < end + 0.1 && alpha > 0.004;
    if (!this.group.visible) return;

    // 1. Seated, then lifting straight out of the socket.
    seat.updateWorldMatrix(true, false);
    seat.matrixWorld.decompose(at.pos, at.q, this.v);
    at.s = this.v.x;
    const free = p > p0;
    if (free) {
      const lift = smooth(p, p0 + 0.2, p0 + 0.55);
      at.pos.add(this.v.set(0, 1, 0).applyQuaternion(at.q).multiplyScalar(lift * 1.9 * at.s));
      // 2. Hover above the chapter title, 3. ride on the location pin, 4. hover again.
      const hover = (y: number) => {
        to.pos.set(Math.sin(time * 0.5) * 0.012, y + Math.sin(time * 0.9) * 0.014, 0);
        to.q.setFromEuler(this.e.set(0.62, (p - p1) * 1.1 - 0.6 + Math.sin(time * 0.4) * 0.12, 0));
        to.s = portrait ? 0.19 : 0.31;
      };
      hover(portrait ? 0.42 : 0.52);
      mix(at, to, smooth(p, p0 + 0.42, p1));
      to.pos.set(pin.x, pin.y + (portrait ? 0.06 : 0.1) + Math.sin(time * 1.4) * 0.008, 0);
      to.s = portrait ? 0.06 : 0.09;
      const ride = smooth(p, T.roles[0][0] - 0.25, T.roles[0][0] + 0.2) * (1 - smooth(p, T.roles[1][1] - 0.4, T.projectsTitle[0] + 0.06));
      mix(at, to, ride);
    }

    const broken = p > s0;
    this.chip.group.visible = !broken;
    const flash = free ? 0.35 + 0.65 * smooth(p, p0 + 0.05, p0 + 0.3) * (1 - smooth(p, p1, p1 + 0.4)) : glow;
    if (!broken) {
      const g = this.chip.group;
      g.position.copy(at.pos);
      g.quaternion.copy(at.q);
      g.scale.setScalar(at.s);
      this.chip.set(wire, solid, alpha, flash);
      for (const t of this.tiles) t.part.group.visible = false;
      return;
    }

    // 5. Hairline cracks, 6. burst, 7. every tile flies to its place and locks in.
    const crack = smooth(p, s0, s0 + 0.18), burst = smooth(p, s0 + 0.16, s1);
    const out = 1 - smooth(p, end - 0.2, end + 0.08);
    for (const t of this.tiles) {
      const q = this.tile;
      const spread = 1 + crack * 0.14 + burst * (1.45 + t.spin.x * 0.75);
      q.pos.copy(t.home).multiplyScalar(spread);
      q.pos.y += burst * t.spin.y * 0.85;
      q.pos.multiplyScalar(at.s).applyQuaternion(at.q).add(at.pos);
      this.dq.setFromEuler(this.e.set(t.spin.x * burst * 1.5, t.spin.y * burst * 1.8, t.spin.z * burst * 1.5));
      q.q.copy(at.q).multiply(this.dq);
      q.s = at.s;

      const start = lerp(b0, b1 - 0.38, t.delay);
      const k = smooth(p, start, start + 0.38);
      const a = anchors[t.anchor];
      a.updateWorldMatrix(true, false);
      a.matrixWorld.decompose(to.pos, to.q, this.v);
      to.s = this.v.x;
      mix(q, to, k);
      q.pos.y += Math.sin(Math.PI * k) * (0.14 + t.spin.z * 0.06);
      const g = t.part.group;
      g.position.copy(q.pos);
      g.quaternion.copy(q.q);
      g.scale.setScalar(q.s);
      const lock = clamp(1 - Math.abs(p - start - 0.4) / 0.14);
      t.part.set(1, 1, out, Math.max(0.3 + 0.5 * (1 - k) * burst + 0.12 * Math.sin(time * 2 + t.delay * 9), lock));
    }
  }
}
