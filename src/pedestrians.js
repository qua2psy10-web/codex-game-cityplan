import * as T from "three";

// One draw call for the crowd, including moving arms, legs and accessories.
export function pedestrians(scene) {
  const material = new T.MeshLambertMaterial();
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), material, 80 * 24);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.count = 0;
  const umbrellas = new T.InstancedMesh(
    new T.ConeGeometry(1.18, 0.62, 10),
    material,
    80,
  );
  umbrellas.frustumCulled = false;
  scene.add(mesh, umbrellas);
  const root = new T.Object3D(),
    part = new T.Object3D(),
    matrix = new T.Matrix4(),
    color = new T.Color();
  let count = 0;
  function box(x, y, z, w, h, d, tint, angle = 0) {
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    part.rotation.x = angle;
    part.updateMatrix();
    matrix.multiplyMatrices(root.matrix, part.matrix);
    mesh.setMatrixAt(count, matrix);
    mesh.setColorAt(count++, color.setHex(tint));
  }
  return (people, dark, walking, at, wet) => {
    umbrellas.count = 0;
    count = 0;
    material.color.setScalar(1 + 1.55 * dark);
    for (const p of people) {
      if (!p.visible) continue;
      const skin = [0xffce9b, 0xe99969, 0xb97452, 0xffd4ad][p.id % 4];
      const hair = [0x38293a, 0x713e27, 0x302636, 0x432517, 0xa35734][p.id % 5];
      const trousers = p.id % 3 ? 0x21395d : 0x835044;
      const size = (p.child ? 0.75 : 1) * (walking ? 1 : 1.17);
      const base =
        at(Math.round(p.x / 10), Math.round(p.z / 10)) === 1 ? 0.22 : 0.09;
      const bob = Math.abs(p.step) * 0.09;
      root.position.set(p.x, base, p.z);
      root.rotation.y = p.angle;
      root.scale.setScalar(size);
      root.updateMatrix();
      if (wet) {
        box(0.42, 1.9 + bob, 0.45, 0.06, 1.95, 0.06, 0x394661);
        part.position.set(0.42, 2.8 + bob, 0.45);
        part.rotation.set(0, 0, 0);
        part.scale.setScalar(1);
        part.updateMatrix();
        umbrellas.setMatrixAt(
          umbrellas.count,
          matrix.multiplyMatrices(root.matrix, part.matrix),
        );
        umbrellas.setColorAt(
          umbrellas.count++,
          color.setHex(
            [0xff4946, 0x15bfee, 0xffc51b, 0xbb62fb, 0x00cb9b][p.id % 5],
          ),
        );
      }
      box(0, 0.98 + bob, 0, 0.72, 0.83, 0.47, p.color);
      if (p.yukata) {
        const obi = p.id % 2 ? 0xffbb24 : 0xe42d52;
        box(0, 0.58 + bob, 0, 0.76, 0.68, 0.54, p.color);
        box(0, 0.94 + bob, 0, 0.8, 0.23, 0.58, obi);
        box(0, 0.96 + bob, -0.34, 0.47, 0.31, 0.18, obi);
        for (const side of [-1, 1])
          box(side * 0.48, 0.98 + bob, 0, 0.29, 0.67, 0.46, p.color);
      }
      box(0, 1.71 + bob, 0, 0.87, 0.78, 0.79, skin);
      box(0, 2.07 + bob, -0.045, 0.95, 0.27, 0.91, hair);
      box(0, 1.78 + bob, -0.35, 0.93, p.id % 3 === 1 ? 0.93 : 0.53, 0.29, hair);
      box(-0.24, 1.94 + bob, 0.39, 0.46, 0.17, 0.09, hair);
      if (p.child || p.id % 6 === 0) {
        box(0, 2.2 + bob, 0, 1, 0.22, 0.95, p.color);
        box(0, 2.12 + bob, 0.51, 1, 0.085, 0.43, p.color);
      }
      if (p.child || p.activity === "stroll") {
        box(0, 1 + bob, -0.33, 0.61, 0.64, 0.31, 0xdf4937);
        box(0, 0.89 + bob, -0.51, 0.49, 0.29, 0.1, 0xff805b);
      }
      for (const side of [-1, 1]) {
        const a = side * p.step;
        box(side * 0.19, 1.7 + bob, 0.405, 0.075, 0.13, 0.045, 0x2b2430);
        box(
          side * 0.18,
          0.38 + bob,
          Math.sin(a) * 0.29,
          0.28,
          0.61,
          0.31,
          trousers,
          -a,
        );
        box(
          side * 0.18,
          0.1 + bob,
          Math.sin(a) * 0.54 + 0.06,
          0.31,
          0.18,
          0.47,
          0xfff8ed,
          -a,
        );
        box(
          side * 0.46,
          1.06 + bob,
          -Math.sin(a) * 0.26,
          0.2,
          0.55,
          0.26,
          p.color,
          a,
        );
        box(
          side * 0.46,
          0.76 + bob,
          -Math.sin(a) * 0.5,
          0.19,
          0.21,
          0.23,
          skin,
        );
      }
      if (
        p.activity === "shop" ||
        p.activity === "work" ||
        p.activity === "station"
      ) {
        box(
          0.56,
          0.56 + bob,
          -Math.sin(p.step) * 0.5,
          0.28,
          0.43,
          0.57,
          p.activity === "shop" ? 0xffcb5c : 0x55372e,
        );
      }
    }
    umbrellas.instanceMatrix.needsUpdate = true;
    if (umbrellas.instanceColor) umbrellas.instanceColor.needsUpdate = true;
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
}
