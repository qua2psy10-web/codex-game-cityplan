import { box, origin, finish } from "./models";

export const spots = [
  { name: "白波灯台", x: -30 },
  { name: "海辺の観覧車", x: 0 },
  { name: "ヨットハーバー", x: 60 },
];
const red = 0xed4035,
  white = 0xfffaf0,
  navy = 0x274862,
  yellow = 0xffb600;
function pier() {
  for (let i = 0; i < 20; i++)
    box(0, -0.18, 55.4 + i * 0.8, 12, 0.4, 0.76, i % 2 ? 0xd8a567 : 0xe8bd82);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      box(side * 5.8, -0.55, 55.5 + i * 3, 0.32, 3.5, 0.32, navy, 2);
      box(
        side * 5.8,
        1.23,
        55.5 + i * 3,
        0.4,
        0.18,
        0.4,
        white,
        2,
        0,
        0,
        0xffcb69,
      );
    }
    box(side * 5.8, 1, 63, 0.16, 0.16, 16, white);
    box(side * 5.8, 0.55, 63, 0.12, 0.12, 16, white);
  }
  box(0, 1, 70.8, 12, 0.2, 0.15, white);
}
function lighthouse() {
  for (let i = 0; i < 5; i++) {
    const w = 5 - i * 0.44;
    box(0, 1.45 + i * 2.8, 66, w, 2.85, w, i % 2 ? red : white, 2);
    if (i > 0) box(0, 1.5 + i * 2.8, 66 - w / 2, 0.62, 1.2, 0.18, navy);
  }
  box(0, 1.5, 63.55, 1.55, 3, 0.3, navy);
  box(0, 14.2, 66, 5, 0.45, 5, white, 2);
  box(0, 15.7, 66, 2.9, 2.65, 2.9, yellow, 2, 0, 0, 0xffeb96);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    box(
      2.25 * Math.cos(a),
      15,
      66 + 2.25 * Math.sin(a),
      0.14,
      1.26,
      0.14,
      navy,
    );
    box(
      2.25 * Math.cos(a),
      15.6,
      66 + 2.25 * Math.sin(a),
      0.14,
      0.14,
      1.5,
      navy,
      0,
      0,
      -a,
    );
  }
  box(0, 17, 66, 4, 0.35, 4, navy, 2);
  box(0, 18, 66, 4.4, 2, 4.4, red, 3);
  box(0, 19.3, 66, 0.17, 1.7, 0.17, navy);
}
function boats() {
  for (let s of [-1, 1]) {
    const x = s * 9,
      z = 63 + s * 3;
    box(x, -1.38, z, 4.6, 1.4, 10, white);
    box(x, -0.86, z, 4.7, 0.36, 10.1, s > 0 ? red : navy);
    box(x, -0.58, z, 3.6, 0.17, 9, 0xc38e51);
    box(x, 5, z, 0.19, 11, 0.19, navy);
    for (let i = 0; i < 42; i++) {
      const w = 4.6 * (1 - i / 42);
      box(
        x,
        1 + i * 0.215,
        z + w / 2,
        0.13,
        0.23,
        w,
        i > 29 ? (s > 0 ? red : 0x31bced) : white,
      );
      box(x, 1 + i * 0.18, z - w * 0.43 - 0.26, 0.14, 0.2, w * 0.8, white);
    }
  }
}
export function harbor(scene) {
  for (const { x } of spots) {
    origin(x, 0);
    pier();
    if (x < 0) lighthouse();
    else if (x > 0) boats();
    else
      for (let side of [-1, 1])
        for (let z of [64, 68])
          box(side * 2.4, 6, z, 0.68, 13.3, 0.68, navy, 0, side * 0.39);
  }
  scene.add(finish());
  origin(0, 0);
  const n = 12,
    r = 9.5,
    cabins = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = a + Math.PI / n;
    for (let z of [-1, 1]) {
      box(
        (Math.cos(a) * r) / 2,
        (Math.sin(a) * r) / 2,
        z,
        r,
        0.19,
        0.19,
        white,
        0,
        a,
        0,
        0x6adeff,
      );
      box(
        Math.cos(b) * r * Math.cos(Math.PI / n),
        Math.sin(b) * r * Math.cos(Math.PI / n),
        z,
        5,
        0.32,
        0.32,
        red,
        0,
        b + Math.PI / 2,
        0,
        0xff487b,
      );
    }
  }
  box(0, 0, 0, 3, 3, 5, yellow, 1, 0, 0, 0xffeb96);
  const wheel = finish();
  wheel.position.set(0, 12, 66);
  scene.add(wheel);
  for (let i = 0; i < n; i++) {
    const c = [red, yellow, 0x009f94, 0x319eef][i % 4];
    box(0, -1.45, 0, 2.2, 1, 2.2, c);
    box(0, -0.55, 0, 1.98, 1.15, 1.98, navy, 0, 0, 0, 0xffca73);
    box(0, 0.05, 0, 2.25, 0.32, 2.25, c);
    const cabin = finish();
    scene.add(cabin);
    cabins.push(cabin);
  }
  for (const model of [wheel, ...cabins])
    model.children.forEach((m) => (m.castShadow = false));
  return (dt) => {
    wheel.rotation.z += dt * 0.13;
    cabins.forEach((m, i) => {
      const a = (i * 2 * Math.PI) / n + wheel.rotation.z;
      m.position.set(r * Math.cos(a), 12 + r * Math.sin(a), 66);
    });
  };
}
