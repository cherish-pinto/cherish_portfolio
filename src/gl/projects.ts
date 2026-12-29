import * as THREE from "three";
import { Part } from "./part";
import { smooth } from "@/lib/timeline";

export interface Hologram {
  group: THREE.Group;
  /** wire/solid/alpha 0..1, k = progress through the chapter 0..1, t = seconds */
  /** Places the processor tiles bind to; the first is the centre die. */
  anchors?: THREE.Object3D[];
  update(wire: number, solid: number, alpha: number, k: number, t: number, hot: number): void;
}

const noise = (x: number, z: number) => Math.sin(x * 1.7 + z * 0.9) * 0.5 + Math.sin(x * 0.6 - z * 1.9 + 1.3) * 0.35 + Math.sin(x * 3.1 + z * 2.7) * 0.15;

/** Height field as solid surface plus grid lines. */
function terrain(p: Part, w: number, d: number, nx: number, nz: number, h: (x: number, z: number) => number, base: number, every = 2) {
  const g = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setY(i, h(a.getX(i), a.getZ(i)));
  g.computeVertexNormals();
  p.add(g, undefined, undefined, { edges: false });
  const at = (i: number, j: number): [number, number, number] => {
    const x = (i / nx - 0.5) * w, z = (j / nz - 0.5) * d;
    return [x, h(x, z) + 0.004, z];
  };
  for (let i = 0; i <= nx; i += every) p.path(Array.from({ length: nz + 1 }, (_, j) => at(i, j)));
  for (let j = 0; j <= nz; j += every) p.path(Array.from({ length: nx + 1 }, (_, i) => at(i, j)));
  // Cut-away skirt so the block reads as a slab.
  const c: [number, number, number][] = [[-w / 2, base, -d / 2], [w / 2, base, -d / 2], [w / 2, base, d / 2], [-w / 2, base, d / 2]];
  p.path(c, true);
  c.forEach(([x, , z]) => p.path([[x, base, z], [x, h(x, z), z]]));
}

export function agrimate(): Hologram {
  const group = new THREE.Group();
  const soil = new Part();
  terrain(soil, 5.2, 3.6, 52, 24, (x, z) => noise(x * 0.5, z * 0.5) * 0.1 + Math.cos(z * 13.9) * 0.045, -0.4, 4);
  soil.finish({ grid: 0.3, tint: 0x0d2f86, width: 1 });
  const crop = new Part();
  for (let r = 0; r < 8; r++)
    for (let i = 0; i < 15; i++) {
      const x = -2.4 + i * 0.343, z = -1.58 + r * 0.452;
      const s = 0.72 + 0.28 * Math.sin(i * 1.9 + r * 2.3);
      crop.add(new THREE.ConeGeometry(0.075 * s, 0.4 * s, 5), [x, 0.24 * s, z], undefined, { edges: false });
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + r + i * 0.5;
        const c = Math.cos(a) * 0.15 * s, n = Math.sin(a) * 0.15 * s;
        crop.path([[x, 0.06, z], [x + c * 0.6, 0.3 * s, z + n * 0.6], [x + c, 0.24 * s, z + n]]);
      }
      crop.path([[x, 0, z], [x, 0.46 * s, z]]);
    }
  crop.finish({ grid: 0.1, tint: 0x1f66f0, width: 1.1 });

  const drone = new Part();
  drone.box(0.42, 0.11, 0.26, [0, 0, 0]).box(0.14, 0.08, 0.12, [0, -0.1, 0]);
  const rotors: [number, number, number][] = [[-0.42, 0.06, -0.34], [0.42, 0.06, -0.34], [-0.42, 0.06, 0.34], [0.42, 0.06, 0.34]];
  rotors.forEach((r) => {
    drone.path([[0, 0.02, 0], r]).circle(0.21, r, "y", 24);
    drone.cyl(0.03, 0.03, 0.08, r, undefined, 8);
  });
  drone.finish({ grid: 0.08, tint: 0x2a72ff });
  // Survey beam
  const beam = new Part();
  const foot: [number, number, number][] = [[-0.12, -1.35, -1.75], [0.12, -1.35, -1.75], [0.12, -1.35, 1.75], [-0.12, -1.35, 1.75]];
  beam.path(foot, true);
  foot.forEach((c) => beam.path([[0, -0.14, 0], c]));
  beam.finish({ width: 1 });
  // Sensor network: posts and links that the processor's tiles plug into.
  const mesh = new Part();
  const anchors = [new THREE.Object3D()];
  const H = 0.62;
  const node = (i: number, j: number): [number, number, number] => [-2.2 + i * 0.88, H, -1.354 + j * 0.904];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const [x, y, z] = node(i, j);
      const o = new THREE.Object3D();
      o.position.set(x, y, z);
      o.scale.setScalar(0.68);
      anchors.push(o);
      mesh.path([[x, y - 0.12, z], [x, 0.02, z]]);
      if (i < 5) mesh.path([[x + 0.14, y - 0.06, z], [x + 0.3, y - 0.06, z], [x + 0.42, y - 0.06, z + 0.07], [x + 0.58, y - 0.06, z + 0.07], [x + 0.74, y - 0.06, z]]);
      if (j < 3) mesh.path([[x, y - 0.06, z + 0.14], [x, y - 0.06, z + 0.76]]);
    }
  mesh.finish({ width: 1.3 });
  const craft = new THREE.Group();
  anchors[0].position.set(0, 0.13, 0);
  anchors[0].scale.setScalar(0.85);
  craft.add(anchors[0]);
  craft.add(drone.group, beam.group);
  group.add(soil.group, crop.group, craft, mesh.group, ...anchors.slice(1));
  group.position.y = -0.2;
  return {
    group,
    anchors,
    update(w, s, a, k, t, hot) {
      soil.set(w, s, a);
      mesh.set(smooth(k, 0.12, 0.42), 1, a * 0.85, 0.35 + 0.25 * Math.sin(t * 2) + hot * 0.4);
      crop.group.scale.y = 0.15 + 0.85 * smooth(k, 0.12, 0.5);
      crop.set(w * 1.3 - 0.3, s, a, hot * 0.5);
      const x = Math.sin(t * 0.45) * 2.1;
      craft.position.set(x, 1.45 + Math.sin(t * 1.7) * 0.04, 0);
      craft.rotation.z = -Math.cos(t * 0.45) * 0.1;
      drone.set(w, s, a, 0.25 + hot * 0.5);
      beam.set(s, 0.6, a * 0.75, 0.6);
      const scan = s > 0.9 ? x : -99;
      soil.uniform("uScan", scan);
      crop.uniform("uScan", scan);
    },
  };
}

export function floodshield(): Hologram {
  const group = new THREE.Group();
  const coast = (x: number, z: number) => {
    const shore = x + Math.sin(z * 1.4) * 0.35 + Math.sin(z * 3.3) * 0.12;
    return -0.5 + 1.15 / (1 + Math.exp(-shore * 2.1)) + noise(x * 1.4, z * 1.4) * 0.17 * (0.4 + smooth(x, -0.5, 2));
  };
  const land = new Part();
  terrain(land, 5.2, 3.8, 78, 56, coast, -0.75, 2);
  land.finish({ grid: 0.4, tint: 0x0f3596, width: 0.9, glow: false });
  const town = new Part();
  for (let i = 0; i < 30; i++) {
    const x = 0.25 + ((i * 0.618) % 1) * 1.9, z = -1.65 + ((i * 0.387) % 1) * 3.3;
    const h = 0.12 + ((i * 0.271) % 1) * 0.26;
    town.box(0.13, h, 0.13, [x, coast(x, z) + h / 2 - 0.02, z]);
  }
  town.finish({ grid: 0.07, tint: 0x2368ff, width: 1.1 });
  // Early-warning mast with expanding rings
  const mast = new Part();
  const my = coast(1.1, 0.1);
  mast.path([[1.02, my, 0.1], [1.1, my + 1.0, 0.1], [1.18, my, 0.1]]).path([[1.05, my + 0.4, 0.1], [1.15, my + 0.4, 0.1]]);
  mast.finish({ width: 1.8 });
  const rings = [0, 1, 2].map(() => new Part().circle(1, [0, 0, 0], "y", 72).finish({ width: 1.5 }));
  const u = { uTime: { value: 0 }, uAlpha: { value: 0 } };
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 3.8, 60, 44).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: u, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader:
        "uniform float uTime; varying vec3 vP; void main(){ vec3 p=position; p.y+=sin(p.x*3.+uTime*1.3)*.018+sin(p.z*4.-uTime)*.014; vP=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }",
      fragmentShader:
        "precision highp float; uniform float uAlpha,uTime; varying vec3 vP; void main(){ float w=sin(vP.x*9.+sin(vP.z*5.+uTime)*1.2+uTime*1.1); float c=smoothstep(.9,1.,w); vec2 e=smoothstep(vec2(2.6,1.9),vec2(2.56,1.86),abs(vP.xz)); float rim=1.-e.x*e.y; gl_FragColor=vec4(mix(vec3(.02,.2,.72),vec3(.35,.78,1.),c*.6+rim),(.46+c*.22+rim*.5)*uAlpha); }",
    }),
  );
  water.renderOrder = 3;
  group.add(land.group, town.group, mast.group, water, ...rings.map((r) => r.group));
  return {
    group,
    update(w, s, a, k, t, hot) {
      // The simulation: sea level climbs as you scroll through the chapter.
      const level = -0.42 + smooth(k, 0.25, 0.85) * 0.52 + Math.sin(t * 0.7) * 0.012;
      land.set(w, s, a);
      land.uniform("uLevel", s > 0.5 ? level : -99);
      town.set(w * 1.2 - 0.2, s, a, hot * 0.6);
      mast.set(s, 1, a);
      water.position.y = level;
      water.visible = s > 0.02 && a > 0.01;
      u.uTime.value = t;
      u.uAlpha.value = a * smooth(s, 0, 0.8);
      rings.forEach((r, i) => {
        const q = (t * 0.28 + i / 3) % 1;
        r.group.position.set(1.1, my + 1.0, 0.1);
        r.group.scale.setScalar(0.08 + q * 1.35);
        r.set(1, 1, a * s * (1 - q));
      });
    },
  };
}

export function olavinahalli(): Hologram {
  const group = new THREE.Group();
  const site = new Part();
  site.box(4.9, 0.08, 3.5, [0, -0.04, 0]);
  site.path([[-0.28, 0.005, 1.75], [-0.28, 0.005, 0.5], [0.28, 0.005, 0.5], [0.28, 0.005, 1.75]]);
  site.circle(0.42, [0, 0.005, 0.95], "y", 48).circle(0.3, [0, 0.005, 0.95], "y", 40);
  site.finish({ grid: 0.35, tint: 0x0c2d80, width: 1.1 });

  const roof = (p: Part, w: number, d: number, h: number, x: number, y: number, z: number) => {
    const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
    p.add(new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(Math.PI / 2), [x, y, z]);
  };
  const house = new Part();
  house.box(2.1, 0.72, 0.95, [0, 0.36, -0.55]);
  roof(house, 2.3, 1.2, 0.5, 0, 0.72, -0.55);
  house.box(0.6, 0.5, 0.3, [0, 0.25, 0.02]);
  roof(house, 0.74, 0.44, 0.2, 0, 0.5, 0.02);
  house.box(0.24, 0.36, 0.02, [0, 0.18, 0.19]);
  for (const x of [-0.82, -0.52, 0.52, 0.82]) house.box(0.18, 0.26, 0.02, [x, 0.4, -0.065]);
  const wing = new Part();
  for (const s of [-1, 1]) {
    wing.box(0.8, 0.52, 1.9, [s * 1.72, 0.26, 0.1]);
    const sh = new THREE.Shape([new THREE.Vector2(-0.48, 0), new THREE.Vector2(0.48, 0), new THREE.Vector2(0, 0.34)]);
    wing.add(new THREE.ExtrudeGeometry(sh, { depth: 2.06, bevelEnabled: false }).translate(0, 0, -1.03), [s * 1.72, 0.52, 0.1]);
    for (let i = 0; i < 4; i++) wing.box(0.02, 0.22, 0.22, [s * 1.72 - s * 0.41, 0.28, -0.55 + i * 0.42]);
    for (const [x, z] of [[0.95, 1.35], [0.72, 0.62], [2.28, 1.45]]) {
      wing.add(new THREE.IcosahedronGeometry(0.16, 1), [s * x, 0.42, z], undefined, { angle: 1 });
      wing.path([[s * x, 0, z], [s * x, 0.28, z]]);
    }
  }
  house.finish({ grid: 0.12, tint: 0x1b57e2 });
  wing.finish({ grid: 0.12, tint: 0x164ac8 });

  // Records lifting off the buildings into one shared system
  const cards = new Part();
  const spots: [number, number, number][] = [[-1.72, 1.45, 0.2], [0, 1.95, -0.5], [1.72, 1.45, 0.2]];
  spots.forEach(([x, y, z]) => {
    cards.box(0.78, 0.5, 0.03, [x, y, z]);
    cards.path([[x - 0.3, y + 0.14, z + 0.02], [x - 0.02, y + 0.14, z + 0.02]]);
    for (let i = 0; i < 3; i++) cards.path([[x - 0.3, y + 0.02 - i * 0.08, z + 0.02], [x + 0.3 - i * 0.12, y + 0.02 - i * 0.08, z + 0.02]]);
    cards.path([[x, y - 0.25, z], [x, x ? 0.86 : 1.22, z]]);
  });
  cards.path([[-1.33, 1.5, 0.2], [-0.39, 1.9, -0.5]]).path([[1.33, 1.5, 0.2], [0.39, 1.9, -0.5]]);
  cards.finish({ grid: 0.5, tint: 0x2f7dff, fill: 0.7 });
  group.add(site.group, house.group, wing.group, cards.group);
  group.position.y = -0.25;
  return {
    group,
    update(w, s, a, k, t, hot) {
      site.set(w, s, a);
      house.set(w, s, a, hot * 0.4);
      wing.set(w, smooth(s, 0.25, 1), a);
      const c = smooth(k, 0.3, 0.5);
      cards.group.position.y = (c - 1) * 0.35 + Math.sin(t * 1.1) * 0.025;
      cards.set(c, c, a * c, 0.35 + hot * 0.5);
    },
  };
}

export function swatchCity(): Hologram {
  const group = new THREE.Group();
  const ground = new Part();
  ground.box(4.8, 0.06, 4.0, [0, -0.03, 0]);
  const roads = [-1.2, 0, 1.2];
  roads.forEach((r) => {
    for (const o of [-0.09, 0.09]) {
      ground.path([[r * 1.25 + o, 0.004, -2], [r * 1.25 + o, 0.004, 2]]);
      ground.path([[-2.4, 0.004, r + o], [2.4, 0.004, r + o]]);
    }
  });
  ground.finish({ grid: 0.3, tint: 0x0b2a78, width: 1 });
  const low = new Part(), high = new Part();
  let i = 0;
  for (let gx = -5; gx <= 5; gx++)
    for (let gz = -4; gz <= 4; gz++) {
      const x = gx * 0.43, z = gz * 0.44;
      if (roads.some((r) => Math.abs(x - r * 1.25) < 0.2 || Math.abs(z - r) < 0.2)) continue;
      i++;
      const c = Math.exp(-(x * x * 0.5 + z * z * 0.7));
      const h = 0.14 + ((i * 0.618) % 1) * 0.35 + c * 1.35 * (0.55 + ((i * 0.37) % 1) * 0.6);
      const p = h > 0.62 ? high : low;
      if (i % 9 === 0) {
        // Pocket park
        for (const [dx, dz] of [[-0.08, -0.08], [0.09, 0.02], [-0.03, 0.1]]) low.add(new THREE.ConeGeometry(0.06, 0.2, 6), [x + dx, 0.12, z + dz]);
        continue;
      }
      p.box(0.29, h, 0.29, [x, h / 2, z]);
      if (h > 0.95) p.box(0.17, 0.2, 0.17, [x, h + 0.1, z]).path([[x, h + 0.2, z], [x, h + 0.42, z]]);
      else if (i % 3 === 0) p.box(0.2, 0.02, 0.12, [x, h + 0.05, z], [0.4, 0, 0]); // solar panel
    }
  low.finish({ grid: 0.1, tint: 0x1545bd, width: 1.1 });
  high.finish({ grid: 0.1, tint: 0x1e5cf0, width: 1.2 });
  const turbines = [[-2.15, -1.7], [2.2, -1.6], [2.1, 1.75]].map(([x, z], n) => {
    const pole = new Part().cyl(0.018, 0.035, 1.3, [x, 0.65, z], undefined, 8).finish({ width: 1 });
    const blades = new Part();
    for (let b = 0; b < 3; b++) {
      const a = (b / 3) * Math.PI * 2;
      const px = Math.cos(a), py = Math.sin(a);
      blades.path([[0, 0, 0], [px * 0.12 - py * 0.05, py * 0.12 + px * 0.05, 0], [px * 0.5, py * 0.5, 0]], true);
    }
    blades.finish({ width: 1.5 });
    blades.group.position.set(x, 1.3, z + 0.05);
    group.add(pole.group, blades.group);
    return { pole, blades, n };
  });
  const sweep = new Part().circle(1, [0, 0, 0], "y", 90).finish({ width: 2 });
  group.add(ground.group, low.group, high.group, sweep.group);
  group.position.y = -0.35;
  return {
    group,
    update(w, s, a, k, t, hot) {
      ground.set(w, s, a);
      const rise = 0.04 + 0.96 * smooth(k, 0.04, 0.4);
      low.group.scale.y = high.group.scale.y = rise;
      low.set(w, s, a, hot * 0.3);
      high.set(w, s, a, hot * 0.5);
      turbines.forEach(({ pole, blades, n }) => {
        pole.set(w, s, a);
        blades.set(w, s, a, 0.4);
        blades.group.rotation.z = t * (1.1 + n * 0.25);
      });
      const q = (t * 0.22) % 1;
      sweep.group.scale.setScalar(0.1 + q * 2.1);
      sweep.group.position.y = 0.02;
      sweep.set(1, 1, a * s * (1 - q), 1);
    },
  };
}
