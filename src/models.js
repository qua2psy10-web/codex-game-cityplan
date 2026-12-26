import { litMaterial } from "./lighting.js";
import * as T from "three";
const geometries = [
  new T.BoxGeometry(),
  new T.DodecahedronGeometry(0.5),
  new T.CylinderGeometry(0.5, 0.5, 1, 12),
  new T.ConeGeometry(0.5, 1, 8),
];
const material = new T.MeshLambertMaterial({ flatShading: true });
const obj = new T.Object3D(),
  white = 0xfffbf1,
  glass = 0x416681,
  wood = 0xa45e36,
  iron = 0x425468;
let batches = {},
  X = 0,
  Z = 0,
  seed = 1;
export function origin(x, z) {
  X = x;
  Z = z;
  seed = (x + 155) * 1973 + (z + 174) * 3911;
}
export function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const choose = (a) => a[Math.floor(rand() * a.length)];
export function box(x, y, z, w, h, d, c, k = 0, rz = 0, ry = 0, glow = 0) {
  obj.position.set(X + x, y, Z + z);
  obj.rotation.set(0, ry, rz);
  obj.scale.set(w, h, d);
  obj.updateMatrix();
  (batches[[k, glow]] ??= []).push([obj.matrix.clone(), new T.Color(c)]);
}
export function finish() {
  const group = new T.Group();
  for (const [key, items] of Object.entries(batches)) {
    const [k, glow] = key.split(",").map(Number);
    const mesh = new T.InstancedMesh(
      geometries[k],
      litMaterial(material, glow),
      items.length,
    );
    items.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  batches = {};
  return group;
}
let climate = { season: "spring" };
export function landscape(value) {
  climate = value;
}
export function grass(c) {
  if (climate.snow) return 0xdfeef9;
  if (climate.season === "autumn") return c === 0xa2d451 ? 0xdcb558 : 0xd6a64b;
  return climate.season === "summer" ? 0x79c345 : c;
}
export function tree(x, z, s = 1, pink = false) {
  const c = climate.snow
    ? choose([0x95baca, 0x82aebe])
    : climate.season === "autumn"
      ? choose([0xe84622, 0xfe9221, 0xffbf23, 0xba3323, 0xf37022])
      : climate.season === "summer"
        ? choose([0x238351, 0x49b533, 0x158564, 0x84c437])
        : pink || Math.abs(x + X + Z) % 4 < 1
          ? choose([0xff91b8, 0xffb8d0])
          : choose([0x82be30, 0x52aa48, 0xb2d32b, 0x61ae22, 0x369a47]);
  box(x, 1.4 * s, z, 0.43 * s, 2.8 * s, 0.43 * s, wood, 2);
  if (!pink && rand() < 0.23) {
    for (let i = 0; i < 3; i++)
      box(
        x,
        (2.1 + i) * s,
        z,
        (3.6 - i * 0.6) * s,
        3.1 * s,
        (3.6 - i * 0.6) * s,
        climate.snow && i ? 0xf4fbff : i ? 0x40974b : 0x247553,
        3,
      );
  } else {
    if (climate.snow)
      box(x, 4.1 * s, z, s * 3.53, s * 2.6, s * 3.45, 0xf9ffff, 1, 0.34);
    box(x, 3.4 * s, z, s * 3.6, s * 3.7, s * 3.5, c, 1, 0.34);
    for (let i of [-1, 1])
      box(
        x + i * s,
        2.8 * s,
        z + i * 0.52 * s,
        2.35 * s,
        2.4 * s,
        s * 2.5,
        c,
        1,
        i * 0.4,
      );
  }
}
function flowers(x, z) {
  box(x, 0.36, z, 2.6, 0.8, 1.1, 0x57a732, 1);
  let c = choose([0xff5884, 0xffce22, white]);
  for (let i = 0; i < 7; i++)
    box(
      x + rand() * 1.8 - 0.9,
      0.68 + rand() * 0.23,
      z + rand() * 0.6 - 0.3,
      0.29,
      0.3,
      0.32,
      c,
      1,
    );
}
function windows(h, width = 5.9) {
  for (let i of [-1, 1]) {
    // Stable occupancy per pane, independent of the terrain generator.
    for (let pane = 0; pane < 4; pane++) {
      const offset = (pane - 1.5) * width * 0.2025;
      const seed = X * 3 + Z * 7 + Math.round(h * 10) + pane * 13 + i;
      const tint = (n) =>
        Math.abs(n) % 7 < 2 ? 0 : Math.abs(n) % 3 === 0 ? 0xffca73 : 0xffe6ac;
      box(
        offset,
        h,
        (i * width) / 2,
        width * 0.2025,
        1.55,
        0.13,
        glass,
        0,
        0,
        0,
        tint(seed),
      );
      box(
        (i * width) / 2,
        h,
        offset,
        0.13,
        1.55,
        width * 0.2025,
        glass,
        0,
        0,
        0,
        tint(seed + 4),
      );
    }
    for (let j of [-1, 0, 1]) {
      box(j * width * 0.21, h, (i * width) / 2, 0.16, 1.63, 0.18, white);
      box((i * width) / 2, h, j * width * 0.21, 0.18, 1.63, 0.16, white);
    }
  }
}
export function building(type) {
  box(
    0,
    0,
    0,
    9.95,
    0.14,
    9.95,
    type === 2 || type === 5 ? grass(0xa9d754) : 0xe2dad0,
  );
  if (type === 5) {
    box(0, 0.09, 0, 2, 0.08, 10, 0xf8da9f);
    box(0, 0.1, 0, 10, 0.08, 2, 0xf8da9f);
    tree(-2.7, -2.5, 1.15, true);
    tree(3, -3, 0.93);
    tree(-3, 3, 0.8);
    flowers(-2.4, 1.5);
    flowers(3, -1.5);
    box(2.8, 0.55, 2.4, 2.7, 0.24, 0.9, wood);
    box(2.8, 1, 2, 2.7, 0.68, 0.16, wood);
    for (let i of [2, 3.6]) box(i, 0.28, 2.4, 0.2, 0.56, 0.76, iron);
    return;
  }
  if (type === 2) {
    let roof = choose([0xe85626, 0xfe7930, 0xcf4834, 0x437599, 0xf07730]);
    if (climate.snow) roof = 0xf5fcff;
    box(
      0,
      2.42,
      0,
      5.9,
      4.8,
      5.9,
      choose([white, 0xffe1bd, 0xffefce, 0xfffaf4]),
    );
    windows(1.44);
    windows(3.79);
    box(0, 1.28, 3, 1.45, 2.55, 0.28, wood);
    box(0.47, 1.2, 3.17, 0.16, 0.16, 0.15, 0xffbd22);
    box(0, 2.69, 3.27, 4.9, 0.19, 1, white);
    for (let i = -5; i <= 5; i++)
      box(i * 0.46, 3.09, 3.74, 0.07, 0.8, 0.07, iron);
    box(0, 3.46, 3.74, 4.8, 0.09, 0.1, wood);
    for (let i of [-1, 1]) {
      box(i * 1.69, 5.45, 0, 3.98, 0.36, 7, roof, 0, -i * 0.5);
      for (let j = -6; j <= 6; j++)
        box(i * 1.69, 5.64, j * 0.54, 3.98, 0.1, 0.095, roof, 0, -i * 0.5);
    }
    for (let i = 0; i < 12; i++)
      box(0, 4.82 + i * 0.13, 0, 5.9 - i * 0.475, 0.15, 5.89, white);
    box(0, 6.43, 0, 0.32, 0.32, 7.08, roof);
    box(0, 0.08, 4, 1.8, 0.13, 2, 0xeadabc);
    tree(-3.65, 2.7, 0.68);
    flowers(2.9, 4);
    flowers(-2.7, 4);
    box(4, 0.52, -0.4, 1.1, 1.05, 7.4, 0x78b332);
    return 6.1;
  } else {
    const n = type === 3 ? 2 : 4 + Math.floor(rand() * 3),
      h = n * 2.82;
    const wall = choose([white, 0xffdead, 0xe7eef1, 0xfff1df]);
    box(0, h / 2, 0, 7, h, 7, wall);
    for (let i = 0; i < n; i++) {
      windows(i * 2.82 + 1.44, 7);
      box(0, i * 2.82 + 0.28, 0, 7.27, 0.32, 7.3, white);
      if (i && type === 4) {
        box(0, i * 2.82 + 0.24, 3.84, 7.15, 0.28, 1.25, white);
        box(0, i * 2.82 + 0.81, 4.4, 7.16, 0.9, 0.12, 0xc3d7de);
      }
    }
    box(0, h, 0, 7.4, 0.3, 7.4, white);
    box(
      0,
      h + 0.16,
      0,
      6.8,
      climate.snow ? 0.33 : 0.05,
      6.8,
      climate.snow ? 0xfaffff : 0x9398a3,
    );
    box(-1, h + 0.71, -1, 3, 1.1, 2.7, white);
    for (let i = 0; i < 2; i++) {
      box(1.8, h + 0.45, i * 1.7 - 1, 1.3, 0.65, 1.3, white);
      box(1.8, h + 0.8, i * 1.7 - 1, 1, 0.09, 1, iron, 2);
    }
    if (type === 3) {
      const c = choose([0xe53632, 0xf49515, 0x00957b, 0xf25148]);
      box(0, 1.4, 3.55, 6.4, 2.34, 0.16, 0xffbb4b, 0, 0, 0, 0xffbc52);
      for (let i = -3; i <= 3; i++) box(i, 1.43, 3.67, 0.11, 2.6, 0.1, wood);
      for (let i = -5; i <= 5; i++) {
        box(i * 0.64, 2.89, 4, 0.64, 0.24, 1.74, i % 2 ? c : white, 0, 0, 0);
        box(i * 0.64, 2.57, 4.8, 0.64, 0.54, 0.15, i % 2 ? c : white);
      }
      flowers(-2.8, 4.5);
    }
    tree(-4, -3, 0.72);
    tree(4, 2, 0.7);
    return h;
  }
}
export function road(links, bridge = false) {
  box(0, -0.1, 0, 10, 0.26, 10, climate.wet ? 0x384b63 : 0x646a78);
  const count = links.filter(Boolean).length;
  for (let a = 0; a < 4; a++) {
    let r = (a * Math.PI) / 2,
      s = Math.round(Math.sin(r)),
      c = Math.round(Math.cos(r));
    let part = (x, z, w, d, y = 0.05, h = 0.03, col = white) =>
      box(c * x + s * z, y, c * z - s * x, w, h, d, col, 0, 0, r);
    if (links[a]) {
      part(0, 4, 0.14, 1.65);
      if (count > 2)
        for (let j = -4; j <= 4; j++) part(j * 0.78, 3.38, 0.43, 1.22);
      else part(0, 1.33, 0.14, 1.55);
    } else {
      part(0, 4.34, 10, 1.32, 0.11, 0.22, 0xd2d1cc);
      part(0, 3.41, 10, 0.11);
      if (bridge) {
        for (let i = -5; i <= 5; i += 2) part(i, 4.55, 0.21, 0.23, 0.85, 1.7);
        part(0, 4.55, 10, 0.26, 1.63, 0.24);
        part(0, 4.55, 10, 0.16, 0.72, 0.14);
        if (c !== 0) {
          part(0, 4.55, 10, 0.26, 3.8, 0.26);
          for (let j = -4; j < 5; j += 2)
            box(
              j,
              2.56,
              c * 4.55,
              3.35,
              0.24,
              0.24,
              white,
              0,
              (j % 4 === 0 ? 1 : -1) * 0.91,
            );
        }
      }
    }
    part(4.35, 4.35, 1.3, 1.3, 0.11, 0.23, 0xd2d1cc);
  }
  if (count >= 3) {
    box(-4.3, 2, -4.3, 0.15, 4, 0.15, iron);
    box(-3.85, 4, -4.3, 1.1, 0.17, 0.2, iron);
    box(-3.34, 3.96, -4.3, 0.75, 0.27, 0.43, iron);
    box(-3.34, 3.8, -4.3, 0.7, 0.13, 0.4, white, 0, 0, 0, 0xffecaa);
  }
}
export function car(c) {
  box(0, 0.69, 0, 1.8, 0.79, 3.58, c);
  box(0, 1.29, -0.11, 1.61, 0.76, 2.29, glass);
  box(0, 1.71, -0.11, 1.68, 0.17, 2.35, c);
  for (let i of [-1, 1]) {
    box(0, 1.28, i * 0.93, 1.7, 0.8, 0.12, c);
    for (let j of [-1, 1]) {
      box(i * 0.87, 0.44, j * 1.12, 0.31, 0.74, 0.7, 0x283543, 2, Math.PI / 2);
      box(
        i * 0.55,
        0.79,
        j * 1.8,
        0.44,
        0.25,
        0.05,
        j === 1 ? white : 0xe43226,
        0,
        0,
        0,
        j === 1 ? 0xfff6ce : 0xff2915,
      );
    }
  }
}
