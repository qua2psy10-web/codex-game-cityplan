import * as T from "three";
import { box, origin, finish } from "./models";
import { cellAt, cellPos } from "./home";
const oak = 0xb77346,
  cream = 0xfff2d4,
  green = 0x32867a,
  ink = 0x263d52,
  coral = 0xf76b48;
function furnish(item) {
  const b = box;
  if (item === "sofa") {
    b(0, 0.42, 0, 2.7, 0.55, 1.65, green);
    b(0, 0.97, -0.68, 2.7, 1.38, 0.42, 0x27726a);
    for (const i of [-1, 1]) {
      b(i * 0.53, 0.76, 0.12, 1.01, 0.3, 1.27, 0x71cab2);
      b(i * 1.19, 0.84, 0, 0.33, 0.68, 1.7, green);
      b(
        i * 0.61,
        1.23,
        -0.26,
        0.63,
        0.67,
        0.29,
        i === 1 ? 0xffbb36 : cream,
        0,
        i * 0.17,
      );
    }
  } else if (item === "table") {
    b(0, 0.85, 0, 2.3, 0.2, 1.65, oak);
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        b(i * 0.92, 0.42, j * 0.59, 0.14, 0.84, 0.14, ink);
    b(-0.4, 1, 0, 0.8, 0.12, 1, cream, 0, 0, 0.24);
    b(0.51, 1.14, 0.12, 0.38, 0.42, 0.38, coral, 2);
    b(0.51, 1.36, 0.12, 0.29, 0.02, 0.29, 0x7f3926, 2);
  } else if (item === "bed") {
    b(0, 0.28, 0, 2.23, 0.54, 2.8, oak);
    b(0, 0.68, -1.34, 2.28, 1.23, 0.14, oak);
    b(0, 0.65, 0, 2.19, 0.36, 2.69, cream);
    b(0, 0.95, -0.86, 1.61, 0.31, 0.65, 0xfff9ef);
    b(0, 0.84, 0.48, 2.26, 0.32, 1.84, 0x579fd7);
    b(0, 1.02, -0.23, 2.26, 0.12, 0.38, 0xb3e5ff);
  } else if (item === "shelf") {
    for (const i of [-1, 1]) b(i * 1.08, 1.33, -0.75, 0.17, 2.66, 1, oak);
    for (let j = 0; j < 4; j++) {
      b(0, 0.12 + j * 0.82, -0.75, 2.2, 0.16, 1, oak);
      if (j < 3)
        for (let i = 0; i < 7; i++) {
          const h = 0.42 + ((i + j) % 3) * 0.095;
          b(
            -0.82 + i * 0.27,
            0.21 + j * 0.82 + h / 2,
            -0.69,
            0.24,
            h,
            0.64,
            [green, cream, coral, 0xffac30, ink][(j + i) % 5],
          );
        }
    }
  } else if (item === "plant") {
    b(0, 0.45, 0, 1.12, 0.9, 1.12, 0xe47c51, 2);
    b(0, 0.81, 0, 1.25, 0.23, 1.25, cream, 2);
    b(0, 1.38, 0, 0.16, 1.28, 0.16, oak);
    for (let i = 0; i < 7; i++)
      b(
        0.46 * Math.sin(i * 4),
        1.53 + i * 0.14,
        0.42 * Math.cos(i * 4),
        1,
        0.88,
        0.92,
        [0x4aa157, 0x68c45c, 0x268567][i % 3],
        1,
        i,
      );
  } else if (item === "lamp") {
    b(0, 0.13, 0, 1.15, 0.23, 1.15, ink, 2);
    b(0, 1.28, 0, 0.11, 2.52, 0.11, oak, 2);
    b(0, 2.23, 0, 1.36, 0.95, 1.36, 0xffd87b, 2, 0, 0, 0xffaf40);
    b(0, 1.76, 0, 1.37, 0.13, 1.37, cream, 2);
  } else if (item === "tv") {
    b(0, 0.36, 0, 2.68, 0.68, 0.87, oak);
    b(0, 0.39, 0.44, 2.45, 0.42, 0.05, ink);
    b(0, 1.47, 0, 2.48, 1.42, 0.2, ink);
    b(0, 1.47, 0.12, 2.24, 1.19, 0.05, 0x498db3);
    b(0.55, 1.67, 0.16, 0.54, 0.54, 0.08, 0xffdb85, 1);
    b(-0.38, 1.16, 0.16, 1.4, 0.5, 0.08, 0x245874, 1);
  }
}
function shell() {
  origin(0, 0);
  box(0, -0.32, 0, 12.5, 0.54, 9.5, oak);
  for (let i = 0; i < 15; i++)
    box(
      0,
      -0.04,
      -4.2 + i * 0.6,
      12,
      0.08,
      0.58,
      [0xf2be83, 0xe5ad74, 0xf4c790][i % 3],
    );
  box(-6.12, 2.12, 0, 0.23, 4.38, 9.5, 0x80c5bd);
  box(0, 2.12, -4.63, 12.3, 4.38, 0.23, cream);
  box(-6.12, 4.36, 0, 0.32, 0.14, 9.5, oak);
  box(0, 4.36, -4.63, 12.45, 0.14, 0.32, oak);
  box(0, 2.55, -4.46, 5.6, 2.84, 0.13, oak);
  box(0, 2.55, -4.36, 5.3, 2.56, 0.09, 0xa3e5ff, 0, 0, 0, 0x1d3262);
  for (let i = -2; i <= 2; i++) {
    const h = 0.35 + Math.abs(i) * 0.22;
    box(i, 1.31 + h / 2, -4.28, 0.95, h, 0.07, 0x5b9bab);
  }
  for (const x of [-1.2, 1.2]) box(x, 2.55, -4.2, 0.11, 2.62, 0.09, cream);
  box(0, 1.13, -4.26, 6, 0.21, 0.63, oak);
  for (const i of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      box(
        i * (2.34 + j * 0.21),
        2.55,
        -4.12,
        0.25,
        3,
        0.17,
        j % 2 ? 0xda6741 : 0xff9261,
      );
    box(-5.96, 2.75, i * 1.32, 0.12, 1.75, 1.65, oak);
    box(-5.87, 2.75, i * 1.32, 0.08, 1.52, 1.42, cream);
    box(-5.78, 2.78, i * 1.32, 0.12, 0.94, 0.94, i > 0 ? coral : green, 1);
  }
  box(0, 0.024, 0.6, 6.1, 0.04, 4.44, 0xffecd5);
  box(0, 0.05, 0.6, 5.83, 0.035, 4.18, 0xc25438);
  for (let i = -2; i <= 2; i++)
    box(i * 1.1, 0.08, 0.6, 0.9, 0.02, 0.9, 0xf8ae60, 0, 0, 0.785);
  return finish();
}
export function roomView(renderer, avatar) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const sun = new T.DirectionalLight(0xfff3d4, 2.04),
    fill = new T.HemisphereLight(0xfff8e9, 0xffd5c0, 1.83);
  sun.position.set(4, 10, 6);
  const person = avatar.clone();
  person.visible = true;
  const items = new T.Group();
  scene.add(shell(), items, sun, fill, person);
  scene.background = new T.Color();
  cam.position.set(7.4, 14, 19);
  cam.lookAt(0, 1.25, 0);
  cam.updateMatrixWorld();
  let prev, scale;
  const ray = new T.Raycaster(),
    floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function point(x, z) {
    if (!renderer)
      return [innerWidth / 2 + x * scale, innerHeight / 2 + z * scale];
    const p = new T.Vector3(x, 0.1, z).project(cam);
    return [((1 + p.x) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2];
  }
  function hit(e) {
    if (!renderer)
      return cellAt(
        (e.clientX - innerWidth / 2) / scale,
        (e.clientY - innerHeight / 2) / scale,
      );
    ray.setFromCamera(
      {
        x: (2 * e.clientX) / innerWidth - 1,
        y: 1 - (2 * e.clientY) / innerHeight,
      },
      cam,
    );
    const p = ray.ray.intersectPlane(floor, new T.Vector3());
    return p ? cellAt(p.x, p.z) : -1;
  }
  function draw(layout, ctx, level, pos, angle) {
    const w = innerWidth,
      h = innerHeight;
    scale = Math.min(w / 14, (h - 125) / 10);
    if (!renderer) {
      ctx.resetTransform();
      ctx.fillStyle = level.dark > 0.5 ? "#26324d" : "#e3f2ed";
      ctx.fillRect(0, 0, w, h);
      ctx.setTransform(scale, 0, 0, scale, w / 2, h / 2);
      floorPlan(ctx, layout, pos);
      ctx.resetTransform();
      return;
    }
    const span = Math.max((12 * h) / (h - 125), (16 * h) / w);
    cam.top = span / 2;
    cam.bottom = -cam.top;
    cam.right = (cam.top * w) / h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    if (prev !== layout.join()) {
      prev = layout.join();
      for (const g of items.children) g.children.forEach((m) => m.dispose());
      items.clear();
      layout.forEach((item, i) => {
        if (!item) return;
        const { x, z } = cellPos(i);
        origin(0, 0);
        furnish(item);
        const group = finish();
        group.position.set(x, 0.09, z);
        if (i >= 8) group.rotation.y = Math.PI;
        else if (i === 4) group.rotation.y = Math.PI / 2;
        else if (i === 7) group.rotation.y = -Math.PI / 2;
        items.add(group);
      });
    }
    person.position.set(pos.x, 0.1, pos.z);
    person.rotation.y = angle;
    scene.background.set(0xdfeee9).lerp(new T.Color(0x26354b), level.dark);
    sun.intensity = 2.04 - level.dark * 0.93;
    renderer.render(scene, cam);
  }
  return { draw, point, hit };
}
function floorPlan(ctx, layout, pos) {
  const rect = (x, y, w, h, c, r = 0.07) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
    ctx.fill();
  };
  const white = "#fff6de",
    dark = "#334356",
    wood = "#9a5431",
    leaf = "#258272";
  rect(0, 0.24, 12.6, 9.65, "#713d29");
  rect(0, 0, 12.6, 9.6, "#ad6745");
  for (let i = 0; i < 15; i++)
    rect(0, -4.2 + i * 0.6, 12, 0.58, i % 2 ? "#efba7f" : "#f8cd9d", 0);
  rect(0, -4.6, 6, 0.45, "#9bdaec");
  for (let i = -1; i <= 1; i++) rect(1.5 * i, -4.6, 0.1, 0.45, white);
  rect(0, 0.6, 6, 4.4, white);
  rect(0, 0.6, 5.75, 4.15, "#d26244");
  for (let i = -2; i <= 2; i++) rect(i * 1.12, 0.6, 0.83, 0.83, "#ffc97e", 0.4);
  layout.forEach((item, i) => {
    if (!item) return;
    const { x, z } = cellPos(i);
    ctx.save();
    ctx.translate(x, z);
    if (i >= 8) ctx.rotate(Math.PI);
    else if (i === 4 || i === 7)
      ctx.rotate(i === 4 ? -Math.PI / 2 : Math.PI / 2);
    rect(0, 0.16, 2.47, 1.84, "#46232138", 0.27);
    if (item === "sofa") {
      rect(0, 0, 2.75, 1.86, leaf, 0.28);
      for (const d of [-1, 1]) {
        rect(d * 0.52, 0.16, 1, 1.24, "#88d2bb", 0.16);
        rect(d * 0.68, -0.35, 0.58, 0.56, d > 0 ? white : "#ffb431");
      }
    } else if (item === "bed") {
      rect(0, 0, 2.3, 2.8, wood);
      rect(0, 0, 2.13, 2.57, white);
      rect(0, -0.79, 1.6, 0.58, "#fff");
      rect(0, 0.47, 2.22, 1.7, "#589dd3");
      rect(0, -0.17, 2.25, 0.38, "#a8dbfc");
    } else if (item === "lamp" || item === "plant") {
      rect(0, 0, 1.48, 1.48, white, 0.74);
      if (item === "lamp") rect(0, 0, 1.24, 1.24, "#ffbd31", 0.62);
      else
        for (let j = 0; j < 8; j++)
          rect(
            0.53 * Math.sin(j * 2.4),
            0.53 * Math.cos(j * 2.4),
            0.85,
            0.83,
            j % 2 ? leaf : "#74bd54",
            0.42,
          );
    } else if (item === "tv") {
      rect(0, 0, 2.6, 1.2, wood);
      rect(0, 0, 2.45, 1.11, dark);
      rect(0, 0, 2.21, 0.9, "#70afce");
    } else if (item === "shelf") {
      rect(0, 0, 2.58, 1.28, wood);
      for (let j = 0; j < 8; j++)
        rect(
          (j - 3.5) * 0.29,
          0,
          0.24,
          0.98,
          [white, leaf, dark, "#ff7a53"][j % 4],
        );
    } else {
      rect(0, 0, 2.36, 1.74, wood);
      rect(-0.43, 0, 0.81, 0.92, white);
      rect(0.62, 0, 0.48, 0.48, "#f66", 0.24);
    }
    ctx.restore();
  });
  rect(pos.x, pos.z + 0.14, 1.22, 0.74, "#ffaa35", 0.22);
  rect(pos.x, pos.z, 1, 0.99, "#e33b35", 0.49);
  rect(pos.x, pos.z - 0.43, 0.82, 0.26, "#b52f29");
}
