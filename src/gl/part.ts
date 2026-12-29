import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const vert = /* glsl */ `
varying vec3 vP, vN, vV, vO;
void main(){ vP = position; vO = normal; vN = normalize(normalMatrix*normal);
  vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`;

const frag = /* glsl */ `
precision highp float;
uniform float uSolid, uAlpha, uGlow, uGrid, uLevel, uScan, uFill; uniform vec3 uMin, uMax; uniform vec3 uTint;
varying vec3 vP, vN, vV, vO;
void main(){
  // The fill sweeps through the part instead of cross-fading.
  float k = (vP.y-uMin.y)/max(uMax.y-uMin.y,.001)*.35 + (vP.x-uMin.x)/max(uMax.x-uMin.x,.001)*.65;
  float front = uSolid*1.12 - k;
  if (front < 0.) discard;
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  float f = pow(1.-clamp(dot(n,normalize(vV)),0.,1.), 2.4);
  float l = clamp(dot(n, normalize(vec3(-.4,.8,.5))),0.,1.);
  vec3 col = uTint*(.16 + .5*l) + vec3(.004,.016,.05) + vec3(.16,.4,.9)*f*.6;
  vec3 a = abs(vO); vec2 g = a.y>a.x&&a.y>a.z ? vP.xz : (a.x>a.z ? vP.zy : vP.xy);
  g /= uGrid; vec2 q = abs(fract(g-.5)-.5)/fwidth(g);
  float line = 1.-min(min(q.x,q.y),1.);
  float fade = 1.-smoothstep(.25,.7,max(fwidth(g.x),fwidth(g.y)));
  col += vec3(.2,.5,1.)*line*fade*.15;
  col += vec3(.07,.6,1.)*uGlow*(.22+f*.7+line*fade*.35);
  col += vec3(.55,.8,1.)*smoothstep(.05,0.,front)*step(uSolid,.999);
  float lv = vP.y-uLevel;
  col += vec3(1.,.38,.12)*smoothstep(.05,0.,abs(lv-.025))*.9;
  col += vec3(.1,.7,1.)*smoothstep(.3,0.,abs(vP.x-uScan))*.55;
  gl_FragColor = vec4(col, uAlpha*uFill);
}`;

type V3 = [number, number, number];

/** A piece of a hologram: solid shaded faces plus fat glowing edges.
 *  `wire` draws the edges in, `solid` sweeps the faces in, `alpha` fades both. */
export class Part {
  group = new THREE.Group();
  private solids: THREE.BufferGeometry[] = [];
  private edges: number[] = [];
  private mat!: THREE.ShaderMaterial;
  private mesh?: THREE.Mesh;
  private line!: LineSegments2;
  private halo?: LineSegments2;
  private ghost?: LineSegments2; // hidden edges, seen through the body
  private xray = 0;
  private count = 0;
  center = new THREE.Vector3();

  add(g: THREE.BufferGeometry, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], opts: { edges?: boolean; solid?: boolean; angle?: number } = {}) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
    if (opts.edges !== false) {
      const e = new THREE.EdgesGeometry(g, opts.angle ?? 24);
      e.applyMatrix4(m);
      this.edges.push(...(e.attributes.position.array as Float32Array));
      e.dispose();
    }
    if (opts.solid !== false) {
      const s = g.index ? g.toNonIndexed() : g.clone();
      for (const name of Object.keys(s.attributes)) if (name !== "position" && name !== "normal") s.deleteAttribute(name);
      s.applyMatrix4(m);
      this.solids.push(s);
    }
    g.dispose();
    return this;
  }
  box(w: number, h: number, d: number, pos: V3, rot?: V3) {
    return this.add(new THREE.BoxGeometry(w, h, d), pos, rot);
  }
  cyl(rt: number, rb: number, h: number, pos: V3, rot?: V3, seg = 28) {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), pos, rot);
  }
  path(pts: V3[], close = false) {
    for (let i = 0; i < pts.length - (close ? 0 : 1); i++) this.edges.push(...pts[i], ...pts[(i + 1) % pts.length]);
    return this;
  }
  circle(r: number, c: V3, axis: "y" | "z" = "y", seg = 40) {
    return this.path(
      Array.from({ length: seg }, (_, i): V3 => {
        const a = (i / seg) * Math.PI * 2;
        return axis === "y" ? [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r] : [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2]];
      }),
      true,
    );
  }

  finish(o: { grid?: number; width?: number; tint?: number; fill?: number; glow?: boolean; xray?: number } = {}) {
    this.mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
      uniforms: {
        uSolid: { value: 0 }, uAlpha: { value: 1 }, uGlow: { value: 0 }, uGrid: { value: o.grid ?? 0.16 }, uLevel: { value: -99 },
        uScan: { value: -99 }, uMin: { value: new THREE.Vector3() }, uMax: { value: new THREE.Vector3() }, uFill: { value: o.fill ?? 0.94 },
        uTint: { value: new THREE.Color().setHex(o.tint ?? 0x123a9c, THREE.LinearSRGBColorSpace) },
      },
    });
    if (this.solids.length) {
      const g = mergeGeometries(this.solids)!;
      this.solids.forEach((s) => s.dispose());
      g.computeBoundingBox();
      this.mat.uniforms.uMin.value.copy(g.boundingBox!.min);
      this.mat.uniforms.uMax.value.copy(g.boundingBox!.max);
      g.boundingBox!.getCenter(this.center);
      this.mesh = new THREE.Mesh(g, this.mat);
      this.group.add(this.mesh);
    }
    this.count = this.edges.length / 6;
    const lg = new LineSegmentsGeometry();
    lg.setPositions(this.edges);
    this.line = new LineSegments2(lg, new LineMaterial({ color: 0xffffff, linewidth: o.width ?? 1.35, transparent: true, depthWrite: false }));
    this.line.renderOrder = 2;
    this.line.frustumCulled = false;
    this.group.add(this.line);
    if (o.glow !== false) {
      this.halo = new LineSegments2(
        lg,
        new LineMaterial({ color: new THREE.Color().setRGB(0.22, 0.46, 1), linewidth: (o.width ?? 1.35) * 4.2, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      this.halo.renderOrder = 1;
      this.halo.frustumCulled = false;
      this.group.add(this.halo);
    }
    if (o.xray) {
      this.xray = o.xray;
      this.ghost = new LineSegments2(
        lg,
        new LineMaterial({ color: new THREE.Color().setRGB(0.4, 0.62, 1), linewidth: 1, transparent: true, opacity: o.xray, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      this.ghost.renderOrder = 3;
      this.ghost.frustumCulled = false;
      this.group.add(this.ghost);
    }
    this.solids = [];
    this.edges = [];
    return this;
  }

  set(wire: number, solid: number, alpha: number, glow = 0) {
    this.group.visible = alpha > 0.004 && wire > 0.001;
    if (!this.group.visible) return;
    const u = this.mat.uniforms;
    u.uSolid.value = solid;
    u.uAlpha.value = alpha;
    u.uGlow.value = glow;
    if (this.mesh) this.mesh.visible = solid > 0.002;
    (this.line.geometry as LineSegmentsGeometry).instanceCount = Math.max(1, Math.floor(this.count * Math.min(1, wire)));
    // Grey blueprint line while wireframe, cool white once solid.
    this.line.material.color.setRGB(0.62 + solid * 0.1, 0.63 + solid * 0.21, 0.66 + solid * 0.34);
    this.line.material.opacity = alpha * (0.42 + 0.48 * solid + glow * 0.3);
    if (this.halo) this.halo.material.opacity = alpha * (0.03 + 0.09 * solid + 0.14 * glow);
    if (this.ghost) this.ghost.material.opacity = alpha * solid * this.xray * (1 + glow);
  }
  uniform(name: "uLevel" | "uScan", v: number) {
    this.mat.uniforms[name].value = v;
  }
}
