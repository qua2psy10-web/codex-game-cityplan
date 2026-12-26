import { festivals, showFireworks, sparks } from "./festival";
import { signal } from "./traffic";
import { services } from "./services";
import { lineAt, trainPosition } from "./rail";
// A small Canvas 2D renderer for browsers without WebGL 2.
// Match the orthographic camera so that building and picking use the same grid.
export function drawMap(
  ctx,
  {
    time,
    weather,
    people,
    lines,
    startStation,
    level,
    at,
    links,
    focus,
    span,
    yaw,
    avatar,
    flow,
    marker,
    walking,
    spots,
  },
) {
  const { width: w, height: h } = ctx.canvas;
  const scale = h / span,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    tilt = 110 / Math.hypot(110, 154);
  const project = (x, z) => [
    (c * (x - focus.x) - s * (z - focus.z)) * scale + w / 2,
    (s * (x - focus.x) + c * (z - focus.z)) * scale * tilt + h / 2,
  ];
  const rect = (x, y, a, b, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, a, b);
  };
  const circle = (x, y, r, color) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  };
  ctx.resetTransform();
  rect(0, 0, w, h, "#3cbfd1");
  ctx.setTransform(
    scale * c,
    scale * s * tilt,
    -scale * s,
    scale * c * tilt,
    ...project(0, 0),
  );
  const objects = [];
  for (let x = -10; x <= 10; x++)
    for (let z = -10; z <= 5; z++) {
      const t = at(x, z);
      if (x === 4 && !t) continue;
      const X = x * 10,
        Z = z * 10;
      rect(
        X - 5,
        Z - 5,
        10.1,
        10.1,
        t === 1
          ? weather.wet
            ? "#324865"
            : "#646e7e"
          : t === 3 || t === 4
            ? "#ddd9c6"
            : weather.snow
              ? "#e4f3ff"
              : weather.season === "autumn"
                ? "#d5ac52"
                : (x + z) % 2
                  ? "#9aca61"
                  : "#a6d36b",
      );
      if (t === 1) {
        const [down, right, up, left] = links(x, z);
        for (const k of [-4, 0, 4]) {
          if (up || down) rect(X - 0.11, Z + k - 1, 0.22, 2, "white");
          if (left || right) rect(X + k - 1, Z - 0.11, 2, 0.22, "white");
        }
      } else if (!lineAt(lines, x, z)) objects.push([...project(X, Z), t]);
    }
  for (const n of flow.nodes.values()) {
    if (n.junction)
      for (const axis of [0, 1]) {
        const color = { green: "#13ffa2", red: "#ff3321", amber: "#ffab00" }[
          signal(n, axis, flow.time)
        ];
        const x = n.x * 10 + (axis ? 4 : -4),
          z = n.z * 10 - 4;
        circle(x, z, 1, "#243346");
        circle(x, z, 0.7, color);
      }
    if (n.stop)
      circle(
        n.x * 10 + (n.route ? 0 : 4),
        n.z * 10 + (n.route ? 4 : 0),
        0.9,
        "#ffbc20",
      );
  }
  for (const c of flow.cars) {
    ctx.save();
    ctx.translate(c.x, c.z);
    ctx.rotate(-c.angle);
    if (level.lights)
      rect(-1, c.half, 2, 4, "rgba(255,238,128," + level.lights * 0.46 + ")");
    rect(-1, -c.half, 2, c.half * 2, c.color);
    rect(-0.9, c.half - 1.3, 1.8, 0.65, "#283957");
    if (c.bus) rect(-0.8, -1.7, 1.6, 2.3, "white");
    ctx.restore();
  }
  for (const line of lines) {
    const { distance } = trainPosition(line);
    ctx.save();
    ctx.translate(line.x * 10, line.z * 10);
    if (line.vertical) ctx.rotate(Math.PI / 2);
    const end = line.length * 10;
    rect(-5, -2, end + 10, 4, "#455361");
    for (const s of [-1, 1]) {
      rect(-5, s, end + 10, 0.35, "#c2c9ca");
      for (const u of [0, end]) rect(u - 5, s * 3.5 - 1.5, 10, 3, "#03bba3");
    }
    for (const k of [-3.55, 3.55]) {
      rect(distance + k - 3.3, -1.7, 6.6, 3.4, "white");
      rect(distance + k - 2.6, -0.9, 5.2, 1.8, "#24bebb");
    }
    ctx.restore();
  }
  if (startStation)
    rect(startStation[0] * 10 - 5, startStation[1] * 10 - 5, 10, 10, "#ffbf26");
  const theme = "#" + festivals[weather.season][3].toString(16);
  rect(20.5, 55, 19, 21, weather.snow ? "#ebf6ff" : "#c78950");
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = 30 + 6.5 * side,
        z = 60 + i * 6;
      if (weather.season === "summer" || i === 1) {
        rect(x - 2, z - 2, 4, 4, theme);
        for (let j = -1; j <= 1; j++) rect(x - 2, z + j, 4, 0.38, "white");
      } else circle(x, z, 2.5, theme);
      circle(
        30 + side * 2.6,
        z + Math.sin(time + i),
        0.8,
        i === 1 ? "#ffd02f" : "#339cbb",
      );
    }
  }
  if (weather.season === "winter") circle(30, 74, 2.5, "#0db18b");
  for (const { x } of spots) {
    rect(x - 6, 55, 12, 16, "#dca76d");
    objects.push([...project(x, 66), x < 0 ? 6 : x === 0 ? 7 : 8]);
  }

  if (marker.visible)
    rect(
      marker.position.x - 5 * marker.scale.x,
      marker.position.z - 5 * marker.scale.z,
      10 * marker.scale.x,
      10 * marker.scale.z,
      "#" + marker.material.color.getHexString() + "77",
    );
  if (walking)
    objects.push([...project(avatar.position.x, avatar.position.z), 9]);
  for (const [x, y, t] of objects.sort((a, b) => a[1] - b[1])) {
    if (
      x < -15 * scale ||
      x > w + 15 * scale ||
      y < -10 * scale ||
      y > h + 20 * scale
    )
      continue;
    ctx.setTransform(scale, 0, 0, scale, x, y);
    const blue = "#446481",
      white = "#fff9e7",
      red = "#e65038";
    rect(-3, 0, 6, 0.85, "#33553744");
    if (services[t]) {
      const { color, symbol } = services[t];
      const tint = "#" + color.toString(16).padStart(6, "0");
      rect(-3.6, -6.8, 7.2, 6.8, white);
      rect(-3.9, -7.1, 7.8, 0.82, tint);
      rect(-2.8, -1.6, 5.6, 1.6, blue);
      ctx.fillStyle = tint;
      ctx.textAlign = "center";
      ctx.font = "bold 4px sans-serif";
      ctx.fillText(symbol, 0, -2.25);
    } else if (t === 0 || t === 5) {
      for (const k of t ? [-2, 2] : [0]) {
        rect(k - 0.3, -3, 0.6, 3, "#895939");
        circle(k, -3, 1.9, t ? "#268356" : "#60aa38");
        circle(
          k - 0.4,
          -3.7,
          1.45,
          weather.snow
            ? "#f5fbff"
            : weather.season === "autumn"
              ? k
                ? "#df5322"
                : "#ffab28"
              : t && weather.season === "spring"
                ? "#ffaad0"
                : "#7ac843",
        );
      }
    } else if (t <= 4) {
      const n = t === 4 ? 4 : 2;
      rect(-3, -n * 2, 6, n * 2, white);
      rect(2, -n * 2, 1, n * 2, "#ddd0b7");
      for (let i = 0; i < n; i++) rect(-2.5, -1.7 - i * 2, 4.8, 1, blue);
      if (t === 2) {
        ctx.beginPath();
        ctx.moveTo(-3.7, -4);
        ctx.lineTo(0, -6);
        ctx.lineTo(3.7, -4);
        ctx.fillStyle = weather.snow ? "#f5fcff" : red;
        ctx.fill();
      }
      if (t === 3)
        for (let i = 0; i < 7; i++)
          rect(i - 3.5, -2, 1, 1, i % 2 ? white : red);
    } else if (t === 6) {
      for (let i = 0; i < 5; i++)
        rect(-1.8, -i * 2 - 2, 3.6, 2, i % 2 ? red : white);
      circle(0, -11, 1.7, red);
    } else if (t === 7) {
      rect(-0.45, -7, 0.9, 7, blue);
      ctx.beginPath();
      ctx.arc(0, -6, 5, 0, Math.PI * 2);
      ctx.strokeStyle = white;
      ctx.lineWidth = 0.45;
      ctx.stroke();
      for (let i = 0; i < 12; i++)
        circle(
          5 * Math.cos((i * Math.PI) / 6),
          -6 + 5 * Math.sin((i * Math.PI) / 6),
          0.8,
          i % 2 ? red : blue,
        );
    } else if (t === 8) {
      rect(-3, -1, 6, 1, blue);
      for (let i = 0; i < 12; i++)
        rect(-0.4, -2 - i * 0.52, 4 - i * 0.31, 0.57, white);
    } else if (t === 9) {
      circle(0, 0, 1.45, white);
      circle(0, 0, 1.14, red);
      rect(-0.6, 0.8, 1.2, 0.8, blue);
    }
  }

  ctx.resetTransform();
  const { sunset, dark, lights } = level;
  ctx.globalAlpha = sunset * 0.28 * (1 - dark);
  rect(0, 0, w, h, "#f56834");
  ctx.globalAlpha = dark * 0.72;
  rect(0, 0, w, h, "#061346");
  ctx.globalAlpha = 1;
  for (const p of people) {
    if (!p.visible) continue;
    const [x, y] = project(p.x, p.z);
    const r = Math.max(1.9, scale * (p.child ? 0.38 : 0.54));
    circle(x, y, r * 1.12, "#243344");
    circle(x, y, r, "#" + p.color.toString(16).padStart(6, "0"));
    circle(x, y - r * 0.95, r * 0.73, "#ffcf98");
    if (weather.wet)
      circle(
        x,
        y - r * 1.6,
        r * 1.85,
        ["#ffc42a", "#ef4664", "#23bbed"][p.id % 3],
      );
  }
  if (lights) {
    for (const side of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const [x, y] = project(30 + side * 4.3, 56 + i * 1.65);
        circle(x, y, scale * 0.35, i % 2 ? theme : "#ffe17e");
      }
  }
  if (showFireworks(weather.season, dark)) {
    sparks(time, (x, y, z, color, r) => {
      const [u, v] = project(30 + (x - 30) * 0.36, 72 + (z - 106) * 0.1);
      circle(
        u,
        v - y * scale * 0.32,
        Math.max(0.35, r * scale * 0.6),
        "#" + color.toString(16),
      );
    });
  }
  if (!lights) return;
  for (const line of lines) {
    const { x, z } = trainPosition(line);
    const [a, b] = project(x, z);
    circle(a, b, scale * 1.55, "#ffdd74");
  }
  ctx.globalAlpha = lights;
  for (const [x, y, t] of objects) {
    ctx.setTransform(scale, 0, 0, scale, x, y);
    if (services[t]) rect(-2.7, -1.55, 5.4, 1.4, "#ffda81");
    if (t >= 2 && t <= 4) {
      for (let j = 0; j < (t === 4 ? 4 : 2); j++)
        for (let i = 0; i < 4; i++)
          if ((i + 2 * j + t) % 5 !== 0)
            rect(-2.5 + i * 1.2, -1.7 - j * 2, 1, 0.88, "#ffda81");
    } else if (t === 6) circle(0, -11, 1.5, "#fff892");
    else if (t === 7)
      for (let i = 0; i < 12; i++)
        circle(
          5 * Math.cos((i * Math.PI) / 6),
          -6 + 5 * Math.sin((i * Math.PI) / 6),
          0.72,
          i % 2 ? "#ff6ba4" : "#68e8ff",
        );
    else if (t === 9) circle(0, 0, 1.1, "#ff6633");
  }
  ctx.resetTransform();
  for (let x = -10; x <= 10; x++)
    for (let z = -10; z <= 5; z++) {
      if (at(x, z) !== 1 || links(x, z).filter(Boolean).length < 3) continue;
      const [a, b] = project(x * 10 - 3, z * 10 - 3);
      const g = ctx.createRadialGradient(a, b, 0, a, b, 5 * scale);
      g.addColorStop(0, "#fff9ab");
      g.addColorStop(0.2, "#ffb83188");
      g.addColorStop(1, "#ffb83100");
      circle(a, b, 5 * scale, g);
    }
  ctx.globalAlpha = 1;
}
