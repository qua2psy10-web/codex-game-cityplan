import * as T from "three";
import { box, car, origin, finish } from "./models";
import { signal } from "./traffic";

function bus() {
  const teal = 0x00b6ac,
    cream = 0xfff8e3,
    glass = 0x214465;
  box(0, 1.31, 0, 2.18, 2.1, 6.3, cream);
  box(0, 1.72, 0, 2.22, 1.03, 6.34, glass);
  box(0, 0.85, 0, 2.24, 0.43, 6.37, teal);
  box(0, 2.44, 0, 2.28, 0.24, 6.46, teal);
  box(0, 2.62, -0.5, 1.6, 0.2, 2.4, cream);
  box(0, 2.12, 3.18, 1.25, 0.23, 0.06, 0xffbd23, 0, 0, 0, 0xffaa21);
  for (const side of [-1, 1]) {
    for (const z of [-3, -1.5, 0, 1.5, 3])
      box(side * 1.11, 1.77, z, 0.07, 1.15, 0.12, cream);
    for (const end of [-1, 1]) {
      box(
        side * 1.04,
        0.49,
        end * 1.96,
        0.32,
        0.94,
        0.94,
        0x243449,
        2,
        Math.PI / 2,
      );
      const lamp = end > 0 ? 0xfff6ce : 0xff2915;
      box(side * 0.77, 0.77, end * 3.2, 0.4, 0.26, 0.08, lamp, 0, 0, 0, lamp);
    }
  }
}
export function streetFurniture(n) {
  if (n.stop) {
    for (const i of [-1, 1]) {
      const x = n.route ? 0 : i * 4.18,
        z = n.route ? i * 4.18 : 0;
      box(x, 1.5, z, 0.14, 3, 0.14, 0x26506a);
      box(
        x,
        2.8,
        z,
        1.22,
        1.22,
        1.22,
        0xffbd16,
        2,
        Math.PI / 2,
        n.route ? 0 : Math.PI / 2,
      );
      box(
        x,
        1.84,
        z,
        n.route ? 0.93 : 0.17,
        0.7,
        n.route ? 0.17 : 0.93,
        0xfff6df,
      );
    }
  }
  if (n.junction)
    for (const i of [-1, 1]) {
      box(i * 4.15, 1.84, -i * 4.15, 0.18, 3.68, 0.18, 0x314459);
      box(i * 4.15, 3.63, -i * 4.15, 1.16, 0.96, 1.16, 0x243346);
    }
}
const bulb = new T.SphereGeometry(0.43, 10, 8);
const lamps = {};
for (const [key, color] of Object.entries({
  red: 0xff3029,
  amber: 0xffb122,
  green: 0x00ff99,
}))
  lamps[key] = new T.MeshBasicMaterial({ color });
const beam = new T.PlaneGeometry(4.6, 6);
const pixels = new Uint8Array(64 * 64 * 4);
for (let y = 0; y < 64; y++)
  for (let x = 0; x < 64; x++) {
    const t = y / 64;
    const intensity = Math.max(0, 1 - Math.abs(x - 32) / (32 - 16 * t));
    pixels.set(
      [255, 255, 255, Math.round(255 * t * intensity)],
      (y * 64 + x) * 4,
    );
  }
const gradient = new T.DataTexture(pixels, 64, 64);
gradient.needsUpdate = true;
const pool = new T.MeshBasicMaterial({
  map: gradient,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  color: 0xffedb2,
});
export function trafficView(scene) {
  const models = new Map(),
    lights = [];
  let previous;
  return (flow, level) => {
    if (previous !== flow) {
      previous = flow;
      for (const l of lights) scene.remove(l.mesh);
      lights.length = 0;
      for (const n of flow.nodes.values())
        if (n.junction)
          for (const i of [-1, 1])
            for (const axis of [0, 1]) {
              const mesh = new T.Mesh(bulb, lamps.red);
              mesh.position.set(
                n.x * 10 + i * (axis ? 4.71 : 4.15),
                3.8,
                n.z * 10 - i * (axis ? 4.15 : 4.71),
              );
              scene.add(mesh);
              lights.push({ mesh, n, axis });
            }
    }
    for (const l of lights)
      l.mesh.material = lamps[signal(l.n, l.axis, flow.time)];
    for (const [c, m] of models)
      if (!flow.cars.includes(c)) {
        scene.remove(m);
        m.children.forEach((child) => child.dispose?.());
        models.delete(c);
      }
    pool.opacity = level.lights * 0.82;
    for (const c of flow.cars) {
      if (!models.has(c)) {
        origin(0, 0);
        if (c.bus) bus();
        else car(parseInt(c.color.slice(1), 16));
        const m = finish();
        m.children.forEach((child) => (child.castShadow = false));
        const light = new T.Mesh(beam, pool);
        light.rotation.x = -Math.PI / 2;
        light.position.set(0, 0.048, c.half + 3);
        m.add(light);
        scene.add(m);
        models.set(c, m);
      }
      const m = models.get(c);
      m.position.set(c.x, 0.065, c.z);
      m.rotation.y = c.angle;
    }
  };
}
