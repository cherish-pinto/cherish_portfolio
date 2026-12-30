import * as THREE from "three";

const vert = /* glsl */ `
attribute vec4 seed; attribute vec3 tint;
uniform float uTime, uSize, uSoft;
varying vec3 vC; varying float vA;
void main(){
  // The whole disc turns together, so the arms never wind up and smear out.
  float a = uTime*.085;
  float c = cos(a), s = sin(a);
  vec3 p = vec3(position.x*c + position.z*s, position.y, -position.x*s + position.z*c);
  vec4 mv = modelViewMatrix*vec4(p,1.);
  gl_Position = projectionMatrix*mv;
  float z = max(-mv.z,.05);
  gl_PointSize = min(uSize*seed.x/z, uSoft>.5 ? 400. : 9.);
  vC = tint;
  // Glints flare up one after another; the fine stars only shimmer.
  float glint = .25 + .75*pow(.5+.5*sin(uTime*(.5+seed.z*1.1)+seed.z*90.),3.);
  if (uSoft>1.5) gl_PointSize *= .7+.3*glint;
  vA = seed.y*(uSoft>1.5 ? glint : uSoft>.5 ? 1. : .75+.25*sin(uTime*(.6+seed.z*1.6)+seed.z*40.))*smoothstep(.1,.6,z);
}`;
const frag = /* glsl */ `
precision highp float;
uniform float uAlpha, uSoft; uniform vec4 uHole; varying vec3 vC; varying float vA;
void main(){
  // Nothing shines through the planet in front.
  float hole = uHole.w > 0. ? mix(1., smoothstep(-2., 3., length(gl_FragCoord.xy-uHole.xy)-uHole.z), uHole.w) : 1.;
  float d = length(gl_PointCoord-.5)*2.;
  float a = uSoft>.5 ? pow(max(1.-d,0.),1.25) : 1.-smoothstep(.35,1.,d);
  if (uSoft>1.5) {
    // A bright point with four fine rays.
    vec2 q = abs(gl_PointCoord-.5)*2.;
    float fall = pow(max(1.-d,0.),2.);
    a = min(1., exp(-d*d*130.)*1.4 + exp(-d*d*14.)*.16 + (exp(-q.x*46.)+exp(-q.y*46.))*fall*.75);
  }
  gl_FragColor = vec4(vC, a*vA*uAlpha*hole);
}`;

// Shooting stars live in screen space: x runs -aspect..aspect, y runs -1..1.
const METEORS = [
  // period, offset (seconds)
  [4.3, 0], [6.1, 1.3], [7.9, 3.1],
];
const meteorVert = /* glsl */ `
attribute vec2 slot;
uniform float uTime, uAspect;
varying vec2 vQ; varying float vA;
float h(float n){ return fract(sin(n)*43758.5453); }
void main(){
  float t = uTime+slot.y, k = floor(t/slot.x), id = k*7.13+slot.x*3.7;
  float f = (t-k*slot.x)/(.75+.45*h(id+4.));
  float side = h(id) < .5 ? -1. : 1.;
  float slope = .32+.38*h(id+1.);
  vec2 dir = normalize(vec2(side, -slope));
  vec2 from = vec2(-side*uAspect*(.95*h(id+2.)-.1), .3+.65*h(id+3.));
  float len = (.24+.18*h(id+5.))*smoothstep(0.,.35,f);
  vec2 p = from + dir*(f*1.05 - position.x*len) + vec2(-dir.y,dir.x)*position.y*.013;
  vQ = position.xy;
  vA = f < 1. ? smoothstep(0.,.15,f)*(1.-smoothstep(.7,1.,f)) : 0.;
  gl_Position = f < 1. ? vec4(p.x/uAspect, p.y, 0., 1.) : vec4(2.,2.,2.,1.);
}`;
const meteorFrag = /* glsl */ `
precision highp float;
uniform float uAlpha; uniform vec4 uHole; varying vec2 vQ; varying float vA;
void main(){
  float hole = uHole.w > 0. ? mix(1., smoothstep(-2., 3., length(gl_FragCoord.xy-uHole.xy)-uHole.z), uHole.w) : 1.;
  float tail = pow(max(1.-vQ.x,0.),2.2);
  float w = mix(.95,.18,vQ.x);
  float a = tail*exp(-pow(vQ.y/w,2.)*7.);
  gl_FragColor = vec4(mix(vec3(.5,.55,1.), vec3(1.), tail), a*vA*min(1.3,uAlpha*2.2)*hole);
}`;

/** The opening scene: a spiral galaxy seen from above its plane. */
export class Galaxy {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
  private disc = new THREE.Group();
  private u = { uTime: { value: 0 }, uAlpha: { value: 0 }, uAspect: { value: 1 }, uHole: { value: new THREE.Vector4() } };
  private sizes: { u: THREE.IUniform; k: number }[] = [];

  constructor(small: boolean) {
    let s = 91;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const bell = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

    const n = small ? 24000 : 64000;
    const pos = new Float32Array(n * 3), seed = new Float32Array(n * 4), tint = new Float32Array(n * 3);
    const violet = [0.55, 0.36, 1], white = [0.86, 0.88, 1], teal = [0.35, 0.85, 0.85], blue = [0.42, 0.6, 1];
    for (let i = 0; i < n; i++) {
      const arm = i % 5;
      const r = Math.pow(rnd(), 1.12) * 6.6 + 0.015;
      const spread = (0.02 + r * 0.15) * (i % 3 ? 1 : 2.6);
      const a = (arm / 5) * Math.PI * 2 + r * 1.9;
      pos.set([Math.cos(a) * r + bell() * spread, bell() * (0.05 + r * 0.07), Math.sin(a) * r + bell() * spread], i * 3);
      const core = Math.exp(-r * 0.42);
      const pick = rnd();
      const base = pick < 0.12 ? teal : pick < 0.3 ? blue : white;
      for (let k = 0; k < 3; k++) tint[i * 3 + k] = base[k] + (violet[k] - base[k]) * Math.min(1, core * 1.6);
      const big = rnd();
      seed.set([0.55 + Math.pow(big, 9) * 1.7, (0.5 + rnd() * 0.5) * (0.6 + 0.4 * Math.min(1, r * 1.6)), rnd(), r], i * 4);
    }
    this.disc.add(this.points(pos, seed, tint, 0.0155, 0));

    const m = small ? 40 : 64;
    const bp = new Float32Array(m * 3), bs = new Float32Array(m * 4), bt = new Float32Array(m * 3);
    const glows = [[0.42, 0.2, 0.75], [0.16, 0.32, 0.75], [0.08, 0.5, 0.48], [0.2, 0.04, 0.7]];
    for (let i = 0; i < m; i++) {
      const near = i < 5;
      const r = near ? 0.22 + rnd() * 0.25 : 0.9 + rnd() * 4.6;
      const a = rnd() * Math.PI * 2;
      bp.set([Math.cos(a) * r, bell() * 0.25, Math.sin(a) * r], i * 3);
      bt.set(near ? [0.55, 0.48, 0.75] : glows[i % 4], i * 3);
      bs.set([near ? 0.85 : 0.75 + rnd() * 0.5, near ? 0.3 : 0.55, rnd(), r], i * 4);
    }
    this.disc.add(this.points(bp, bs, bt, 0.27, 1));

    // Haze: large faint glows that give the core and the arms their body.
    const k = small ? 90 : 150;
    const hp = new Float32Array(k * 3), hs = new Float32Array(k * 4), ht = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) {
      const core = i < 14;
      const r = core ? rnd() * 0.22 : 0.25 + Math.pow(rnd(), 0.9) * 3.6;
      const a = ((i % 5) / 5) * Math.PI * 2 + r * 1.9;
      hp.set([Math.cos(a) * r + bell() * r * 0.1, 0, Math.sin(a) * r + bell() * r * 0.1], i * 3);
      ht.set(core ? [0.62, 0.46, 1] : i % 4 ? [0.38, 0.2, 0.95] : [0.16, 0.34, 0.95], i * 3);
      hs.set([core ? 0.7 : 0.8 + r * 0.42, core ? 0.17 : 0.18 * Math.exp(-r * 0.22), rnd(), r], i * 4);
    }
    this.disc.add(this.points(hp, hs, ht, 0.62, 1));

    // Glints: a few bright stars with rays, scattered along the arms.
    const q = small ? 46 : 110;
    const gp = new Float32Array(q * 3), gs = new Float32Array(q * 4), gt = new Float32Array(q * 3);
    const hues = [[1, 1, 1], [0.78, 0.86, 1], [0.86, 0.76, 1], [0.68, 0.94, 1]];
    for (let i = 0; i < q; i++) {
      const r = 0.3 + Math.pow(rnd(), 0.8) * 5;
      const a = ((i % 5) / 5) * Math.PI * 2 + r * 1.9;
      const off = 0.06 + r * (i % 2 ? 0.14 : 0.3);
      gp.set([Math.cos(a) * r + bell() * off, bell() * 0.2, Math.sin(a) * r + bell() * off], i * 3);
      gt.set(hues[i % 4], i * 3);
      gs.set([0.5 + Math.pow(rnd(), 3) * 0.9, 0.7 + rnd() * 0.3, rnd(), r], i * 4);
    }
    this.disc.add(this.points(gp, gs, gt, 0.25, 2));
    this.scene.add(this.disc, this.meteors());
  }

  private meteors() {
    const pos: number[] = [], slot: number[] = [], idx: number[] = [];
    METEORS.forEach((m, i) => {
      for (const [x, y] of [[0, -1], [0, 1], [1, 1], [1, -1]]) pos.push(x, y, 0), slot.push(m[0], m[1]);
      idx.push(...[0, 1, 2, 0, 2, 3].map((n) => n + i * 4));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("slot", new THREE.Float32BufferAttribute(slot, 2));
    g.setIndex(idx);
    const mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        vertexShader: meteorVert, fragmentShader: meteorFrag, uniforms: this.u, side: THREE.DoubleSide,
        transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    );
    mesh.frustumCulled = false;
    return mesh;
  }

  private points(p: Float32Array, seed: Float32Array, tint: Float32Array, size: number, soft: 0 | 1 | 2) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
    g.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
    const uSize = { value: 1 };
    this.sizes.push({ u: uSize, k: size });
    const pts = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        vertexShader: vert, fragmentShader: frag, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { ...this.u, uSize, uSoft: { value: soft } },
      }),
    );
    pts.frustumCulled = false;
    return pts;
  }

  resize(aspect: number, pxHeight: number) {
    this.camera.aspect = aspect;
    this.u.uAspect.value = aspect;
    this.camera.updateProjectionMatrix();
    const f = pxHeight / (2 * Math.tan((25 * Math.PI) / 180));
    this.sizes.forEach(({ u, k }) => (u.value = f * k));
  }

  /** Cut out the planet's disc: centre and radius in drawing-buffer pixels. */
  hole(x: number, y: number, r: number, amount: number) {
    this.u.uHole.value.set(x, y, r, amount);
  }

  /** zoom 0..1 flies the camera toward the core as the name passes by. */
  update(time: number, alpha: number, zoom: number, mx: number, my: number) {
    this.u.uTime.value = time;
    this.u.uAlpha.value = alpha;
    const d = 5.1 - zoom * 2.6;
    const tilt = (42 + my * 2.5) * (Math.PI / 180);
    this.camera.position.set(mx * 0.22, Math.sin(tilt) * d, Math.cos(tilt) * d);
    this.camera.lookAt(0, 0, 0);
  }
}
