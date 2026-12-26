import * as T from "three";

const litMaterials = new Map();
export function litMaterial(base, glow) {
  if (!glow) return base;
  if (!litMaterials.has(glow)) {
    const m = base.clone();
    m.emissive.set(glow);
    m.emissiveIntensity = 0;
    litMaterials.set(glow, m);
  }
  return litMaterials.get(glow);
}

const C = (hex) => new T.Color(hex);
function palette(day, dusk, night) {
  const a = C(day),
    b = C(dusk),
    c = C(night);
  return (out, { sunset, dark }) => out.copy(a).lerp(b, sunset).lerp(c, dark);
}
const sky = palette(0x94dafa, 0xff9877, 0x0a1441);
const haze = palette(0xc2eeff, 0xffbe8c, 0x18295b);
const beam = palette(0xfff4df, 0xff9a52, 0x94bfff);
const ambient = palette(0xfffaff, 0xffdcf2, 0x799eff);
const ground = palette(0xffe4f3, 0xd89dad, 0x714a9c);

export function lightLevels(state) {
  const t =
    state.light === "night"
      ? 52
      : state.light === "day"
        ? 0
        : state.light === "dusk"
          ? 27
          : state.phase;
  const edge = Math.min(t, 120 - t);
  const sunset = T.MathUtils.smoothstep(edge, 16, 27);
  const dark = T.MathUtils.smoothstep(edge, 27, 40);
  const lights = T.MathUtils.smoothstep(edge, 23, 36);
  return { sunset, dark, lights };
}
function softTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, a] of [
    [0, 1],
    [0.12, 0.74],
    [0.36, 0.32],
    [0.7, 0.08],
    [1, 0],
  ])
    gradient.addColorStop(r, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
export function cityLights(scene, sun, hemi) {
  const map = softTexture();
  const additive = {
    map,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  };
  const glow = new T.SpriteMaterial({ ...additive, color: 0xffce69 });
  const pool = new T.MeshBasicMaterial({ ...additive, color: 0xffb24f });
  const plane = new T.PlaneGeometry(1, 1);
  const lamps = new T.Group();
  const harbor = new T.Group();
  scene.add(lamps, harbor);
  function halo(group, x, y, z, size) {
    const sprite = new T.Sprite(glow);
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(size);
    group.add(sprite);
  }
  function spill(group, x, y, z, w, d) {
    const light = new T.Mesh(plane, pool);
    light.rotation.x = -Math.PI / 2;
    light.position.set(x, y, z);
    light.scale.set(w, d, 1);
    group.add(light);
  }
  halo(harbor, -30, 15.7, 66, 14);
  halo(harbor, 0, 12, 66, 8);
  for (const x of [-30, 0, 60]) {
    for (const dx of [-5.8, 5.8])
      for (const z of [55.5, 61.5, 67.5]) {
        halo(harbor, x + dx, 1.44, z, 2.8);
        spill(harbor, x + dx * 0.76, 0.05, z, 6, 6);
      }
    spill(harbor, x, -1.81, 75, 8, 22);
  }
  // The star field follows the walking camera, outside the fog.
  const positions = [];
  for (let i = 0; i < 1350; i++) {
    const a = i * 2.39996323,
      y = (i + 0.5) / 1350,
      r = Math.sqrt(1 - y * y);
    positions.push(170 * r * Math.cos(a), 170 * y, 170 * r * Math.sin(a));
  }
  const stars = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(positions, 3),
    ),
    new T.PointsMaterial({
      color: 0xffffef,
      size: 1.55,
      sizeAttenuation: false,
      transparent: true,
      fog: false,
      depthWrite: false,
    }),
  );
  const moon = new T.Sprite(
    new T.SpriteMaterial({
      color: 0xfff5cc,
      transparent: true,
      fog: false,
      depthWrite: false,
      map,
    }),
  );
  moon.position.set(-64, 69, -134);
  moon.scale.setScalar(42);
  const disc = new T.Mesh(
    new T.SphereGeometry(7, 32, 16),
    new T.MeshBasicMaterial({ color: 0xfff5cf, transparent: true, fog: false }),
  );
  disc.position.copy(moon.position);
  stars.add(moon, disc);
  scene.add(stars);
  return {
    streets(roads, links) {
      lamps.clear();
      for (const [x, z] of roads) {
        if (links(x, z).filter(Boolean).length < 3) continue;
        halo(lamps, x * 10 - 3.34, 3.81, z * 10 - 4.3, 4.8);
        spill(lamps, x * 10 - 2.4, 0.27, z * 10 - 2.8, 11, 11);
      }
    },
    update(level, eye, walking, shade) {
      const { dark, sunset, lights } = level;
      sky(scene.background, level);
      if (scene.fog) haze(scene.fog.color, level);
      ambient(hemi.color, level);
      ground(hemi.groundColor, level);
      beam(sun.color, level);
      hemi.intensity = 1.86 - 0.46 * sunset - 0.48 * dark;
      sun.intensity = 2.42 - 0.73 * sunset - 1.03 * dark;
      scene.background.lerp(C(0x778aa0).multiplyScalar(1 - dark * 0.94), shade);
      if (scene.fog) scene.fog.color.lerp(scene.background, shade);
      sun.intensity *= 1 - 0.85 * shade;
      hemi.intensity *= 1 - 0.25 * shade;
      for (const material of litMaterials.values())
        material.emissiveIntensity = lights;
      lamps.visible = harbor.visible = lights > 0;
      glow.opacity = lights * 0.94;
      pool.opacity = lights * 0.56;
      stars.visible = walking && dark > 0 && !shade;
      stars.position.copy(eye.position);
      stars.material.opacity =
        moon.material.opacity =
        disc.material.opacity =
          dark;
    },
  };
}
