import * as T from "three";
import { box, origin, finish, tree } from "./models";
import { pedestrians } from "./pedestrians";

export const festivals = {
  spring: ["桜のお花見", "桜並木と三色だんご", "day", 0xff77a7],
  summer: ["みなと花火大会", "夜店と海上花火", "night", 0xff492d],
  autumn: ["紅葉まつり", "紅葉と焼きいもの屋台", "dusk", 0xff8c1a],
  winter: ["星灯りのクリスマス", "光の並木と大きなツリー", "night", 0x22c6dc],
};
const gold = 0xffcb55;
const palette = [0xff4867, 0x55eaff, 0xffca39, 0xb38aff, 0x54ffc0];
function grounds(season) {
  origin(30, 65);
  const theme = festivals[season][3],
    winter = season === "winter";
  for (let i = -10; i <= 10; i++)
    box(
      0,
      -0.17,
      i + 0.5,
      19,
      0.38,
      0.98,
      winter ? 0xdcecfb : i % 2 ? 0xbb815c : 0xd3986a,
    );
  for (const side of [-1, 1]) {
    box(9.25 * side, 0.65, 0.5, 0.2, 1.3, 21, 0x325275);
    for (let j = 0; j < 3; j++) {
      const x = side * 6.6,
        z = j * 6 - 5;
      const c = j === 1 ? 0x17998c : theme;
      if (season === "summer" || j === 1) {
        box(x, 0.65, z, 3, 1.3, 4, c);
        box(x, 1.35, z, 3.35, 0.2, 4.35, 0xffcc7f);
        for (const end of [-1, 1])
          box(x + side, 2, z + end * 1.9, 0.15, 3.7, 0.15, 0x713d32);
        for (let k = -3; k <= 3; k++) {
          box(x, 3.7, z + k * 0.67, 4, 0.38, 0.68, k % 2 ? 0xfff1d1 : c);
          box(
            x - side * 1.85,
            3.28,
            z + k * 0.67,
            0.24,
            0.53,
            0.66,
            k % 2 ? c : 0xfff1d1,
          );
          for (let d = 0; d < 3; d++)
            box(
              x - side * (0.36 + d * 0.4),
              1.63,
              z + k * 0.49,
              0.39,
              0.38,
              0.39,
              season === "spring"
                ? [0xff91b3, 0xfff6cf, 0x82d457][d]
                : season === "autumn"
                  ? 0x963554
                  : gold,
              1,
            );
        }
      } else if (!winter) tree(x, z, 1.55, true);
      else
        for (let k = 0; k < 3; k++)
          box(x, 1.7 + k * 1.2, z, 4 - k, 3.8, 4 - k, 0x137675, 3);
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const tint = winter ? palette[k % 5] : gold;
        box(
          x + 2 * Math.sin(a),
          winter ? 2.6 + 0.58 * Math.cos(3 * a) : 0.42,
          z + 2 * Math.cos(a),
          0.32,
          0.4,
          0.32,
          tint,
          1,
          0,
          0,
          tint,
        );
      }
    }
    for (const z of [-7, 8]) box(side * 4.3, 2.7, z, 0.18, 5.4, 0.18, 0x593746);
  }
  for (const z of [-7, 8]) {
    for (let i = -5; i <= 5; i++) {
      const y = 4.65 + i * i * 0.026,
        c = i % 2 ? theme : 0xffd778;
      box(i * 0.86, y, z, 0.91, 0.07, 0.08, 0x503d48);
      box(i * 0.86, y - 0.49, z, 0.59, 0.82, 0.59, c, 2, 0, 0, c);
      box(i * 0.86, y - 0.92, z, 0.36, 0.1, 0.36, 0x452d45);
    }
  }
  if (winter) {
    for (let j = 0; j < 4; j++)
      box(0, 2.6 + j * 1.8, 9, 7 - j * 1.35, 5, 7 - j * 1.35, 0x127862, 3);
    for (let k = 0; k < 110; k++) {
      const r = 3.3 - k * 0.026,
        c = palette[k % 5];
      box(
        r * Math.sin(k * 0.35),
        1 + k * 0.077,
        9 + r * Math.cos(k * 0.35),
        0.27,
        0.27,
        0.27,
        c,
        1,
        0,
        0,
        c,
      );
    }
    for (let i = 0; i < 4; i++)
      box(0, 10.4, 9, 0.32, 2.25, 0.32, gold, 0, (i * Math.PI) / 4, 0, gold);
  }
  const group = finish();
  group.children.forEach((m) => (m.castShadow = false));
  return group;
}
export const showFireworks = (season, dark) =>
  season === "summer" && dark > 0.4;
export const burstPeriod = 1.85;
// One shared ballistic pattern for both renderers. Each launch is followed by a fading shell.
export function sparks(time, emit) {
  const index = Math.floor(time / burstPeriod);
  for (let k = index - 1; k <= index; k++) {
    const t = time - k * burstPeriod,
      x = 30 + [-13, 10, 0, 16, -7][(k + 5) % 5],
      y = 24 + 3 * Math.abs(k % 3);
    const tint = palette[(k + 5) % 5];
    if (t < 1) {
      for (let j = 0; j < 16; j++)
        emit(x, y * (t - j * 0.012), 106, gold, 0.25 - j * 0.012);
      continue;
    }
    for (let i = 0; i < 112; i++) {
      const v = (i + 0.5) / 56 - 1,
        r = Math.sqrt(1 - v * v),
        a = i * 2.39996;
      for (let j = 0; j < 4; j++) {
        const age = t - 1 - j * 0.048;
        if (age < 0 || age > 2.3) continue;
        const d = (1 - Math.exp(-age * 2.1)) * (i % 4 === 0 ? 8 : 16);
        emit(
          x + d * r * Math.cos(a),
          y + d * v - 3 * age * age,
          106 + d * r * Math.sin(a),
          i % 4 === 0 ? gold : tint,
          (0.57 - 0.112 * j) * (1 - age / 2.3),
        );
      }
    }
  }
}
export function festivalView(scene) {
  let old, model;
  const draw = pedestrians(scene);
  const crowd = Array.from({ length: 14 }, (_, id) => ({
    id,
    visible: true,
    child: id % 5 === 0,
    color: palette[id % 5],
  }));
  const sparksMesh = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicMaterial({ fog: false }),
    1000,
  );
  sparksMesh.frustumCulled = false;
  scene.add(sparksMesh);
  const m = new T.Matrix4(),
    c = new T.Color();
  function emit(x, y, z, color, r) {
    sparksMesh.setMatrixAt(
      sparksMesh.count,
      m.makeScale(r, r, r).setPosition(x, y, z),
    );
    sparksMesh.setColorAt(sparksMesh.count++, c.setHex(color));
  }
  return (weather, level, time) => {
    if (old !== weather.landscape) {
      if (model) {
        scene.remove(model);
        model.children.forEach((m) => m.dispose());
      }
      model = grounds(weather.season);
      scene.add(model);
      old = weather.landscape;
    }
    for (const p of crowd) {
      const t = time * 0.47 + p.id * 4;
      p.x = 30 + (p.id % 2 ? 1 : -1) * (2.4 + 0.75 * Math.cos(t));
      p.z = 57 + (p.id >> 1) * 2.6 + Math.sin(t);
      p.yukata = weather.season === "summer";
      p.angle = t + 0.6;
      p.step = 0.45 * Math.sin(4 * t);
    }
    draw(crowd, level.dark, true, () => 0, weather.wet);
    sparksMesh.visible = showFireworks(weather.season, level.dark);
    if (!sparksMesh.visible) return;
    sparksMesh.count = 0;
    sparks(time, emit);
    sparksMesh.instanceMatrix.needsUpdate = true;
    if (sparksMesh.instanceColor) sparksMesh.instanceColor.needsUpdate = true;
  };
}
