import { box, tree } from "./models.js";
import { services } from "./services.js";
const ivory = 0xfff5df,
  blue = 0x335576,
  glass = 0x3a7494,
  lit = 0xffdf99,
  red = 0xdf3529;
function window(x, y, z, w = 1.04, h = 1.23) {
  box(x, y, z, w, h, 0.12, glass, 0, 0, 0, lit);
  box(x, y - h / 2, z, w + 0.11, 0.14, 0.22, ivory);
}
function clock(y, z) {
  box(0, y, z, 1.56, 1.56, 0.22, blue);
  box(0, y, z + 0.12, 1.34, 1.34, 0.13, ivory, 1, 0, 0, 0xffde95);
  box(0, y + 0.21, z + 0.22, 0.09, 0.52, 0.09, blue);
  box(0.17, y, z + 0.22, 0.4, 0.09, 0.09, blue);
}
export function civicBuilding(t) {
  const color = services[t].color;
  const floors = t === 11 ? 4 : t === 13 ? 3 : 2;
  const h = 2.66 * floors;
  box(0, 0.01, 0, 9.98, 0.16, 9.98, t === 10 ? 0xedce94 : 0xd3d7d4);
  box(0, h / 2, -0.6, 7.6, h, 6, t === 12 ? red : t === 10 ? 0xffce80 : ivory);
  for (let i = 0; i < floors; i++) {
    const y = 1.47 + i * 2.66;
    for (const sign of [-1, 1]) {
      for (const x of [-3, -1.8, -0.6, 0.6, 1.8, 3]) {
        if (
          sign === 1 &&
          ((t === 12 && !i) || (Math.abs(x) < 1 && (!i || t === 10)))
        )
          continue;
        window(x, y, sign * 3 - 0.6);
      }
      for (const z of [-2.5, -1, 0.5, 1.5]) {
        box(sign * 3.8, y, z, 0.12, 1.25, 0.9, glass, 0, 0, 0, lit);
      }
    }
    box(0, y + 1.09, -0.6, 7.88, 0.25, 6.22, color);
  }
  box(0, h + 0.08, -0.6, 7.98, 0.27, 6.4, ivory);
  if (t !== 12) {
    box(0, 1.25, 2.48, 1.84, 2.4, 0.21, blue);
    box(0, 1.25, 2.63, 0.09, 2.4, 0.08, ivory);
    box(0, 2.54, 2.96, 3, 0.28, 1.42, color);
    box(0, 0.18, 3.29, 3, 0.22, 1.46, ivory);
    tree(-4.03, 3.54, 0.6);
    tree(4.05, 3.54, 0.55);
  }
  if (t === 10) {
    for (const s of [-1, 1])
      box(s * 2, h + 0.78, -0.6, 4.28, 0.32, 6.64, 0xd86627, 0, -s * 0.32);
    box(0, h + 0.91, 2.22, 2.12, 5.88, 1.65, ivory);
    box(0, h + 4.42, 2.2, 3.36, 1.46, 3.36, blue, 3);
    clock(h + 2.65, 3.1);
    return h + 5;
  }
  if (t === 11) {
    box(0, h + 0.28, -0.6, 7.2, 0.22, 5.84, 0x6eb9b1);
    box(0, h + 0.67, -0.6, 3.82, 0.56, 3.82, blue, 2);
    for (const s of [-1, 1]) box(s * 1.25, h + 1, -0.6, 0.26, 0.12, 2, ivory);
    box(0, h + 1, -0.6, 2.5, 0.12, 0.24, ivory);
    for (const side of [-1, 1]) {
      const z = side * 3.28 - 0.6;
      box(0, h, z, 2.66, 2.66, 0.28, ivory);
      box(0, h, z + side * 0.17, 0.63, 2.07, 0.12, color, 0, 0, 0, 0x23dfbc);
      box(0, h, z + side * 0.17, 2.07, 0.63, 0.12, color, 0, 0, 0, 0x23dfbc);
    }
    return h + 1.4;
  }
  if (t === 12) {
    for (const x of [-1.8, 1.8]) {
      box(x, 1.34, 2.51, 3.19, 2.59, 0.24, 0x394254);
      for (let i = 0; i < 6; i++)
        box(x, 2.45 - i * 0.39, 2.66, 2.91, 0.32, 0.08, 0x9fabb3);
    }
    box(0, h + 0.54, 0, 7, 0.56, 3.92, 0x9eaab4);
    box(-2.34, h + 1.76, -1.6, 1.88, 3.38, 1.96, red);
    box(-2.34, h + 3.51, -1.6, 2.28, 0.23, 2.36, ivory);
    box(-2.34, h + 3.86, -1.6, 0.57, 0.53, 0.57, red, 2, 0, 0, 0xff3411);
    // Compact fire engine parked in front of the bays.
    box(0.36, 0.97, 3.74, 4.53, 1.29, 1.65, red);
    box(1.73, 1.76, 3.74, 1.73, 0.73, 1.61, blue);
    box(1.73, 2.2, 3.74, 1.85, 0.18, 1.7, ivory);
    box(1.73, 2.4, 3.74, 0.34, 0.24, 1.27, red, 0, 0, 0, 0xff3026);
    for (const x of [-1.07, 1.86])
      box(x, 0.54, 3.74, 0.85, 0.86, 1.83, 0x293345);
    for (const z of [3.27, 4.21]) box(-0.5, 1.76, z, 2.6, 0.18, 0.16, ivory);
    for (let i = 0; i < 7; i++)
      box(-1.69 + i * 0.39, 1.76, 3.74, 0.11, 0.14, 1, ivory);
    return h + 3.9;
  }
  for (const x of [-3, -1.48, 1.48, 3]) {
    box(x, 2.72, 3.37, 0.53, 5.3, 0.53, ivory, 2);
    box(x, 5.27, 3.37, 0.84, 0.34, 0.84, ivory);
  }
  box(0, 5.56, 3.24, 7.65, 0.39, 1.87, color);
  box(0, h + 0.38, -0.6, 5.99, 0.48, 5.23, blue);
  box(0, h + 1.09, -0.6, 3.29, 1.58, 3.29, ivory, 2);
  box(0, h + 2.1, -0.6, 4.1, 2.3, 4.1, color, 1);
  box(0, h + 3.56, -0.6, 0.14, 1.2, 0.14, blue);
  clock(h - 0.83, 2.61);
  return h + 4;
}
