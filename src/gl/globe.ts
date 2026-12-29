import * as THREE from "three";

/** Longitude/latitude (degrees) to the globe's object space. lon 0 faces +z. */
export function lonLat(lon: number, lat: number, r = 1) {
  const a = (lon * Math.PI) / 180;
  const b = (lat * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(b) * Math.sin(a) * r, Math.sin(b) * r, Math.cos(b) * Math.cos(a) * r);
}

export const MANGALURU = lonLat(74.856, 12.914);

const globeVert = /* glsl */ `
varying vec3 vP; varying vec3 vN;
void main(){ vP = position; vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

const globeFrag = /* glsl */ `
precision highp float;
uniform sampler2D uMask; uniform float uDots, uBlue, uRim, uLift, uPx, uTime, uAlpha, uPin;
uniform vec3 uPinPos;
varying vec3 vP; varying vec3 vN;
const float PI = 3.14159265;
const float STEP = PI / 210.;
void main(){
  vec3 p = normalize(vP);
  float nz = clamp(vN.z, 0., 1.);
  // Dots sit on latitude rows, evenly spaced along each row.
  float lat = asin(clamp(p.y,-1.,1.)), lon = atan(p.x, p.z);
  float latc = (floor(lat/STEP)+.5)*STEP;
  float cl = max(cos(latc), .02);
  float n = floor(2.*PI*cl/STEP);
  float w = 2.*PI/n;
  float lonc = (floor(lon/w)+.5)*w;
  float land = textureLod(uMask, vec2(lonc/(2.*PI)+.5, latc/PI+.5), 0.).r;
  float d = length(vec2((lon-lonc)*cl, lat-latc))/STEP;
  float aa = clamp(uPx/STEP/max(nz,.25), .04, .6);
  float rad = mix(.13, .3, land);
  float dotv = 1. - smoothstep(rad-aa, rad+aa, d);

  vec3 L = normalize(vec3(-.35,.75,.55));
  float lit = clamp(dot(vN,L)*.5+.5, 0., 1.);
  float edge = pow(1.-nz, 2.2);
  vec3 cool = mix(vec3(.62,.64,.68), vec3(.25,.46,.84), uBlue);
  vec3 col = vec3(.004,.006,.011);
  float amt = mix(.13, .56, land) * (.22 + .9*lit*lit + edge*1.1) * uLift;
  col += cool * dotv * amt * uDots;
  col += cool * land * .035 * uDots * uLift * lit;
  // Atmosphere on the lit limb.
  float rim = pow(1.-nz, 4.5) * smoothstep(-.35, .75, dot(vN, normalize(vec3(-.3,1.,.1))));
  col += mix(vec3(.36,.38,.42), vec3(.24,.4,.78), uBlue) * rim * uRim;
  // Location pulse.
  float pd = acos(clamp(dot(p, uPinPos),-1.,1.));
  float wave = fract(uTime*.35);
  float ring = smoothstep(.006,.0, abs(pd - wave*.16)) * (1.-wave);
  float disc = smoothstep(.16,.158,pd)*.13;
  col += vec3(.07,.67,1.) * (ring*.9 + disc + smoothstep(.012,.009,pd)*1.6) * uPin;
  gl_FragColor = vec4(col, uAlpha);
}`;

const skyFrag = /* glsl */ `
precision highp float;
uniform vec2 uC; uniform float uR, uAspect, uBlue, uHalo, uStudio, uDeep;
varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 p = (vUv*2.-1.)*vec2(uAspect,1.);
  vec2 q = p-uC; float x = max(length(q)-uR, 0.);
  vec2 dir = normalize(q+1e-5);
  float side = .3 + .7*smoothstep(-.7,.9, dot(dir, normalize(vec2(-.45,1.))));
  float g = .62*exp(-x*13.) + .34*exp(-x*4.2) + .08*exp(-x*1.4);
  vec3 tint = mix(vec3(.2,.21,.235), vec3(.11,.2,.56), uBlue);
  vec3 col = vec3(.003,.007,.021) + tint*g*side*uHalo;
  // Neutral "studio" light used behind the wireframe scenes.
  vec3 studio = vec3(.058,.059,.066) * (1.-.75*smoothstep(.1,1.7,length(p*vec2(.75,1.))));
  col = mix(col, studio, uStudio);
  col = mix(col, vec3(.031,.031,.078), uDeep);
  col += (h(gl_FragCoord.xy)-.5)/255.*1.6;
  gl_FragColor = vec4(col,1.);
}`;

const ribbonVert = /* glsl */ `
attribute vec3 next; attribute float side, along, seed;
uniform vec2 uRes; uniform float uWidth;
varying float vT, vS, vE;
void main(){
  vec4 a = projectionMatrix*modelViewMatrix*vec4(position,1.);
  vec4 b = projectionMatrix*modelViewMatrix*vec4(next,1.);
  vec2 d = (b.xy/b.w - a.xy/a.w)*uRes; d = length(d) < 1e-4 ? vec2(1.,0.) : normalize(d);
  a.xy += vec2(-d.y,d.x)*side*uWidth/uRes*a.w;
  vT = along; vS = seed; vE = side;
  gl_Position = a;
}`;
const ribbonFrag = /* glsl */ `
precision highp float;
uniform float uTime, uAlpha, uSpeed, uTail, uBase;
varying float vT, vS, vE;
void main(){
  float head = fract(uTime*uSpeed*(.6+.8*vS)+vS*7.13)*(1.+uTail);
  float k = head - vT;
  float trail = k>0. && k<uTail ? pow(1.-k/uTail, 2.) : 0.;
  float a = (trail + uBase*sin(vT*3.14159))*(1.-vE*vE*.7)*uAlpha;
  vec3 c = mix(vec3(.16,.34,1.), vec3(.86,.93,1.), trail*trail);
  gl_FragColor = vec4(c, a);
}`;

function ribbons(curves: THREE.Vector3[][], uniforms: Record<string, THREE.IUniform>) {
  const pos: number[] = [], nxt: number[] = [], side: number[] = [], along: number[] = [], seed: number[] = [], idx: number[] = [];
  curves.forEach((c, ci) => {
    const base = pos.length / 3;
    const s = (ci * 0.61803) % 1;
    c.forEach((v, i) => {
      const n = c[i + 1] ?? v.clone().multiplyScalar(2).sub(c[i - 1]);
      for (const sd of [-1, 1]) {
        pos.push(v.x, v.y, v.z);
        nxt.push(n.x, n.y, n.z);
        side.push(sd);
        along.push(i / (c.length - 1));
        seed.push(s);
      }
      if (i < c.length - 1) {
        const k = base + i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("next", new THREE.Float32BufferAttribute(nxt, 3));
  g.setAttribute("side", new THREE.Float32BufferAttribute(side, 1));
  g.setAttribute("along", new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute("seed", new THREE.Float32BufferAttribute(seed, 1));
  g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    vertexShader: ribbonVert,
    fragmentShader: ribbonFrag,
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return mesh;
}

function greatCircle(a: THREE.Vector3, b: THREE.Vector3, lift: number, n = 36) {
  const ang = a.angleTo(b);
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return a
      .clone()
      .multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang))
      .add(b.clone().multiplyScalar(Math.sin(t * ang) / Math.sin(ang)))
      .multiplyScalar(1.004 + lift * (0.4 + 0.6 * Math.sin(t * Math.PI)));
  });
}

export type GlobeState = {
  x: number; y: number; r: number; lon: number; lat: number;
  dots: number; blue: number; rim: number; lift: number; halo: number;
  streaks: number; orbit: number; pin: number; studio: number; stars: number; show: number;
};

/** Globe, atmosphere, stars and light streaks, drawn with an orthographic camera
 *  where 1 unit is half the viewport height, so keyframes read like a layout. */
export class Globe {
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -20, 20);
  group = new THREE.Group();
  private u;
  private sky;
  private streaks: THREE.Mesh;
  private orbit: THREE.Mesh;
  private stars: THREE.Points;
  private sphere: THREE.Mesh;
  private aspect = 1;

  constructor(mask: THREE.Texture, res: THREE.Vector2, small: boolean) {
    mask.minFilter = mask.magFilter = THREE.LinearFilter;
    mask.generateMipmaps = false;
    mask.wrapS = THREE.RepeatWrapping;
    this.u = {
      uMask: { value: mask }, uDots: { value: 0 }, uBlue: { value: 0 }, uRim: { value: 1 }, uLift: { value: 1 },
      uPx: { value: 0.002 }, uTime: { value: 0 }, uAlpha: { value: 1 }, uPin: { value: 0 }, uPinPos: { value: MANGALURU },
    };
    this.sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, small ? 96 : 160, small ? 64 : 110),
      new THREE.ShaderMaterial({ vertexShader: globeVert, fragmentShader: globeFrag, uniforms: this.u }),
    );
    this.group.rotation.order = "XYZ";
    this.group.add(this.sphere);

    this.sky = {
      uC: { value: new THREE.Vector2() }, uR: { value: 1 }, uAspect: { value: 1 },
      uBlue: { value: 0 }, uHalo: { value: 1 }, uStudio: { value: 0 }, uDeep: { value: 0 },
    };
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }",
        fragmentShader: skyFrag, uniforms: this.sky, depthTest: false, depthWrite: false,
      }),
    );
    sky.frustumCulled = false;
    sky.renderOrder = -10;

    // Deterministic pseudo-random so every visit gets the same sky.
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const n = small ? 220 : 460;
    const sp = new Float32Array(n * 3);
    const sz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      sp.set([(rnd() * 2 - 1) * 2.8, (rnd() * 2 - 1) * 1.5, -12], i * 3);
      sz[i] = Math.pow(rnd(), 5);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    sg.setAttribute("mag", new THREE.BufferAttribute(sz, 1));
    this.stars = new THREE.Points(
      sg,
      new THREE.ShaderMaterial({
        uniforms: { uA: { value: 1 }, uDpr: { value: res.x } },
        vertexShader:
          "attribute float mag; uniform float uDpr; varying float m; void main(){ m=mag; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize=(1.6+mag*3.4)*uDpr; }",
        fragmentShader:
          "uniform float uA; varying float m; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(.68,.76,1.,(1.-smoothstep(.1,1.,d))*(.16+m*.75)*uA); }",
        transparent: true, depthWrite: false, depthTest: false,
      }),
    );
    this.stars.renderOrder = -5;

    const shared = () => ({
      uRes: { value: res }, uWidth: { value: 1.3 }, uTime: this.u.uTime, uAlpha: { value: 0 },
      uSpeed: { value: 0.16 }, uTail: { value: 0.5 }, uBase: { value: 0 },
    });
    const arcs: THREE.Vector3[][] = [];
    for (let i = 0; i < (small ? 40 : 84); i++) {
      const a = lonLat(rnd() * 360, rnd() * 120 - 50);
      const dir = lonLat(rnd() * 360, rnd() * 180 - 90).cross(a).normalize();
      const len = 0.35 + rnd() * 0.6;
      const b = a.clone().multiplyScalar(Math.cos(len)).add(dir.multiplyScalar(Math.sin(len)));
      arcs.push(greatCircle(a, b, 0.02 + rnd() * 0.05, 24));
    }
    this.streaks = ribbons(arcs, shared());

    // Long links meeting at Mangaluru, for the experience chapter.
    const links = [lonLat(20, 32), lonLat(128, -6), lonLat(64, 46), lonLat(112, 38), lonLat(44, -18)].map((b) =>
      greatCircle(MANGALURU.clone(), b, 0.09, 60),
    );
    const ou = shared();
    ou.uBase.value = 0.4;
    ou.uSpeed.value = 0.22;
    ou.uTail.value = 0.35;
    ou.uWidth.value = 1.8;
    this.orbit = ribbons(links, ou);
    this.group.add(this.streaks, this.orbit);
    this.scene.add(sky, this.stars, this.group);
  }

  resize(aspect: number) {
    this.aspect = aspect;
    this.camera.left = -aspect;
    this.camera.right = aspect;
    this.camera.updateProjectionMatrix();
    this.sky.uAspect.value = aspect;
  }

  update(s: GlobeState, time: number, pxPerHalf: number, mx: number, my: number, deep = 0) {
    this.sky.uDeep.value = deep;
    this.group.visible = s.show > 0.01;
    this.group.position.set(s.x, s.y, 0);
    this.group.scale.setScalar(s.r);
    this.group.rotation.set((s.lat * Math.PI) / 180 + my * 0.03, (-s.lon * Math.PI) / 180 + mx * 0.05, 0);
    const u = this.u;
    u.uDots.value = s.dots; u.uBlue.value = s.blue; u.uRim.value = s.rim; u.uLift.value = s.lift;
    u.uPin.value = s.pin; u.uTime.value = time; u.uPx.value = 1 / pxPerHalf / s.r;
    this.sky.uC.value.set(s.x, s.y); this.sky.uR.value = s.r; this.sky.uBlue.value = s.blue;
    this.sky.uHalo.value = s.halo * s.show; this.sky.uStudio.value = s.studio;
    (this.streaks.material as THREE.ShaderMaterial).uniforms.uAlpha.value = s.streaks;
    this.streaks.visible = s.streaks > 0.01;
    (this.orbit.material as THREE.ShaderMaterial).uniforms.uAlpha.value = s.orbit;
    this.orbit.visible = s.orbit > 0.01;
    (this.stars.material as THREE.ShaderMaterial).uniforms.uA.value = s.stars * (1 - s.studio);
    this.stars.position.set(-mx * 0.02 - s.x * 0.05, my * 0.02 - (s.y + s.r) * 0.04, 0);
  }

  /** Pin position in the same half-height units used for layout. */
  pin() {
    this.group.updateMatrixWorld();
    const v = MANGALURU.clone().applyMatrix4(this.group.matrixWorld);
    return { x: v.x / this.aspect, y: v.y };
  }
}
