import * as THREE from "three";
import { Part } from "./part";

const TOP = 0.06; // upper face of the circuit board

/** Upright capacitor: a can with a raised lid ring. */
const cap = (p: Part, x: number, z: number, r = 0.13, h = 0.26) => {
  p.cyl(r, r, h, [x, TOP + h / 2, z], undefined, 16);
  p.circle(r * 0.68, [x, TOP + h + 0.004, z], "y", 14);
};
/** Low surface-mount chip with a pin-one mark. */
const chip = (p: Part, x: number, z: number, w: number, d = w) => {
  p.box(w, 0.07, d, [x, TOP + 0.035, z]);
  p.circle(0.03, [x - w * 0.32, TOP + 0.074, z + d * 0.32], "y", 8);
};

/**
 * The hero object: a see-through motherboard. One group of components per
 * discipline, in the same order as `expertise`, so each chapter can light up
 * its own hardware. x runs along the front edge, z toward the viewer.
 */
export class Board {
  group = new THREE.Group();
  frame = new Part();
  modules: Part[];
  /** Where the processor sits. */
  seat = new THREE.Object3D();

  constructor() {
    const f = this.frame;
    f.box(6.2, 0.12, 6.2, [0, 0, 0]);
    for (const x of [-2.92, 0.95, 2.92]) for (const z of [-2.92, 2.92]) f.circle(0.09, [x, TOP + 0.004, z], "y", 16);
    // Traces fan out from the socket in 45 degree doglegs.
    const y = TOP + 0.004;
    for (let i = 0; i < 9; i++) {
      const o = i * 0.085;
      f.path([[-0.75 + o, y, -0.1], [-0.75 + o, y, 0.02 + o * 0.4], [-1.15 + o * 1.5, y, 0.42 - o * 0.1]]);
      f.path([[0.75, y, -1.5 + o], [1.0 + o * 0.5, y, -1.5 + o], [1.45 + o * 0.3, y, -1.05 + o * 1.2], [1.95, y, -1.05 + o * 1.2]]);
      f.path([[-1.25, y, -1.6 + o], [-1.62, y, -1.6 + o]]);
      f.path([[0.95 + o, y, 0.05], [0.95 + o, y, 0.5 + o], [1.3 + o, y, 0.85 + o]]);
      f.path([[-0.6 + o * 1.6, y, 1.12], [-0.6 + o * 1.6, y, 1.35], [-0.4 + o * 1.6, y, 1.55], [-0.4 + o * 1.6, y, 1.98]]);
    }
    // Chips
    chip(f, -1.35, 1.55, 0.52); chip(f, 1.12, 0.55, 0.34); chip(f, 0.35, 1.6, 0.36); chip(f, -0.62, 1.62, 0.22); chip(f, 1.6, 0.15, 0.26);
    chip(f, 1.55, -2.1, 0.3, 0.22); chip(f, -0.9, 2.78, 0.3, 0.2); chip(f, -0.4, 2.78, 0.3, 0.2); chip(f, 0.1, 2.78, 0.3, 0.2);
    // Tiny passives, laid out on a repeatable scatter
    let s = 17;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const strips = [[0.95, 2.9, -0.1, 0.6], [1.35, 2.0, -2.8, -1.7], [-1.0, 0.9, 1.3, 1.95], [0.75, 1.1, 1.2, 2.2]];
    for (let i = 0; i < 44; i++) {
      const [x0, x1, z0, z1] = strips[i % 4], turn = rnd() > 0.5;
      f.box(turn ? 0.1 : 0.05, 0.035, turn ? 0.05 : 0.1, [x0 + rnd() * (x1 - x0), TOP + 0.018, z0 + rnd() * (z1 - z0)]);
    }
    // Capacitors around the socket and along the back edge
    for (let i = 0; i < 5; i++) { cap(f, -1.42, -2.0 + i * 0.33); cap(f, 1.05, -1.85 + i * 0.33); }
    for (const [x, z] of [[1.0, -2.75], [1.3, -2.45], [0.95, -2.35], [2.0, 0.42], [2.3, 0.42]]) cap(f, x, z, 0.12, 0.3);
    // Shielded coil
    f.box(0.5, 0.36, 0.95, [1.68, TOP + 0.18, -0.85]).path([[1.5, 0.425, -1.2], [1.86, 0.425, -1.2], [1.86, 0.425, -0.5], [1.5, 0.425, -0.5]], true);
    // Back connector
    f.box(1.35, 0.24, 0.26, [-0.35, TOP + 0.12, -2.8]).box(1.2, 0.02, 0.1, [-0.35, TOP + 0.25, -2.8]);
    // Power connectors on the right edge: a body with a comb of latches
    for (const [z, n] of [[-0.95, 5], [-2.4, 4]]) {
      const d = n * 0.24;
      f.box(0.34, 0.42, d, [2.55, TOP + 0.21, z]).box(0.12, 0.26, d, [2.83, TOP + 0.13, z]);
      for (let i = 0; i < n; i++) {
        const zi = z - d / 2 + 0.12 + i * 0.24;
        f.box(0.2, 0.05, 0.15, [2.55, TOP + 0.445, zi]).box(0.07, 0.36, 0.1, [2.83, TOP + 0.44, zi]);
      }
    }
    f.finish({ grid: 0.24, tint: 0x0e3090, fill: 0.5, xray: 0.16 });

    // 0 Languages: the processor's socket.
    const cpu = new Part();
    const [cx, cz] = [-0.18, -1.18];
    cpu.box(1.95, 0.08, 0.2, [cx, TOP + 0.06, cz + 0.88]).box(1.95, 0.08, 0.2, [cx, TOP + 0.06, cz - 0.88]);
    cpu.box(0.2, 0.08, 1.56, [cx - 0.88, TOP + 0.06, cz]).box(0.2, 0.08, 1.56, [cx + 0.88, TOP + 0.06, cz]);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cpu.cyl(0.11, 0.11, 0.1, [cx + a * 0.88, TOP + 0.15, cz + b * 0.88], undefined, 16);
    this.seat.position.set(cx, TOP + 0.17, cz); // the chip itself is `Core`, so it can leave
    for (const w of [1.3, 1.0]) cpu.path([[cx - w / 2, TOP + 0.01, cz - w / 2], [cx + w / 2, TOP + 0.01, cz - w / 2], [cx + w / 2, TOP + 0.01, cz + w / 2], [cx - w / 2, TOP + 0.01, cz + w / 2]], true);
    // Retention lever
    cpu.path([[cx + 1.06, 0.2, cz + 0.7], [cx + 1.06, 0.2, cz - 1.06], [cx + 0.3, 0.2, cz - 1.06], [cx + 0.3, 0.2, cz - 0.94]]);
    cpu.finish({ grid: 0.11, tint: 0x1a4fd0, fill: 0.58, xray: 0.2 });

    // 1 Frontend: the rear ports, where the picture leaves the machine.
    const ports = new Part();
    const port = (x: number, z: number, w: number, h: number, d: number, slots: number) => {
      ports.box(w, h, d, [x, TOP + h / 2, z]);
      const o = x - w / 2 - 0.004, hh = h / slots;
      for (let i = 0; i < slots; i++) {
        const a = TOP + i * hh + hh * 0.2, b = TOP + (i + 1) * hh - hh * 0.2;
        ports.path([[o, a, z - d * 0.36], [o, b, z - d * 0.36], [o, b, z + d * 0.36], [o, a, z + d * 0.36]], true);
        ports.box(0.02, 0.03, d * 0.5, [o, (a + b) / 2, z]);
      }
      for (let i = 0; i < 3; i++) ports.path([[x - w * 0.3, TOP + h + 0.004, z - d * 0.25 + i * d * 0.25], [x + w * 0.3, TOP + h + 0.004, z - d * 0.25 + i * d * 0.25]]);
    };
    port(-2.62, 0.78, 0.8, 0.72, 0.44, 2);
    port(-2.62, 1.3, 0.8, 0.52, 0.44, 1);
    port(-2.62, 1.8, 0.8, 0.62, 0.4, 3);
    port(-2.62, 2.22, 0.72, 0.3, 0.3, 1);
    port(-2.62, 2.66, 0.8, 0.56, 0.42, 4);
    ports.finish({ grid: 0.14, tint: 0x1d5ae0, fill: 0.58, xray: 0.2 });

    // 2 Backend: the finned heatsink that keeps it all running.
    const sink = new Part();
    sink.box(1.05, 0.12, 1.35, [-2.42, TOP + 0.06, -0.3]);
    for (let i = 0; i < 6; i++) {
      const h = [0.98, 0.98, 1.14, 1.14, 1.28, 1.28][5 - i];
      sink.box(1.05, h, 0.11, [-2.42, TOP + 0.12 + h / 2, -0.88 + i * 0.232]);
    }
    sink.path([[-2.84, 0.32, 0.342], [-2.0, 0.32, 0.342], [-2.0, 1.02, 0.342], [-2.84, 1.02, 0.342]], true);
    sink.cyl(0.11, 0.11, 0.95, [-2.88, TOP + 0.47, -1.18], undefined, 16).cyl(0.14, 0.14, 0.16, [-2.88, TOP + 1.03, -1.18], undefined, 16);
    sink.finish({ grid: 0.125, tint: 0x1746c4, fill: 0.58, xray: 0.2 });

    // 3 Databases: memory. Two modules seated between tall latches.
    const ram = new Part();
    for (const x of [-2.0, -1.74]) {
      ram.box(0.17, 0.17, 1.62, [x, TOP + 0.085, -2.12]).box(0.05, 0.62, 1.46, [x, TOP + 0.44, -2.12]);
      for (let i = 0; i < 6; i++) ram.box(0.1, 0.28, 0.17, [x, TOP + 0.46, -2.7 + i * 0.232]);
      for (const z of [-2.98, -1.26]) ram.box(0.15, 0.7, 0.1, [x, TOP + 0.35, z]).box(0.15, 0.08, 0.2, [x, TOP + 0.72, z + (z < -2 ? 0.05 : -0.05)]);
    }
    ram.finish({ grid: 0.12, tint: 0x1a50cf, fill: 0.58, xray: 0.2 });

    // 4 AI & computer vision: the accelerator slots.
    const pcie = new Part();
    for (const z of [0.42, 0.9, 2.32]) {
      const [x0, w] = [-0.62, 2.9];
      pcie.box(w, 0.26, 0.09, [x0, TOP + 0.13, z - 0.1]).box(w, 0.26, 0.09, [x0, TOP + 0.13, z + 0.1]).box(w, 0.1, 0.12, [x0, TOP + 0.05, z]);
      for (let i = 0; i < 34; i++) {
        const x = x0 - w / 2 + 0.1 + i * 0.082;
        if (i !== 9) pcie.path([[x, TOP + 0.264, z - 0.13], [x, TOP + 0.264, z - 0.07]]).path([[x, TOP + 0.264, z + 0.07], [x, TOP + 0.264, z + 0.13]]);
      }
      pcie.box(0.3, 0.2, 0.34, [x0 + w / 2 + 0.14, TOP + 0.1, z]).box(0.14, 0.24, 0.24, [x0 + w / 2 + 0.2, TOP + 0.32, z], [0, 0, -0.25]);
      pcie.cyl(0.08, 0.08, 0.1, [x0 + w / 2 + 0.24, TOP + 0.5, z], undefined, 14);
    }
    pcie.finish({ grid: 0.13, tint: 0x1c56da, fill: 0.58, xray: 0.2 });

    // 5 Tools: headers and front connectors.
    const io = new Part();
    io.box(1.25, 0.4, 0.42, [2.15, TOP + 0.2, 1.42]).box(0.5, 0.06, 0.12, [2.15, TOP + 0.43, 1.42]);
    for (let i = 0; i < 2; i++) io.path([[1.62 + i * 0.6, 0.12, 1.634], [2.08 + i * 0.6, 0.12, 1.634], [2.08 + i * 0.6, 0.38, 1.634], [1.62 + i * 0.6, 0.38, 1.634]], true);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) io.box(0.11, 0.5 + ((i + j) % 2) * 0.12, 0.11, [1.62 + i * 0.21, TOP + 0.25 + ((i + j) % 2) * 0.06, 0.88 + j * 0.2]);
    io.box(0.36, 0.62, 0.42, [1.42, TOP + 0.31, 2.7]).box(0.36, 0.42, 0.46, [1.84, TOP + 0.21, 2.7]).box(0.46, 0.46, 0.46, [2.32, TOP + 0.23, 2.7]).box(0.34, 0.24, 0.4, [2.79, TOP + 0.12, 2.72]);
    io.path([[2.16, 0.14, 2.934], [2.48, 0.14, 2.934], [2.48, 0.4, 2.934], [2.16, 0.4, 2.934]], true);
    io.box(0.2, 0.05, 0.22, [2.79, TOP + 0.265, 2.72]);
    cap(io, 1.45, 2.15, 0.1, 0.24); cap(io, 1.75, 2.15, 0.1, 0.24);
    io.cyl(0.13, 0.13, 0.3, [2.75, TOP + 0.13, 2.18], [0, 0, Math.PI / 2], 16);
    io.finish({ grid: 0.1, tint: 0x174bc9, fill: 0.58, xray: 0.2 });

    this.modules = [cpu, ports, sink, ram, pcie, io];
    this.group.add(this.seat, f.group, ...this.modules.map((m) => m.group));
  }
}
