import * as T from "three";
import { signal } from "./traffic.js";

// Screen-space precipitation keeps the particle budget independent of zoom.
export function precipitation(canvas) {
  const ctx = canvas.getContext("2d");
  const particles = Array.from({ length: 1400 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  return ({ sky, season, wet, shade }, time, lite) => {
    const w = innerWidth,
      h = innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    if (lite && shade) {
      ctx.fillStyle = "rgba(43,66,99," + shade * 0.48 + ")";
      ctx.fillRect(0, 0, w, h);
    }
    const snow = sky === "snow",
      storm = sky === "storm";
    const leaves = season === "autumn";
    if (!wet && !snow && !leaves && season !== "spring") return;
    const count = Math.min(
      particles.length,
      Math.ceil((w * h) / (storm ? 650 : wet ? 1250 : snow ? 2350 : 14000)),
    );
    const t = time % 100000;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const [a, b, c, d] = particles[i];
      const speed = wet ? 560 + c * 410 : snow ? 34 + c * 55 : 24 + c * 26;
      const fall = t * speed;
      const y = ((b * (h + 48) + fall) % (h + 48)) - 24;
      const drift = wet
        ? -fall * (storm ? 0.28 : 0.14)
        : t * (18 + 35 * c) + Math.sin(d * 30 + t * 1.6) * 14;
      const x = ((((a * w + drift) % (w + 64)) + w + 64) % (w + 64)) - 32;
      if (wet) {
        ctx.moveTo(x, y);
        ctx.lineTo(x - (storm ? 0.28 : 0.14) * (9 + c * 13), y + 9 + c * 13);
      } else {
        ctx.fillStyle = snow
          ? "#ffffffd9"
          : leaves
            ? d > 0.5
              ? "#ffb225df"
              : "#e54823dc"
            : d > 0.5
              ? "#ffaccadf"
              : "#ffe0eddf";
        ctx.beginPath();
        const r = snow ? 1 + 2 * c : 2 + 2 * c;
        ctx.ellipse(
          x,
          y,
          r,
          snow ? r : r * (0.23 + 0.39 * Math.abs(Math.sin(t * 3 + d * 40))),
          t * 2 + d * 10,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    if (wet) {
      ctx.strokeStyle = "#d9efff73";
      ctx.lineWidth = storm ? 1.35 : 1;
      ctx.stroke();
    }
    if (storm && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const pulse = Math.max(0, 1 - Math.abs((t % 11) - 5) * 2.6);
      if (pulse) {
        ctx.fillStyle = "rgba(220,231,255," + pulse * 0.23 + ")";
        ctx.fillRect(0, 0, w, h);
        ctx.beginPath();
        ctx.moveTo(w * 0.68, 0);
        for (let i = 1; i <= 15; i++)
          ctx.lineTo(
            w * 0.68 + h * (Math.sin(i * 45.4) * 0.014 - i * 0.005),
            i * h * 0.017,
          );
        ctx.strokeStyle = "rgba(241,250,255," + pulse * 0.92 + ")";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
  };
}

export function atmosphere(scene) {
  const clouds = new T.Group();
  const stone = new T.DodecahedronGeometry(1, 1);
  const cotton = new T.MeshLambertMaterial({ fog: false });
  for (let i = 0; i < 10; i++) {
    const group = new T.Group();
    for (let j = -3; j <= 3; j++) {
      const puff = new T.Mesh(stone, cotton);
      const height = (4 - Math.abs(j)) * (2 + (i % 3));
      puff.scale.set(9, height, 9);
      puff.position.set(j * 6, height * 0.52, Math.sin(j * 7) * 4);
      group.add(puff);
    }
    group.rotation.y = i * 0.628;
    group.position.set(
      Math.sin(i * 0.628) * 130,
      24 + 12 * (i % 3),
      Math.cos(i * 0.628) * 130,
    );
    clouds.add(group);
  }
  scene.add(clouds);
  const texture = document.createElement("canvas");
  texture.width = 64;
  texture.height = 128;
  const ctx = texture.getContext("2d");
  for (let j = 0; j < 128; j++) {
    const width = 6 + Math.random() * 25;
    const g = ctx.createLinearGradient(32 - width, 0, 32 + width, 0);
    g.addColorStop(0, "#fff0");
    g.addColorStop(0.5, "white");
    g.addColorStop(1, "#fff0");
    ctx.fillStyle = g;
    ctx.globalAlpha =
      (0.3 + 0.7 * Math.random()) * Math.sin((j * Math.PI) / 128);
    ctx.fillRect(0, j, 64, 1);
  }
  const glints = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(texture),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    21 * 16 * 3,
  );
  glints.frustumCulled = false;
  scene.add(glints);
  const tint = new T.Color(),
    part = new T.Object3D();
  part.rotation.x = -Math.PI / 2;
  return (weather, level, eye, streetView, time, flow) => {
    clouds.visible =
      streetView && (weather.season === "summer" || weather.shade > 0);
    clouds.position.copy(eye.position);
    clouds.rotation.y = time * 0.005;
    cotton.color.setScalar(1 - weather.shade * 0.7);
    glints.visible = weather.wet;
    if (!weather.wet) return;
    glints.count = 0;
    function reflect(x, z, color, width, length) {
      part.position.set(x, 0.082, z);
      part.scale.set(width, length, 1);
      part.updateMatrix();
      glints.setMatrixAt(glints.count, part.matrix);
      glints.setColorAt(glints.count++, tint.setHex(color));
    }
    for (const n of flow.nodes.values())
      if (n.junction) {
        const x = n.x * 10,
          z = n.z * 10;
        for (const i of [-1, 1]) {
          const light = signal(n, i === 1 ? 1 : 0, flow.time);
          reflect(
            x + i * 2.8,
            z - i * 1.35,
            { red: 0xff2820, green: 0x00ffc9, amber: 0xffae13 }[light],
            2.7,
            6,
          );
        }
        reflect(x - 1.6, z - 1.1, 0xffde92, 3.6, 7);
      }
    glints.material.opacity = 0.32 + 0.65 * level.lights;
    glints.instanceMatrix.needsUpdate = true;
    if (glints.instanceColor) glints.instanceColor.needsUpdate = true;
  };
}
