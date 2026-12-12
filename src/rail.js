import * as T from "three";
import { box, origin, finish } from "./models.js";

const colors = [0x009f9a, 0xef5345, 0x3777d4, 0x8b5acc, 0xff931c];
const steel = 0x435162,
  concrete = 0xc4ccda,
  white = 0xfffcf4,
  glass = 0x19374d;

export function plan(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  if (dx && dz) return null;
  const length = Math.abs(dx) + Math.abs(dz);
  if (length < 2) return null;
  const x = Math.min(a[0], b[0]),
    z = Math.min(a[1], b[1]);
  const cells = Array.from({ length: length + 1 }, (_, i) => [
    x + (dx ? i : 0),
    z + (dz ? i : 0),
  ]);
  return {
    x,
    z,
    vertical: !!dz,
    length,
    cells,
    price: 2000 + 300 * (length + 1),
  };
}
export function lineAt(lines, x, z) {
  return lines.find((line) => line.cells.some(([i, j]) => x === i && z === j));
}
export function checkLine(line, lines, tiles) {
  if (!line) return "縦か横に2マス以上離して選んでください";
  if (line.x === 4 || line.cells.at(-1)[0] === 4)
    return "駅は川の両岸に設置してください";
  for (const [x, z] of line.cells) {
    if (tiles[[x, z]] > 1) return "建物や公園を避けてください";
    if (lineAt(lines, x, z)) return "ほかの路線とは交差できません";
  }
  return "";
}
export function starter(tiles) {
  for (const z of [-1, 2, -4, -6]) {
    const line = plan([-5, z], [5, z]);
    if (!checkLine(line, [], tiles)) return [{ ...line, id: 1, free: true }];
  }
  return [];
}
export function fares(line, tiles) {
  const nearby = new Set();
  for (const [x, z] of [line.cells[0], line.cells.at(-1)]) {
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const key = [x + i, z + j].join();
        if (tiles[key] >= 2 && tiles[key] <= 4) nearby.add(key);
      }
  }
  return nearby.size * 5;
}

export function carriage(color = colors[0]) {
  box(0, 0.55, 0, 6.6, 0.65, 2.48, steel);
  box(0, 1.87, 0, 6.72, 2.38, 2.7, white);
  box(0, 3.11, 0, 6.6, 0.19, 2.58, concrete);
  box(0, 3.31, 0, 2.8, 0.26, 1.56, 0x91a3b3);
  box(0, 1.35, 0, 6.79, 0.37, 2.75, color);
  for (const s of [-1, 1]) {
    box(s * 3.37, 2.19, 0, 0.08, 1.21, 2.4, glass);
    box(s * 3.38, 1.06, 0, 0.1, 0.41, 2.56, color);
    for (const k of [-1, 1]) {
      box(s * 3.44, 1.09, k * 0.84, 0.07, 0.23, 0.45, white, 0, 0, 0, 0xfff1b5);
      box(k * 2.16, 0.44, s * 1.03, 0.96, 0.8, 0.32, steel);
      box(k * 2.29, 1.86, s * 1.38, 1.04, 2.17, 0.07, concrete);
    }
    for (let j = -2; j <= 2; j++)
      box(j * 1.14, 2.2, s * 1.43, 0.89, 0.95, 0.07, glass, 0, 0, 0, 0xffd68c);
  }
}
function infrastructure(line, color) {
  const end = line.length * 10;
  origin(0, 0);
  box(end / 2, 5.28, 0, end + 10, 0.67, 4.2, concrete);
  box(end / 2, 5.64, 0, end + 10, 0.15, 3.65, steel);
  for (let x = -4.5; x <= end + 4.5; x++)
    box(x, 5.76, 0, 0.36, 0.16, 2.83, 0x967865);
  for (const s of [-1, 1]) {
    box(end / 2, 5.9, s * 0.97, end + 10, 0.2, 0.17, concrete);
    box(end / 2, 5.76, s * 2, end + 10, 0.5, 0.19, white);
  }
  for (let x = 0; x <= end; x += 10) {
    for (const s of [-1, 1]) box(x, 1.49, s * 3.36, 0.74, 6.92, 0.64, concrete);
    box(x, 4.75, 0, 0.95, 0.56, 7.4, concrete);
  }
  for (const x of [0, end]) {
    for (const s of [-1, 1]) {
      box(x, 6.19, s * 3.25, 10, 0.99, 2.5, white);
      box(x, 6.71, s * 2.22, 10, 0.06, 0.28, 0xffbb24);
      for (let k of [-1, 1])
        box(x + k * 3.8, 8.24, s * 3.78, 0.22, 3.34, 0.22, steel);
      box(x, 9.92, s * 3.28, 10.4, 0.34, 3.1, color);
      box(x, 9.68, s * 3.28, 9, 0.14, 0.3, white, 0, 0, 0, 0xffe298);
      box(x, 8.7, s * 4, 4, 0.95, 0.19, steel);
      box(x, 8.7, s * 4.12, 2.8, 0.28, 0.05, white, 0, 0, 0, 0xffffcb);
      box(x, 3.25, s * 4.08, 2.55, 6.5, 1.26, glass);
      box(x, 3.35, s * 4.76, 2.6, 0.29, 0.12, color);
    }
  }
  return finish();
}

// The train waits at both platforms and eases into each stop.
export function trainPosition(line) {
  const travel = line.length * 0.95,
    half = travel + 2;
  const phase = line.clock % (2 * half),
    dir = phase < half ? 1 : -1;
  const u = Math.max(0, (phase % half) - 2) / travel;
  const fraction = (1 - dir * Math.cos(Math.PI * u)) / 2;
  const distance = 2.5 + fraction * (line.length * 10 - 5);
  return {
    distance,
    dir,
    x: line.x * 10 + (line.vertical ? 0 : distance),
    z: line.z * 10 + (line.vertical ? distance : 0),
  };
}

export function railway(scene, enabled) {
  const models = new Map();
  return {
    sync(lines) {
      for (const [line, group] of models)
        if (!lines.includes(line)) {
          scene.remove(group);
          group.traverse((m) => {
            if (m.isInstancedMesh) m.dispose();
          });
          models.delete(line);
        }
      for (const line of lines) {
        line.clock ??= 4 + line.length * 0.14;
        if (!enabled || models.has(line)) continue;
        const color = colors[(line.id - 1) % colors.length];
        const group = new T.Group();
        group.position.set(line.x * 10, 0, line.z * 10);
        group.rotation.y = line.vertical ? -Math.PI / 2 : 0;
        group.add(infrastructure(line, color));
        for (const offset of [-3.55, 3.55]) {
          origin(offset, 0);
          carriage(color);
        }
        const train = finish();
        train.children.forEach((m) => (m.castShadow = false));
        group.add(train);
        group.userData.train = train;
        models.set(line, group);
        scene.add(group);
      }
    },
    step(lines, dt) {
      for (const line of lines) {
        line.clock = (line.clock + dt) % (line.length * 1.9 + 4);
        if (enabled)
          models
            .get(line)
            .userData.train.position.set(trainPosition(line).distance, 6, 0);
      }
    },
  };
}
