import * as THREE from "three";
import { Globe, type GlobeState } from "./globe";
import { Galaxy } from "./galaxy";
import { Board } from "./board";
import { Core } from "./core";
import { agrimate, floodshield, olavinahalli, swatchCity, type Hologram } from "./projects";
import { END, OPENING, T, clamp, clock, lerp, range, smooth } from "@/lib/timeline";

const REF = 1.91; // aspect ratio the keyframes were composed at
const deg = Math.PI / 180;

const base: GlobeState = {
  x: 0, y: 0, r: 1, lon: 78, lat: 18, dots: 1, blue: 1, rim: 1, lift: 1, halo: 1, streaks: 0, orbit: 0, pin: 0, studio: 0, stars: 1, show: 1,
};
type Key = [number, Partial<GlobeState>, Partial<GlobeState>?]; // unit, state, portrait overrides

// Values carry forward from the previous key unless overridden.
const KEYS: Key[] = [
  [0, { x: -0.76, y: -3.57, r: 3.1, lon: 60, lat: 42, dots: 0.2, blue: 0, rim: 0.55, lift: 0.42, halo: 0.95 }, { x: 0, y: -2.75, r: 2 }],
  [0.3, {}],
  [1.0, { x: 1.72, y: -0.5, r: 1.16, dots: 0, rim: 0.35, lat: 20, lon: 40 }, { x: 0.35, y: -0.95, r: 0.8 }],
  [2.1, { y: -0.2, r: 1.2 }, { y: -0.8 }],
  [2.75, { dots: 0.1, blue: 0.15 }],
  [3.25, { x: 1.7, y: 0, r: 1.25, dots: 1, blue: 1, rim: 0.9, lift: 1.05, lon: 52, streaks: 0.7 }, { x: 0.3, y: -0.7, r: 0.85 }],
  [4.2, { x: 1.45, r: 1.12, lon: 66 }],
  [5.05, { x: 0, y: 0, r: 0.96, lon: 76, lift: 0.8 }, { x: 0, y: 0, r: 0.52 }],
  [6.1, { r: 0.88, lon: 84, streaks: 0.4 }, { r: 0.46 }],
  [6.75, { r: 0.62, lon: 92, streaks: 0, lift: 1.15 }, { r: 0.4 }],
  [7.1, { r: 0.66, lift: 1.5 }],
  [7.5, { r: 2.5, show: 0, studio: 1, lon: 100 }, { r: 1.6 }],
  [T.cats[5][1] - 0.15, { r: 0.9, y: -0.1 }, { r: 0.5, y: 0 }],
  [T.experienceTitle[0] + 0.35, { show: 1, studio: 0, r: 1.12, y: -0.15, lon: 66, lat: 10, lift: 0.75, orbit: 1, streaks: 0 }, { r: 0.62, y: 0 }],
  [T.experienceTitle[1] - 0.1, { r: 1.2, y: -0.25, pin: 1, lon: 70 }],
  [T.roles[0][0] + 0.3, { x: -0.1, r: 1.75, y: -1.02, lat: -22, lon: 72, lift: 1.1 }, { x: 0, r: 0.85, y: -0.25, lat: -8 }],
  [T.roles[0][1], { lon: 78 }],
  [T.roles[1][0] + 0.4, { x: 0.1, r: 1.9, y: -1.15, lon: 84 }, { x: 0 }],
  [T.roles[1][1] - 0.15, { lon: 88 }],
  [T.projectsTitle[0] + 0.4, { x: 0, y: -0.1, r: 0.92, lat: 12, pin: 0, orbit: 0, lift: 0.9 }, { r: 0.55, y: 0 }],
  [T.projectsTitle[1] - 0.25, { r: 1.05 }],
  [T.projects[0][0] + 0.1, { r: 2.2, show: 0, studio: 1 }, { r: 1.4 }],
  [T.projects[3][1] - 0.2, { x: 0, y: -1.7, r: 1.2, lon: 60, lat: 0 }, { y: -1.2, r: 0.7 }],
  [T.milestonesTitle[0] + 0.35, { show: 1, studio: 0, y: -1.3, lift: 1.1, streaks: 0.5 }, { y: -0.9 }],
  [T.podium[0][0] + 0.3, { y: -0.2, r: 0.72, lon: 80, lat: 14, lift: 0.7, streaks: 0 }, { y: -0.02, r: 0.46 }],
  [T.podium[0][1], { r: 0.76, lon: 92 }],
  [T.podium[1][0] + 0.55, { y: -0.18, r: 0.95, streaks: 1, lon: 110, lift: 1 }, { r: 0.55 }],
  [END, { r: 1.35, y: -0.15, lon: 124 }, { r: 0.8 }],
];
const CONTACT: Key[] = [
  [0, { x: 0, y: -0.2, r: 1.42, lon: 40, lat: 8, streaks: 1, lift: 1 }, { r: 0.85, y: 0 }],
  [0.35, { r: 1.36, lon: 52 }],
  [1, { y: -1.56, r: 1.32, lon: 76, lat: -20, lift: 0.8 }, { y: -1.35, r: 0.95 }],
];

function expand(keys: Key[], portrait: boolean) {
  let cur = { ...base };
  return keys.map(([p, s, m]) => {
    cur = { ...cur, ...s, ...(portrait ? m : null) };
    return [p, cur] as const;
  });
}
function sample(keys: ReturnType<typeof expand>, p: number): GlobeState {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++)
    if (p <= keys[i][0]) {
      const [a, A] = keys[i - 1], [b, B] = keys[i];
      const t = smooth(p, a, b);
      const out = { ...A };
      for (const k in out) out[k as keyof GlobeState] = lerp(A[k as keyof GlobeState], B[k as keyof GlobeState], t);
      return out;
    }
  return keys[keys.length - 1][1];
}

type Pose = { p: number; pos: THREE.Vector3; q: THREE.Quaternion; s: number };
const quat = (x: number, y: number, z: number) =>
  // yaw the board, tip its top face to camera, then roll it on screen
  new THREE.Quaternion().setFromEuler(new THREE.Euler(x * deg, 0, z * deg, "ZXY")).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), y * deg));

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private globe: Globe;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  private board = new Board();
  private core = new Core();
  private galaxy: Galaxy;
  private holo: { h: Hologram; pivot: THREE.Group }[];
  private floor: THREE.Mesh;
  private res = new THREE.Vector2(1, 1);
  private keys = expand(KEYS, false);
  private ckeys = expand(CONTACT, false);
  private poses: Pose[] = [];
  private aspect = 1;
  private portrait = false;
  private h = 1;
  private mx = 0;
  private my = 0;
  private hot = 0;
  onPin?: (x: number, y: number, visible: boolean) => void;

  constructor(canvas: HTMLCanvasElement, mask: THREE.Texture) {
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.6 : 1.75));
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders write display values
    this.renderer.autoClear = false;
    this.globe = new Globe(mask, this.res, small);
    this.galaxy = new Galaxy(small);
    this.camera.position.z = 1 / Math.tan(14 * deg); // 1 unit = half the viewport height at z 0

    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false,
        vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader:
          "varying vec3 vP; uniform float uA; float g(vec2 p){ vec2 q=abs(fract(p-.5)-.5)/fwidth(p); return 1.-min(min(q.x,q.y),1.); } void main(){ float d=length(vP.xz); float a=(g(vP.xz*2.2)*.11+g(vP.xz*.55)*.16)*(1.-smoothstep(.6,4.,d)); gl_FragColor=vec4(.72,.75,.82,a*uA); }",
      }),
    );
    this.floor.renderOrder = -1;
    this.scene.add(this.floor, this.board.group, this.core.group);
    this.holo = [agrimate(), floodshield(), olavinahalli(), swatchCity()].map((h) => {
      const pivot = new THREE.Group();
      pivot.add(h.group);
      this.scene.add(pivot);
      return { h, pivot };
    });
    this.resize();
  }

  resize() {
    const w = window.innerWidth;
    // The canvas is sized in lvh, so mobile browser chrome never forces a relayout.
    const h = this.renderer.domElement.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.h = h;
    this.aspect = w / h;
    this.portrait = this.aspect < 0.95;
    this.renderer.getDrawingBufferSize(this.res);
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
    this.globe.resize(this.aspect);
    this.galaxy.resize(this.aspect, this.res.y);
    this.keys = expand(KEYS, this.portrait);
    this.ckeys = expand(CONTACT, this.portrait);
    this.buildPoses();
  }

  private buildPoses() {
    const kx = this.portrait ? 1 : this.aspect / REF;
    const P = this.portrait;
    const v = (x: number, y: number, z = 0) => new THREE.Vector3(x * kx, y, z);
    const fit = P ? Math.min(1, this.aspect / 0.5) : Math.min(1, 0.45 + 0.55 * kx);
    const poses: Pose[] = [
      { p: 7.0, pos: v(0, P ? 0.2 : 0.1), q: quat(32, -20, 0), s: (P ? 0.05 : 0.12) * fit },
      { p: 7.42, pos: v(0, P ? 0.22 : 0.08), q: quat(34, -34, 6), s: (P ? 0.075 : 0.17) * fit },
    ];
    // Each discipline swings its own module toward the camera.
    const view = [[42, -40, 2], [30, 52, 0], [36, -36, 0], [38, -47, 0], [38, -28, 2], [38, -52, 0]];
    const zoom = [0.36, 0.36, 0.31, 0.32, 0.27, 0.31];
    this.board.modules.forEach((m, i) => {
      const q = quat(view[i][0], view[i][1], view[i][2]);
      const s = zoom[i] * (P ? (i === 5 ? 0.33 : 0.4) : 1) * fit;
      const cy = P ? (i === 5 ? 0.08 : 0.24) : 0.1;
      const c = m.center.clone().multiplyScalar(s * 0.92).applyQuaternion(q);
      const pos = v(P ? 0 : -0.06, cy).sub(c);
      poses.push({ p: T.cats[i][0] + 0.32, pos, q, s });
      const q2 = quat(view[i][0] - 2, view[i][1] + 9, view[i][2]);
      const c2 = m.center.clone().multiplyScalar(s * 0.95).applyQuaternion(q2);
      poses.push({ p: T.cats[i][1] - 0.18, pos: v(P ? 0 : -0.06, cy).sub(c2), q: q2, s: s * 1.04 });
    });
    // Pull back to the whole board, release the processor, then sink away.
    poses.push({ p: T.pop[0] + 0.3, pos: v(P ? 0 : 0.02, P ? 0.08 : -0.12), q: quat(36, -36, 0), s: (P ? 0.09 : 0.17) * fit });
    poses.push({ p: T.pop[1] + 0.1, pos: v(0, P ? -0.2 : -0.55), q: quat(44, -14, 0), s: (P ? 0.08 : 0.15) * fit });
    this.poses = poses;
  }

  render(time: number, dt: number) {
    if (clock.view === "none") return;
    const ease = 1 - Math.exp(-dt * 4);
    this.mx += (clock.mx - this.mx) * ease;
    this.my += (clock.my - this.my) * ease;
    this.hot += (clock.hover - this.hot) * (1 - Math.exp(-dt * 7));

    const journey = clock.view === "journey";
    const p = journey ? clock.p : -99;
    const g = { ...(journey ? sample(this.keys, p) : sample(this.ckeys, clock.contact)) };
    if (!this.portrait) g.x *= this.aspect / REF;
    // The galaxy opens the page, then gives way to the planet rising into frame.
    const deep = journey ? 1 - smooth(p, -0.85, -0.25) : 0;
    if (deep > 0) {
      g.y -= deep * 0.5;
      g.show *= 1 - deep;
      g.stars *= 1 - deep;
    }
    if (g.pin > 0.01) g.lon += Math.sin(time * 0.1) * 0.6;
    this.globe.update(g, time, this.h * 0.5 * this.renderer.getPixelRatio(), this.mx, this.my, deep);
    const pin = this.globe.pin();
    this.onPin?.(pin.x, pin.y, g.pin > 0.5);

    this.renderer.clear();
    this.renderer.render(this.globe.scene, this.globe.camera);

    // The galaxy keeps turning behind everything: full strength on the opening
    // screen, then dimmer so text and wireframes stay readable.
    const rest = journey ? lerp(0.5, 0.4, smooth(p, 0.6, 1.4)) - 0.08 * g.studio : 0.42;
    const zoom = range(p, -OPENING, -0.2) ** 2 * (1 - 0.62 * smooth(p, -0.2, 1.6)) + (1 - smooth(clock.intro, 0, 1)) * -0.35;
    const half = this.res.y / 2;
    this.galaxy.hole(this.res.x / 2 + g.x * half, half + g.y * half, g.r * half, g.show);
    this.galaxy.update(time, lerp(rest, 1, deep) * smooth(clock.intro, 0, 0.6), journey ? zoom : 0.38, this.mx, this.my);
    this.renderer.render(this.galaxy.scene, this.galaxy.camera);

    this.updateBoard(p, time);
    this.updateProjects(p, time);
    this.updateCore(p, time, pin);
    const fm = this.floor.material as THREE.ShaderMaterial;
    fm.uniforms.uA.value = journey ? g.studio : 0;
    this.floor.visible = fm.uniforms.uA.value > 0.01;
    this.floor.position.set(0, this.portrait ? 0.05 : -0.42, 0);
    this.floor.rotation.set(32 * deg + this.my * 0.03, p * 0.35 + this.mx * 0.05, 0);
    if (this.floor.visible || this.board.group.visible || this.core.group.visible) {
      this.renderer.clearDepth();
      this.renderer.render(this.scene, this.camera);
    }
  }

  private updateBoard(p: number, time: number) {
    const b = this.board;
    // The motherboard belongs to the Expertise chapter.
    b.group.visible = p > 7.0 && p < T.pop[1];
    if (!b.group.visible) return;

    const ps = this.poses;
    let i = 1;
    while (i < ps.length - 1 && p > ps[i].p) i++;
    const t = smooth(p, ps[i - 1].p, ps[i].p);
    b.group.position.lerpVectors(ps[i - 1].pos, ps[i].pos, t);
    b.group.quaternion.slerpQuaternions(ps[i - 1].q, ps[i].q, t);
    b.group.scale.setScalar(lerp(ps[i - 1].s, ps[i].s, t));
    b.group.rotateY(this.mx * 0.07);
    b.group.rotateX(this.my * 0.05);

    const a = 1 - smooth(p, T.pop[0] + 0.45, T.pop[1] - 0.02);
    const wire = smooth(p, 7.0, 7.7);
    const done = smooth(p, T.cats[4][1], T.cats[5][1] - 0.2);
    b.frame.set(wire, done, a);
    b.modules.forEach((m, k) => {
      const [s0, s1] = T.cats[k];
      const release = k ? 0 : 5 * smooth(p, T.pop[0], T.pop[0] + 0.3); // the empty socket flares
      const active = release + smooth(p, s0, s0 + 0.3) * (1 - smooth(p, s1 - 0.1, s1 + 0.15));
      m.set(wire, smooth(p, s0 + 0.02, s0 + 0.46), a, active * (0.12 + this.hot * 0.9));
    });
  }

  private updateCore(p: number, time: number, pin: { x: number; y: number }) {
    // Seated, the chip shares the socket's state; after that it is always solid.
    let wire = 1, solid = 1, alpha = 1, glow = 0;
    if (p < T.pop[0]) {
      const [s0, s1] = T.cats[0];
      [wire, solid, alpha] = [smooth(p, 7.0, 7.7), smooth(p, s0 + 0.02, s0 + 0.46), this.board.group.visible ? 1 : 0];
      glow = smooth(p, s0, s0 + 0.3) * (1 - smooth(p, s1 - 0.1, s1 + 0.15)) * (0.12 + this.hot * 0.9) + 0.35 * smooth(p, T.pop[0] - 0.2, T.pop[0]);
    }
    this.core.update(p, time, wire, solid, alpha, glow, this.board.seat, { x: pin.x * this.aspect, y: pin.y }, this.holo[0].h.anchors!, this.portrait);
  }

  private updateProjects(p: number, time: number) {
    this.holo.forEach(({ h, pivot }, i) => {
      const [a, b] = T.projects[i];
      const on = p > a - 0.15 && p < b + 0.1;
      pivot.visible = on;
      if (!on) return;
      const k = clamp(range(p, a, b));
      const enter = smooth(p, a - 0.12, a + 0.35), exit = smooth(p, b - 0.2, b + 0.08);
      const side = i % 2 ? -1 : 1;
      const kx = this.aspect / REF;
      const s = this.portrait ? 0.158 * Math.min(1, this.aspect / 0.5) : (side > 0 ? 0.35 : 0.315) * Math.min(1, 0.35 + 0.65 * kx);
      pivot.position.set(this.portrait ? 0 : (side > 0 ? 0.74 : -0.93) * kx, (this.portrait ? 0.49 : 0.02) + exit * 0.28 - (1 - enter) * 0.12, 0);
      pivot.scale.setScalar(s * (0.9 + enter * 0.1 + k * 0.05 + exit * 0.12 + this.hot * 0.03));
      pivot.rotation.set((27 + exit * 8) * deg + this.my * 0.07, side * (-42 + k * 30) * deg + this.mx * 0.14, 0);
      h.update(smooth(p, a - 0.12, a + 0.42), smooth(p, a + 0.16, a + 0.62), 1 - exit, k, time, this.hot);
    });
  }

  dispose() {
    for (const s of [this.scene, this.globe.scene, this.galaxy.scene])
      s.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose?.();
      });
    this.renderer.dispose();
  }
}
