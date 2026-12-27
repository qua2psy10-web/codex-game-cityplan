import {
  starterRoom,
  cellPos,
  routeTo,
  canPlace,
  chooseHouse,
  furniture,
} from "./home";
import { roomView } from "./room";
import { festivals, festivalView } from "./festival";
import { soundscape } from "./audio";
import { climate, calendar, seasons, skies, symbols } from "./climate";
import { atmosphere, precipitation } from "./atmosphere";
import { grass, landscape } from "./models";
import { streets, advanceTraffic, period } from "./traffic";
import { streetFurniture, trafficView } from "./traffic-view";
import { services, kinds, coverage } from "./services";
import { civicBuilding } from "./civic-models";
import { residents, advance, conversation, network } from "./residents";
import { pedestrians } from "./pedestrians";
import {
  railway,
  carriage,
  plan,
  lineAt,
  checkLine,
  starter,
  fares,
  trainPosition,
} from "./rail";
import { cityLights, lightLevels } from "./lighting";
import { drawMap } from "./map";
import { harbor, spots } from "./harbor";
import "./style.css";
import * as T from "three";
import {
  createIcons,
  Trophy,
  Building2,
  Pencil,
  Coins,
  Users,
  Smile,
  Sun,
  Moon,
  Sunset,
  Pause,
  Play,
  FastForward,
  Settings,
  Plus,
  Minus,
  RotateCw,
  Footprints,
  House,
  PartyPopper,
  VolumeX,
  Volume2,
  MousePointer2,
} from "lucide";
import { box, tree, origin, finish, rand, road, building } from "./models";
const $ = (s) => document.querySelector(s),
  canvas = $("#world"),
  dialog = $("dialog");
const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
const renderer = gl
  ? new T.WebGLRenderer({ canvas, context: gl, alpha: true })
  : null;
const map = renderer ? null : canvas.getContext("2d");
const debug = gl?.getExtension("WEBGL_debug_renderer_info");
const software =
  debug &&
  /swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
if (renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
} else {
  document.body.classList.add("lite");
}
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 600),
  eye = new T.PerspectiveCamera(62, 1, 0.08, 290);
const V = T.Vector3,
  sun = new T.DirectionalLight(0xfff4df, 2.42);
sun.position.set(-48, 104, 58);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -112,
  right: 112,
  top: 112,
  bottom: -112,
  far: 260,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.045;
sun.shadow.bias = -0.00018;
const hemi = new T.HemisphereLight(0xfffaff, 0xffe4f3, 1.86);
scene.add(sun, hemi);
const names = [
    "選択",
    "道路",
    "住宅",
    "商業",
    "オフィス",
    "公園",
    "撤去",
    "鉄道",
    "公共",
  ],
  cost = [0, 100, 800, 1200, 2000, 500, 0];
const icons = {};
function modelIcon(i) {
  let icon = '<i data-lucide="mouse-pointer-2"></i>';
  if (i && renderer) {
    origin(0, 0);
    if (i === 1) road([true, false, true, false]);
    else if (i === 7) carriage();
    else if (i >= 8) civicBuilding(i === 8 ? 13 : i);
    else if (i === 6) {
      const yellow = 0xffad00;
      for (let k of [-2, 2]) box(k, 1, 0, 1.6, 2, 6, 0x34383f);
      box(0, 2.55, 0, 5.8, 1.8, 6, yellow);
      box(0, 4.6, -1, 5, 2.5, 3.5, 0x394c58);
      box(0, 6, -1, 5.3, 0.48, 4, yellow);
      box(0, 1, 3.6, 7, 2.2, 0.6, yellow);
      box(0, 0.2, 4, 7, 0.4, 1, 0x535557);
    } else building(i);
    let model = finish();
    scene.add(model);
    let size = i === 4 ? 12 : i === 7 ? 5 : i >= 8 ? 9 : 8;
    let camera = new T.OrthographicCamera(
      -size * 1.21,
      size * 1.21,
      size,
      -size,
      0.1,
      100,
    );
    camera.position.set(18, 18, 30);
    camera.lookAt(0, i === 4 ? 6 : i === 1 ? 0 : i >= 8 ? 4.6 : 2.4, 0);
    renderer.setSize(220, 180, false);
    renderer.render(scene, camera);
    icons[i] = canvas.toDataURL();
    icon = '<img draggable="false" src="' + icons[i] + '">';
    scene.remove(model);
    model.children.forEach((m) => m.dispose());
  }
  if (i && !renderer)
    icon =
      '<span class="symbol">' +
      ["", "▥", "⌂", "▤", "▦", "♣", "×", "🚆", "🏛"][i] +
      "</span>";
  return icon;
}
const tools = names.map((n, i) => {
  const b = document.createElement("button");
  b.innerHTML = modelIcon(i) + n;
  if (i === 8) {
    b.title = "公共施設";
    b.id = "public";
  }
  b.onclick = () => (i === 8 ? publicMenu() : i === 7 ? railMenu() : select(i));
  $("nav").append(b);
  return b;
});
$("nav").append(tools[6]);
for (const t of kinds) {
  names[t] = services[t].name;
  cost[t] = services[t].price;
  if (renderer && t !== 13) modelIcon(t);
}
icons[13] = icons[8];
$("#walk i").dataset.lucide = "footprints";
createIcons({
  icons: {
    Trophy,
    Building2,
    Pencil,
    Coins,
    Users,
    Smile,
    Sun,
    Moon,
    Sunset,
    Pause,
    Play,
    FastForward,
    Settings,
    Plus,
    Minus,
    RotateCw,
    Footprints,
    House,
    PartyPopper,
    VolumeX,
    Volume2,
    MousePointer2,
  },
});
scene.background = new T.Color(0x94dafa);
const key = "minato-v1";
function initial() {
  const tiles = {};
  for (let x = -5; x <= 3; x++)
    for (let z = -5; z <= 4; z++) {
      if ([-4, -1, 2].includes(x) || [-4, -1, 2].includes(z)) tiles[[x, z]] = 1;
      else if (x >= -4 && z >= -4 && z < 4) tiles[[x, z]] = 2;
    }
  for (let x = 3; x <= 7; x++) tiles[[x, 2]] = 1;
  for (const p of [
    [-3, -3],
    [0, -3],
    [1, -3],
    [-5, 0],
    [3, 0],
  ])
    tiles[p] = 4;
  for (const p of [
    [-3, 0],
    [-2, 0],
    [0, 0],
    [1, 0],
    [-2, 3],
  ])
    tiles[p] = 3;
  for (const p of [
    [0, 3],
    [1, 3],
    [0, 4],
    [1, 4],
    [-3, -2],
    [3, 1],
    [-5, 1],
  ])
    tiles[p] = 5;
  return { tiles, name: "みなと市", money: 48500, pop: 680, day: 0 };
}
let state = initial();
try {
  state = JSON.parse(localStorage.getItem(key)) || state;
} catch {}
state.lines ??= starter(state.tiles);
state.nextLine ??= state.lines.length + 1;
const trains = railway(scene, !!renderer);
const railIncome = () =>
  state.lines.reduce((sum, line) => sum + fares(line, state.tiles), 0);
state.light ??= "auto";
state.phase ??= 8;
state.lifeTime ??= 0;
state.season ??= "auto";
state.weather ??= "auto";
let tour = null;
let weather = climate(state);
const sound = soundscape();
state.volume ??= 55;
state.stamps ??= [];
let enabled = false;
const festivalScene = renderer ? festivalView(scene) : null;
function endTour() {
  if (!tour) return;
  tour = null;
  updateWeather();
  switchMode(state.light);
}
function openFestival() {
  show(
    "<h2>港の四季</h2><p>桟橋の先まで歩いて、四季のスタンプを集めよう。　" +
      state.stamps.length +
      " / 4</p>" +
      Object.entries(festivals)
        .map(
          ([key, [name, description, , color]]) =>
            `<button class="outing" data-tour="${key}" style="--tint:#${color.toString(16)}"><span>${seasons[key]}</span><div>${name}<small>${description}</small></div>${state.stamps.includes(key) ? "✓" : "›"}</button>`,
        )
        .join("") +
      '<p class="tourNote">選んだ季節と時間帯で散歩します。俯瞰に戻ると元の設定に戻ります。</p>',
  );
  document.querySelectorAll("[data-tour]").forEach(
    (b) =>
      (b.onclick = () => {
        dialog.close();
        if (riding) leaveTrain();
        if (!walking) walk();
        tour = b.dataset.tour;
        updateWeather();
        for (const button of document.querySelectorAll("#lighting button"))
          button.setAttribute(
            "aria-pressed",
            String(button.dataset.mode === festivals[tour][2]),
          );
        avatar.position.set(30, 0, 61.7);
        angle = Math.PI;
        pitch = tour === "summer" ? -0.24 : -0.08;
        avatar.rotation.y = angle;
        if (!speed) setSpeed(1);
        move(0);
      }),
  );
}
$("#festival").onclick = openFestival;
function openSound() {
  show(
    `<h2>環境音</h2><p>海辺の波、雨と雷、小鳥、電車、花火の音が、場所や天気に合わせて変わります。</p><label>音量　<output>${state.volume}%</output><input id="volume" type="range" min="0" max="100" value="${state.volume}"></label><button id="toggleSound">${enabled ? "消音にする" : "音を出す"}</button><small>次にゲームを開いたときは消音で始まります。</small>`,
  );
  $("#volume").oninput = (e) => {
    state.volume = +e.target.value;
    $("output").textContent = state.volume + "%";
    save();
  };
  $("#toggleSound").onclick = async () => {
    if (!enabled) {
      try {
        await sound.start();
      } catch {
        $("#toggleSound").textContent = "音声を再生できませんでした";
        return;
      }
      if (!state.volume) {
        state.volume = 55;
        save();
      }
    } else sound.mute();
    enabled = !enabled;
    $("#audio").setAttribute("aria-pressed", String(enabled));
    dialog.close();
  };
}
$("#audio").onclick = openSound;
const skyView = renderer ? atmosphere(scene) : null;
const effects = precipitation($("#weatherFX"));
function updateWeather() {
  const previous = weather;
  weather = climate(
    tour
      ? {
          day: state.day,
          season: tour,
          weather: tour === "winter" ? "snow" : "clear",
        }
      : state,
  );
  landscape(weather);
  $("#climate").textContent =
    seasons[weather.season] +
    "　" +
    symbols[weather.sky] +
    " " +
    skies[weather.sky] +
    "  ︾";
  if (renderer && weather.landscape !== previous.landscape) buildScenery();
}
function weatherMenu() {
  const options = (key, items) =>
    Object.entries(items)
      .map(
        ([id, name]) =>
          `<button data-setting="${key}" data-choice="${id}" aria-pressed="${state[key] === id}">${name}</button>`,
      )
      .join("");
  const next = climate(state, state.day + 1);
  show(`<h2>四季と天候</h2><div class="forecast">${symbols[weather.sky]}　${seasons[weather.season]}の${skies[weather.sky]}　<span>明日　${skies[next.sky]}</span></div>
    <h3>季節</h3><div class="choices">${options("season", seasons)}</div>
    <h3>天気</h3><div class="choices skies">${options("weather", skies)}</div>
    <p>自動にすると季節は街の日付に合わせて移り、天気は2日ごとに決まります。</p><button id="weatherDone">街に戻る</button>`);
  document.querySelectorAll("[data-setting]").forEach(
    (b) =>
      (b.onclick = () => {
        state[b.dataset.setting] = b.dataset.choice;
        updateWeather();
        save();
        weatherMenu();
      }),
  );
  $("#weatherDone").onclick = () => dialog.close();
}
$("#climate").onclick = () => {
  endTour();
  weatherMenu();
};
updateWeather();
let people = [];
const drawPeople = renderer ? pedestrians(scene) : null;
const lighting = renderer ? cityLights(scene, sun, hemi) : null;
function switchMode(mode) {
  state.light = mode;
  for (const button of document.querySelectorAll("#lighting button")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
}
switchMode(state.light);
for (const button of document.querySelectorAll("#lighting button")) {
  button.onclick = () => {
    endTour();
    switchMode(button.dataset.mode);
    save();
  };
}
state.visits ??= [];
state.awards ??= [];
let destination = 0;
let timer;
function missions() {
  return [
    {
      name: "海辺のスタンプラリー",
      amount: state.visits.length,
      goal: 3,
      reward: 1500,
      unit: "か所",
    },
    {
      name: "にぎわう住宅街",
      amount: state.pop,
      goal: 800,
      reward: 2000,
      unit: "人",
    },
    {
      name: "港の大都市",
      amount: state.pop,
      goal: 1200,
      reward: 5000,
      unit: "人",
    },
  ];
}
function updateAwards() {
  let bonus = 0;
  missions().forEach(({ amount, goal, reward }, i) => {
    if (amount < goal || state.awards.includes(i)) return;
    state.awards.push(i);
    bonus += reward;
  });
  $("#goals span").textContent = "街の目標　" + state.awards.length + " / 3";
  if (bonus) {
    state.money += bonus;
    message("目標達成！　+" + fmt(bonus) + " コイン");
    save();
  }
}
function guide() {
  const spot = spots[destination],
    p = avatar.position;
  if (Math.abs(p.x - 30) < 9.5 && p.z >= 55) {
    const key = weather.season;
    if (p.z >= 69 && !state.stamps.includes(key)) {
      state.stamps.push(key);
      save();
      message(
        seasons[key] + "のスタンプ獲得！　" + state.stamps.length + " / 4",
      );
    }
    $("#guide span").textContent = state.stamps.includes(key)
      ? "✓ " + festivals[key][0]
      : "海側へ あと" + Math.ceil(69 - p.z) + " m";
    $("#guide strong").textContent = "";
    return;
  }
  const dx = spot.x - p.x,
    dz = 60 - p.z;
  const distance = Math.hypot(dx, dz);
  const here = spots.findIndex((s) => Math.abs(s.x - p.x) < 5.6 && p.z >= 58);
  if (here >= 0 && !state.visits.includes(here)) {
    state.visits.push(here);
    stats();
    save();
  }
  const text =
    here >= 0
      ? "✓ " + spots[here].name + "　" + state.visits.length + " / 3"
      : spot.name + "　" + Math.ceil(distance) + " m";
  if ($("#guide span").textContent !== text)
    $("#guide span").textContent = text;
  $("#guide strong").textContent = here >= 0 ? "" : "↑";
  $("#guide strong").style.transform =
    "rotate(" + (angle + Math.atan2(dx, -dz)) + "rad)";
}
function visit(i) {
  if (riding) leaveTrain();
  dialog.close();
  if (!walking) walk();
  destination = i;
  avatar.position.set(spots[i].x, 0, 55.65);
  angle = Math.PI;
  pitch = -0.15;
  avatar.rotation.y = angle;
  guide();
}
$("#goals").onclick = () => {
  show(
    "<h2>街の目標</h2>桟橋に移動して、海に向かって歩こう。" +
      spots
        .map(
          ({ name }, i) =>
            '<button class="spot"><span>' +
            (state.visits.includes(i) ? "✓ " : "") +
            name +
            "</span>桟橋へ →</button>",
        )
        .join("") +
      missions()
        .map(({ name, amount, goal, reward, unit }, i) => {
          const done = state.awards.includes(i);
          return (
            '<div class="mission">' +
            name +
            "<small>" +
            (done ? "達成済み" : fmt(amount) + " / " + fmt(goal) + " " + unit) +
            "　報酬 " +
            fmt(reward) +
            " コイン</small><progress value='" +
            (done ? goal : amount) +
            "' max='" +
            goal +
            "'></progress></div>"
          );
        })
        .join("") +
      "<small>住宅と仕事を道路沿いに増やすと人口が伸びます。</small>",
  );
  document
    .querySelectorAll(".spot")
    .forEach((b, i) => (b.onclick = () => visit(i)));
};
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    message("保存できませんでした");
  }
}
const at = (x, z) => state.tiles[[x, z]] || 0,
  dirs = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ],
  links = (x, z) => dirs.map(([a, b]) => at(x + a, z + b) === 1);
const land = (x, z) => Math.abs(x) <= 10 && z >= -10 && z <= 5,
  water = (x, z) => x === 4 || !land(x, z);
let lots = [],
  report,
  bonus = 0;
let speed = 1,
  dayTime = 0,
  walking = false,
  tool = 0,
  world,
  flow,
  target = 0,
  happy = 0,
  income = 0,
  roads = [];
const fmt = (n) => n.toLocaleString("ja-JP");
function stats() {
  updateAwards();
  const counts = Array(14).fill(0);
  for (const [p, t] of Object.entries(state.tiles)) {
    const [x, z] = p.split(",").map(Number);
    if (t === 1 || t === 5 || links(x, z).some(Boolean)) counts[t]++;
  }
  let [, r, h, s, o, p] = counts,
    jobs = s * 80 + o * 120;
  target = Math.min(h * 60 + report.capacity, jobs + 120);
  happy = Math.round(
    Math.min(
      100,
      50 +
        report.happiness +
        Math.min(30, (60 * p) / (h + 8)) +
        Math.min(20, (50 * s) / (h + 1)),
    ),
  );
  const taxes = Math.round(state.pop * 0.18 + Math.min(jobs, state.pop) * 0.14);
  bonus = Math.round(taxes * report.taxRate);
  income = taxes + bonus - report.upkeep - r - p * 4 + railIncome();
  $("#city").textContent = state.name;
  $("#money").textContent = fmt(state.money);
  $("#pop").textContent = fmt(state.pop);
  $("#happy").textContent = happy + "%";
  const date = calendar(state.day);
  $("#date").textContent =
    date.getUTCMonth() + 1 + "月" + date.getUTCDate() + "日";
}
function populate() {
  people = residents(state);
  advance(people, state);
}
const drawTraffic = renderer ? trafficView(scene) : null;
function rebuild() {
  report = coverage(state.tiles, network(state).places);
  populate();
  trains.sync(state.lines);
  trains.step(state.lines, 0);
  roads = Object.entries(state.tiles)
    .filter(([, t]) => t === 1)
    .map(([p]) => p.split(",").map(Number));
  if (
    !flow ||
    flow.nodes.size !== roads.length ||
    roads.some((p) => !flow.nodes.has(p.join()))
  )
    flow = streets(roads);
  advanceTraffic(flow, state, 0);
  if (renderer) buildScenery();
  stats();
}
function buildScenery() {
  if (world) {
    scene.remove(world);
    world.children.forEach((m) => m.dispose());
  }

  lots = [];
  const chunks = [];
  for (let x = -10; x <= 10; x++)
    for (let z = -10; z <= 5; z++) {
      if ((z + 10) % 4 === 0) chunks.push(finish());
      origin(x * 10, z * 10);
      const t = at(x, z);
      if (!water(x, z)) {
        box(
          0,
          -1.18,
          0,
          10,
          2.36,
          10,
          grass(rand() < 0.5 ? 0xa2d451 : 0x9dd050),
        );
        if (z === 5 || x === 3 || x === 5 || Math.abs(x) === 10 || z === -10) {
          for (let j = 0; j < 6; j++) {
            let horizontal = z === 5 || z === -10;
            box(
              horizontal ? rand() * 10 - 5 : x === 5 || x === -10 ? -5 : 5,
              -1.25,
              horizontal ? (z === 5 ? 5 : -5) : rand() * 10 - 5,
              2 + rand(),
              2.4,
              2.9,
              rand() < 0.5 ? 0xb7ad96 : 0x989990,
              1,
              rand(),
            );
          }
        }
      }
      if (t === 1) {
        road(links(x, z), x === 4);
        streetFurniture(flow.nodes.get(x + "," + z));
      } else if (t) {
        const h = services[t] ? civicBuilding(t) : building(t);
        if (h) {
          const center = new V(x * 10, h / 2, z * 10);
          lots.push({
            x,
            z,
            bounds: new T.Box3().setFromCenterAndSize(
              center,
              new V(t === 2 ? 6 : 7, h, t === 2 ? 6 : 7),
            ),
          });
        }
      } else if (z === 5 && spots.some((spot) => spot.x === x * 10)) {
        // Leave a clear approach to each pier until the player builds here.
        box(0, 0.02, 0, 4.8, 0.08, 10, 0xf6d795);
        for (const side of [-1, 1]) {
          for (let j = -4; j <= 4; j++) {
            box(3.3 * side, 0.25, j, 1.2, 0.7, 1.3, 0x57aa48, 1);
            box(
              3.3 * side,
              0.59,
              j,
              0.46,
              0.39,
              0.45,
              j % 2 ? 0xff6689 : 0xffda42,
              1,
            );
          }
        }
      } else if (x !== 4 && !lineAt(state.lines, x, z)) {
        let n = rand() * (Math.abs(x) > 5 || z < -5 ? 7 : 3);
        for (let i = 0; i < n; i++)
          tree(
            rand() * 7 - 3.5,
            rand() * 7 - 3.5,
            0.65 + rand() * 0.8,
            rand() < 0.13,
          );
        for (let i = 0; i < 11; i++)
          box(
            rand() * 9 - 4.5,
            0.09,
            rand() * 9 - 4.5,
            0.31,
            0.26,
            0.31,
            rand() > 0.55 ? 0xfff3ba : 0x77bb33,
            1,
          );
      }
    }
  origin(0, 0);
  box(0, -2.35, 0, 1200, 1, 1200, 0x11b9ce);
  for (let i = 0; i < 2100; i++) {
    let x = rand() * 340 - 170,
      z = rand() * 300 - 140;
    if (water(Math.round(x / 10), Math.round(z / 10)))
      box(
        x,
        -1.84,
        z,
        0.4 + rand() * 2,
        0.04,
        0.08 + rand() * 0.19,
        rand() < 0.33 ? 0xacf4ef : 0x52d8de,
      );
  }
  world = finish();
  for (const chunk of chunks)
    chunk.children.length && world.add(...chunk.children.slice());
  scene.add(world);
  lighting.streets(roads, links);
  renderer.shadowMap.needsUpdate = true;
}
function trafficReport() {
  const bus = flow.cars.find((c) => c.bus);
  const count = (reason) => flow.cars.filter((c) => c.reason === reason).length;
  const label = {
    day: "昼間",
    rush: "通勤ラッシュ",
    night: "夜間",
    dusk: "夕方",
  }[period(state)];
  const route = bus
    ? "みなとバス　" +
      (flow.axis ? "東西" : "南北") +
      "線　" +
      flow.route.filter((n) => n.stop).length +
      "停留所" +
      (bus.reason === "停車" ? "（停車中）" : "")
    : "道路を直線で5マス以上つなぐとバスが走ります。";
  return `<p>道路交通　${label}<br>乗用車 ${flow.cars.length - Number(!!bus)}台　信号待ち ${count("信号")}台<br>車列待ち ${count("車列")}台　歩行者待ち ${count("横断")}台</p><p>${route}</p>${bus && !walking && !riding ? '<button id="findBus">バスの位置を見る</button>' : ""}`;
}
const spin = harbor(scene);
spin(0);
rebuild();
const focus = new V(-7, 0, 10),
  ray = new T.Raycaster(),
  plane = new T.Plane(new V(0, 1, 0), 0);
let yaw = 0.65,
  zoom = 1,
  span,
  drag,
  angle = 0,
  pitch = 0.24,
  keys = {};
const marker = new T.Mesh(
  new T.BoxGeometry(9.94, 0.24, 9.94),
  new T.MeshBasicMaterial({ transparent: true, opacity: 0.48 }),
);
scene.add(marker);
marker.visible = false;
function resize() {
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, software ? 0.85 : 1.65));
    renderer.setSize(innerWidth, innerHeight, false);
  } else {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  eye.aspect = innerWidth / innerHeight;
  eye.updateProjectionMatrix();
  span = Math.max(76, (eye.aspect < 0.8 ? 77 : 108) / eye.aspect) / zoom;
  cam.top = span / 2;
  cam.bottom = -cam.top;
  cam.right = cam.top * eye.aspect;
  cam.left = -cam.right;
  cam.updateProjectionMatrix();
}
function overhead() {
  cam.position.set(Math.sin(yaw) * 154, 110, Math.cos(yaw) * 154).add(focus);
  cam.lookAt(focus);
  cam.updateMatrixWorld();
}
window.onresize = resize;
resize();
overhead();
function scale(n) {
  zoom = T.MathUtils.clamp(zoom * n, 0.46, 3.5);
  resize();
}
$("#plus").onclick = () => scale(1.25);
$("#minus").onclick = () => scale(0.8);
$("#rotate").onclick = () => {
  yaw += Math.PI / 2;
  overhead();
};
canvas.onwheel = (e) => {
  if (!indoors && !walking && !riding) scale(Math.exp(-e.deltaY * 0.001));
};
function ground(e) {
  ray.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    cam,
  );
  return ray.ray.intersectPlane(plane, new V());
}
function tile(e) {
  let { x, z } = ground(e);
  if (!tool && !map) {
    const hitRail = ray.ray.intersectPlane(
      new T.Plane(new V(0, 1, 0), -6),
      new V(),
    );
    if (hitRail) {
      const a = Math.round(hitRail.x / 10),
        b = Math.round(hitRail.z / 10);
      if (lineAt(state.lines, a, b)) return [a, b];
    }
  }
  if (tool === 7) return [Math.round(x / 10), Math.round(z / 10)];
  let closest = Infinity,
    hit;
  for (const lot of lots) {
    const p = ray.ray.intersectBox(lot.bounds, new V());
    if (p && p.distanceTo(cam.position) < closest) {
      closest = p.distanceTo(cam.position);
      hit = lot;
    }
  }
  if (hit) return [hit.x, hit.z];
  return [Math.round(x / 10), Math.round(z / 10)];
}
let startStation = null,
  riding = null;
const startMarker = new T.Mesh(
  new T.BoxGeometry(9.8, 0.28, 9.8),
  new T.MeshBasicMaterial({ color: 0xffc324, transparent: true, opacity: 0.8 }),
);
startMarker.visible = false;
scene.add(startMarker);
function railMenu() {
  select(0);
  show(
    '<h2>みなと鉄道</h2><button id="newLine">＋ 新しい路線を建設</button><p>道路や空き地の上に、縦か横にまっすぐ高架線を通します。2駅で2,000コイン、線路は1マス300コインです。</p>' +
      state.lines
        .map(
          (line) =>
            '<button class="spot service">' +
            line.id +
            "号線　+" +
            fares(line, state.tiles) +
            " / 日<span>乗車・管理 →</span></button>",
        )
        .join(""),
  );
  $("#newLine").onclick = () => {
    dialog.close();
    select(7);
  };
  document
    .querySelectorAll(".service")
    .forEach((b, i) => (b.onclick = () => manageLine(state.lines[i])));
}
function manageLine(line) {
  const refund = line.free ? 0 : line.price / 2;
  show(
    "<h2>みなと鉄道 " +
      line.id +
      "号線</h2>2駅 ・ " +
      line.cells.length +
      "マス ・ 運賃収入 +" +
      fares(line, state.tiles) +
      ' / 日<p>駅の周囲2マスにある住宅・商業施設・オフィス1棟につき、毎日5コインを受け取れます。</p><button id="ride">' +
      (map ? "列車を追う" : "列車に乗る") +
      '</button><button id="locate" class="spot">路線を表示</button><button class="danger" id="retire">路線を撤去</button>',
  );
  $("#locate").onclick = () => {
    dialog.close();
    select(0);
    const last = line.cells.at(-1);
    focus.set((line.x + last[0]) * 5, 0, (line.z + last[1]) * 5);
    zoom = Math.min(1.25, 90 / (line.length * 10 + 20));
    resize();
    overhead();
  };
  $("#retire").onclick = () => {
    show(
      "<h2>" +
        line.id +
        "号線を撤去しますか？</h2>両駅と線路を撤去し、" +
        fmt(refund) +
        'コインが戻ります。下の道路は残ります。<button class="danger" id="confirmRemove">撤去する</button>',
    );
    $("#confirmRemove").onclick = () => {
      state.lines = state.lines.filter((item) => item !== line);
      state.money += refund;
      dialog.close();
      select(0);
      rebuild();
      save();
    };
  };
  $("#ride").onclick = () => {
    dialog.close();
    select(0);
    riding = line;
    document.body.classList.add("riding");
    $("#walk span").textContent = "降りる";
    scene.fog = new T.Fog(0xc2eeff, 42, 144);
    angle = 0;
    pitch = 0.08;
    if (!speed) setSpeed(1);
    trainView();
  };
}
function trainView() {
  const p = trainPosition(riding);
  if (map) {
    angle = 0;
  }
  const axis = riding.vertical ? 0 : Math.PI / 2;
  const facing = axis + (p.dir < 0 ? Math.PI : 0);
  eye.position.set(
    p.x + Math.sin(facing) * 6.96,
    8.23,
    p.z + Math.cos(facing) * 6.96,
  );
  eye.fov = 75;
  eye.updateProjectionMatrix();
  eye.rotation.set(-pitch, facing + Math.PI + angle, 0, "YXZ");
  const label =
    riding.id +
    "号線　" +
    (p.dir > 0 ? "終点方面" : "始発駅方面") +
    (map ? "　列車を追跡中" : "　ドラッグで見回す");
  if ($("#hint").textContent !== label) $("#hint").textContent = label;
}
function leaveTrain() {
  const p = trainPosition(riding);
  riding = null;
  document.body.classList.remove("riding");
  $("#walk span").textContent = "散歩する";
  focus.set(p.x, 0, p.z);
  scene.fog = null;
  hint();
  overhead();
}
function addStation(x, z) {
  if (!startStation) {
    if (x === 4 || at(x, z) > 1 || lineAt(state.lines, x, z))
      return message("始発駅は空き地か道路に設置できます");
    startStation = [x, z];
    startMarker.visible = true;
    startMarker.position.set(x * 10, 0.33, z * 10);
    clearTimeout(timer);
    hint();
    return;
  }
  if (x === startStation[0] && z === startStation[1]) return select(7);
  const route = plan(startStation, [x, z]);
  const error = checkLine(route, state.lines, state.tiles);
  if (error) return message(error);
  if (state.money < route.price) return message("資金が足りません");
  show(
    "<h2>路線を建設</h2>2駅 ・ " +
      route.cells.length +
      "マス　" +
      fmt(route.price) +
      "コイン<p>運賃収入　+" +
      fares(route, state.tiles) +
      ' コイン / 日</p><button id="construct">建設して運行開始</button>',
  );
  $("#construct").onclick = () => {
    route.id = state.nextLine++;
    state.money -= route.price;
    state.lines.push(route);
    dialog.close();
    select(0);
    rebuild();
    save();
    message(route.id + "号線が開通しました");
  };
}
function publicMenu() {
  select(0);
  show(
    "<h2>公共施設</h2><p>道路でつながった住宅に効果が届きます。維持費は建設した日からかかります。</p>" +
      kinds
        .map((t) => {
          const s = services[t],
            r = report[t];
          return (
            '<button class="facility" data-kind="' +
            t +
            '">' +
            (icons[t]
              ? '<img alt="" src="' + icons[t] + '">'
              : '<span class="symbol">' + s.symbol + "</span>") +
            "<span><strong>" +
            s.name +
            "　" +
            fmt(s.price) +
            " コイン</strong><small>維持費 " +
            s.upkeep +
            " / 日　対象 " +
            r.homes +
            " / " +
            report.homes +
            " 棟</small><small>" +
            s.description +
            "</small></span></button>"
          );
        })
        .join("") +
      '<p class="maintenance">維持費合計　' +
      report.upkeep +
      " コイン / 日</p>",
  );
  document.querySelectorAll(".facility").forEach(
    (b) =>
      (b.onclick = () => {
        const t = Number(b.dataset.kind);
        dialog.close();
        select(t);
      }),
  );
}
function inspectService(t, x, z) {
  const s = services[t],
    r = report[t];
  show(
    "<h2>" +
      s.name +
      "</h2><p>" +
      (links(x, z).some(Boolean)
        ? "運営中"
        : "休止中　隣に道路を敷いてください") +
      "　維持費 " +
      s.upkeep +
      " コイン / 日</p><p>" +
      s.description +
      "</p>市内の" +
      s.name +
      "　" +
      r.active +
      " / " +
      r.count +
      " 施設が運営中<p>市内の対象住宅　" +
      r.homes +
      " / " +
      report.homes +
      ' 棟</p><button id="moreFacilities">公共施設を建てる</button>',
  );
  $("#moreFacilities").onclick = publicMenu;
}

function hint() {
  if (services[tool]) {
    $("#hint").textContent =
      names[tool] + "　" + fmt(cost[tool]) + " コイン　道路沿いに建設";
    return;
  }
  if (tool === 7) {
    $("#hint").textContent = startStation
      ? "終点を選択　縦・横に2マス以上"
      : "鉄道　始発駅を選択（空き地・道路）";
    return;
  }
  $("#hint").textContent = walking
    ? "WASD・矢印で移動　ドラッグで見回す"
    : tool
      ? names[tool] +
        "　" +
        (tool === 6 ? "建物・道路を選択" : fmt(cost[tool]) + " コイン")
      : "";
}
function message(text) {
  clearTimeout(timer);
  $("#hint").textContent = text;
  timer = setTimeout(hint, 2400);
}
function select(n) {
  startStation = null;
  startMarker.visible = false;
  tool = n;
  tools.forEach((b, i) =>
    b.classList.toggle("active", i === (services[n] ? 8 : n)),
  );
  marker.visible = false;
  clearTimeout(timer);
  hint();
}
select(0);
function previewService(x, z, t) {
  const s = services[t];
  const tiles = { ...state.tiles, [[x, z]]: t };
  const after = coverage(tiles, network({ tiles, lines: state.lines }).places);
  const gain = after[t].homes - report[t].homes;
  const status = !links(x, z).some(Boolean)
    ? "隣に道路を敷くまで休止します。"
    : gain === 0
      ? "今は新しく対象になる住宅がありません。"
      : s.description;
  show(
    "<h2>" +
      s.name +
      "を建設</h2><p>対象住宅　" +
      report[t].homes +
      " 棟 → " +
      after[t].homes +
      " 棟（＋" +
      gain +
      "）</p><p>" +
      status +
      "</p>維持費　" +
      s.upkeep +
      ' コイン / 日<button id="confirmService">' +
      fmt(s.price) +
      ' コインで建設</button><button id="relocate" class="spot">場所を選び直す</button>',
  );
  $("#relocate").onclick = () => dialog.close();
  $("#confirmService").onclick = () => {
    dialog.close();
    build(x, z, true);
    select(0);
    message(s.name + "を建設しました");
  };
}
function build(x, z, confirmed = false) {
  if (!tool && z >= 6 && z <= 8 && Math.abs(x - 3) <= 1) return openFestival();
  if (!tool && z >= 6 && z <= 7 && spots.some((s) => s.x === x * 10))
    return visit(spots.findIndex((s) => s.x === x * 10));
  if (!land(x, z)) return message("街の範囲外です");
  if (tool === 7) return addStation(x, z);
  const line = lineAt(state.lines, x, z);
  if (line && !tool) return manageLine(line);
  if (line && tool > 1 && tool !== 6)
    return message("高架下には道路を建設できます");
  const t = at(x, z);
  if (!tool && t === 2) return houseMenu(x, z);
  if (tool === 6 && owns(x, z)) {
    if (!confirmed) {
      show(
        '<h2>自宅を撤去しますか？</h2>家具は次の家に引き継げます。<button class="danger" id="clearHome">撤去する</button>',
      );
      $("#clearHome").onclick = () => {
        dialog.close();
        build(x, z, true);
      };
      return;
    }
    delete state.house;
  }
  if (!tool && t === 1) {
    const n = flow.nodes.get(x + "," + z);
    return show(
      "<h2>" +
        (n.stop ? "バス停" : n.junction ? "信号交差点" : "道路") +
        "</h2>" +
        (n.route !== undefined ? "みなとバスの運行区間です。" : "") +
        trafficReport() +
        "バスは最も長い直線道路を往復します。黄色い標識が停留所です。",
    );
  }
  if (!tool && services[t]) return inspectService(t, x, z);
  if (line && tool === 6 && !t) return manageLine(line);
  if (!tool)
    return message(
      t
        ? names[t] +
            (t > 1 && t !== 5 && !links(x, z).some(Boolean)
              ? "　道路が必要です"
              : "")
        : x === 4
          ? "川　道路で橋を架けられます"
          : "空き地　建設できます",
    );
  if (tool !== 6) {
    if (t) return message("先に撤去してください");
    if (x === 4 && tool !== 1) return message("川には道路だけを建設できます");
    if (state.money < cost[tool]) return message("資金が足りません");
    if (services[tool] && !confirmed) return previewService(x, z, tool);
    state.tiles[[x, z]] = tool;
    state.money -= cost[tool];
    if (
      ((tool > 1 && tool < 5) || services[tool]) &&
      !links(x, z).some(Boolean)
    )
      message("隣に道路を敷くと利用できます");
  } else {
    if (!t) return message("撤去するものがありません");
    delete state.tiles[[x, z]];
    state.money += cost[t] / 2;
    message(names[t] + "を撤去　+" + cost[t] / 2);
  }
  rebuild();
  save();
}
canvas.onpointerdown = (e) => {
  if (indoors) {
    if (!looking && !editing && !path.length) {
      const hit = room.hit(e);
      if (hit >= 0) path = routeTo(state.layout, cell, hit) || [];
    }
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  drag = {
    x: e.clientX,
    y: e.clientY,
    p: walking || riding ? null : ground(e),
    moved: false,
  };
};
canvas.onpointermove = (e) => {
  if (drag) {
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 4 || drag.moved) {
      drag.moved = true;
      if (walking || riding) {
        angle -= dx * 0.006;
        pitch = T.MathUtils.clamp(pitch + dy * 0.004, -0.25, 0.9);
      } else {
        focus.add(drag.p.clone().sub(ground(e)));
        limit();
        overhead();
        drag.p = ground(e);
      }
      drag.x = e.clientX;
      drag.y = e.clientY;
      marker.visible = false;
      return;
    }
  }
  if (walking || riding || !tool) return;
  let [x, z] = tile(e);
  marker.visible = land(x, z);
  marker.scale.set(1, 1, 1);
  if (startStation && marker.visible) {
    const line = plan(startStation, [x, z]);
    if (line) {
      marker.position.set(
        (x + startStation[0]) * 5,
        0.22,
        (z + startStation[1]) * 5,
      );
      marker.scale.set(
        line.vertical ? 1 : line.cells.length,
        1,
        line.vertical ? line.cells.length : 1,
      );
      marker.material.color.set(
        checkLine(line, state.lines, state.tiles) || state.money < line.price
          ? 0xff5632
          : 0x00ffcd,
      );
      return;
    }
    marker.position.set(x * 10, 0.2, z * 10);
    marker.material.color.set(0xff5632);
    return;
  }
  marker.position.set(
    x * 10,
    (lots.find((l) => l.x === x && l.z === z)?.bounds.max.y || 0) + 0.18,
    z * 10,
  );
  marker.material.color.set(
    tool === 6 ||
      (tool === 7
        ? at(x, z) > 1 || lineAt(state.lines, x, z) || x === 4
        : at(x, z))
      ? 0xff5632
      : 0x00ffcd,
  );
};
canvas.onpointerup = (e) => {
  if (indoors) return;
  if (drag && !drag.moved && !walking && !riding) build(...tile(e));
  drag = null;
  marker.visible = false;
};
canvas.onpointercancel = () => (drag = null);
canvas.onpointerleave = () => (marker.visible = false);
function limit() {
  focus.x = T.MathUtils.clamp(focus.x, -100, 100);
  focus.z = T.MathUtils.clamp(focus.z, -100, 65);
}
origin(0, 0);
box(0, 1, 0, 0.78, 0.83, 0.54, 0xffad12);
box(0, 1.68, 0, 1.04, 1.02, 0.99, 0xffce99, 1);
box(0, 1.83, 0.12, 1.1, 1, 0.99, 0x593732, 1);
box(0, 2.06, 0, 1.22, 0.57, 1.21, 0xeb3f30, 1);
box(0, 2, -0.44, 1.15, 0.08, 0.85, 0xdf3626);
box(0, 1, 0.34, 0.64, 0.73, 0.38, 0x0185aa);
box(0, 0.92, 0.56, 0.51, 0.33, 0.09, 0x075376);
for (let i of [-1, 1]) {
  box(0.18 * i, 1.68, -0.46, 0.085, 0.14, 0.06, 0x3b2822);
  box(0.48 * i, 1, 0, 0.22, 0.63, 0.32, 0xffca39);
  box(0.48 * i, 0.67, 0, 0.22, 0.23, 0.28, 0xffcd95);
}
const avatar = finish(),
  legs = [];
for (let i of [-1, 1]) {
  box(0.2 * i, -0.29, 0, 0.32, 0.6, 0.39, 0x245386);
  box(0.2 * i, -0.55, -0.06, 0.34, 0.22, 0.56, 0xffffff);
  let leg = finish();
  leg.position.y = 0.69;
  avatar.add(leg);
  legs.push(leg);
}
const avatarMaterial = avatar.children[0].material.clone();
avatar.traverse((o) => {
  o.castShadow = false;
  if (o.isMesh) o.material = avatarMaterial;
});
avatar.visible = false;
scene.add(avatar);
let indoors = false,
  looking = false,
  editing = false,
  room,
  path = [],
  cell = 10,
  heading = Math.PI,
  side = 0;
const position = cellPos(10);
state.layout ??= starterRoom();
const owns = (x, z) => state.house?.x === x && state.house.z === z;
function houseMenu(x, z) {
  if (owns(x, z)) return enterRoom();
  const moving = !!state.house;
  show(
    `<h2>${moving ? "引っ越し" : "マイホーム"}</h2>住宅（${x}, ${z}）を自宅にしますか？<p>${moving ? "家具を持って引っ越します。前の家は住宅として残ります。" : "住宅の指定も家具も無料です。空いている床を押すと、アバターがそこまで歩きます。"}</p><button id="claim">${moving ? "引っ越す" : "ここに住む"}</button><button id="pickHome" class="spot">地図から選ぶ</button>`,
  );
  $("#claim").onclick = () => {
    state.house = { x, z };
    save();
    enterRoom();
  };
  $("#pickHome").onclick = () => {
    dialog.close();
    if (walking || riding) walk();
    select(0);
    message("好きな住宅を押してください");
  };
}
$("#housePin").onclick = enterRoom;
$("#myHome").onclick = () => {
  if (state.house) return enterRoom();
  const house = chooseHouse(state.tiles);
  if (house) return houseMenu(...house);
  show(
    '<h2>マイホーム</h2>まずは住宅を建てましょう。<button id="makeHome">住宅を建てる</button>',
  );
  $("#makeHome").onclick = () => {
    dialog.close();
    if (walking || riding) walk();
    select(2);
  };
};
function enterRoom() {
  dialog.close();
  if (riding || walking) walk();
  select(0);
  keys = {};
  drag = null;
  focus.set(state.house.x * 10, 0, state.house.z * 10);
  overhead();
  room ??= roomView(renderer, avatar);
  indoors = true;
  side = 0;
  document.body.classList.add("indoors");
  resetPosition();
  roomUI();
}
function resetPosition() {
  cell = 10;
  path = [];
  heading = Math.PI;
  Object.assign(position, cellPos(cell));
}
function leaveRoom(outside) {
  indoors = editing = looking = false;
  document.body.classList.remove("indoors", "looking", "editing");
  $("#slots").replaceChildren();
  keys = {};
  if (outside) {
    walk();
    avatar.position.set(focus.x, 0, focus.z + 4.34);
    angle = 0;
    pitch = 0.24;
    avatar.rotation.y = 0;
    move(0);
  }
}
function roomUI() {
  document.body.classList.toggle("looking", looking);
  document.body.classList.toggle("editing", editing);
  $("#roomTitle").textContent = looking
    ? ["南の窓", "西の窓", "北の窓", "東の窓"][side]
    : editing
      ? "家具を置く場所を選択"
      : "マイホーム";
  $("#decorate").textContent = editing ? "完了" : "模様替え";
  $("#viewCity").textContent = looking ? "部屋に戻る" : "窓から見る";
  $("#slots").replaceChildren();
  if (editing)
    state.layout.forEach((item, i) => {
      if (i === 10) return;
      const b = document.createElement("button");
      b.dataset.cell = i;
      b.textContent = item ? furniture[item] : "＋";
      b.onclick = () => chooseItem(i);
      $("#slots").append(b);
    });
}
function chooseItem(i) {
  const available = canPlace(state.layout, i);
  show(
    "<h2>家具を選ぶ</h2>" +
      (available
        ? ""
        : "<p>ここは通り道です。奥の空きスペースから家具を置いてください。</p>") +
      '<div id="catalog">' +
      Object.entries(furniture)
        .map(
          ([id, name]) =>
            `<button data-furnish="${id}" ${id !== "empty" && !available ? "disabled" : ""} aria-pressed="${state.layout[i] === id}">${name}</button>`,
        )
        .join("") +
      "</div>",
  );
  document.querySelectorAll("[data-furnish]").forEach(
    (b) =>
      (b.onclick = () => {
        state.layout[i] =
          b.dataset.furnish === "empty" ? "" : b.dataset.furnish;
        save();
        dialog.close();
        roomUI();
      }),
  );
}
$("#decorate").onclick = () => {
  editing = !editing;
  resetPosition();
  roomUI();
};
$("#viewCity").onclick = () => {
  looking = !looking;
  roomUI();
};
$("#turnWindow").onclick = () => {
  side = (side + 1) % 4;
  roomUI();
};
$("#goOut").onclick = () => leaveRoom(true);
$("#toCity").onclick = () => leaveRoom(false);
function roomStep(dt) {
  if (looking || editing) return;
  if (!path.length) {
    const dx =
      Number(!!(keys.KeyD || keys.ArrowRight)) -
      Number(!!(keys.KeyA || keys.ArrowLeft));
    const dz =
      Number(!!(keys.KeyS || keys.ArrowDown)) -
      Number(!!(keys.KeyW || keys.ArrowUp));
    const next = cell + (dx || 4 * dz);
    if (
      (dx || dz) &&
      next >= 0 &&
      next < 12 &&
      Math.abs((cell % 4) - (next % 4)) <= 1 &&
      !state.layout[next]
    )
      path.push(next);
  }
  if (!path.length) return;
  const dest = cellPos(path[0]),
    x = dest.x - position.x,
    z = dest.z - position.z,
    d = Math.hypot(x, z);
  heading = Math.atan2(-x, -z);
  if (d <= dt * 6) {
    Object.assign(position, dest);
    cell = path.shift();
  } else {
    position.x += (dt * 6 * x) / d;
    position.z += (dt * 6 * z) / d;
  }
}
function drawRoom(level) {
  room.draw(state.layout, map, level, position, heading);
  if (editing)
    for (const b of $("#slots").children) {
      const { x, z } = cellPos(Number(b.dataset.cell)),
        [u, v] = room.point(x, z);
      b.style.left = u + "px";
      b.style.top = v + "px";
    }
}
function windowView() {
  const a = (side * Math.PI) / 2,
    dx = -Math.sin(a),
    dz = Math.cos(a);
  eye.position.set(focus.x + dx * 3.92, 4.42, focus.z + dz * 3.92);
  eye.lookAt(eye.position.x + dx, 4.3, eye.position.z + dz);
  eye.fov = 78;
  eye.updateProjectionMatrix();
}

function clear(x, z) {
  if (z >= 55) {
    if (Math.abs(x - 30) < 4.1 && z <= 71.4) return true;
    const pier = spots.find((s) => Math.abs(s.x - x) < 5.3);
    if (!pier || z > 70.2) return false;
    if (pier.x === -30) return Math.hypot(x + 30, z - 66) > 3;
    return pier.x !== 0 || z < 62.8;
  }
  let i = Math.round(x / 10),
    j = Math.round(z / 10),
    t = at(i, j);
  if (!land(i, j) || (i === 4 && !t)) return false;
  let gap = Math.max(Math.abs(x - i * 10), Math.abs(z - j * 10));
  return (
    (!services[t] && ![2, 3, 4].includes(t)) || gap > (t === 2 ? 3.45 : 4.02)
  );
}
function walk() {
  if (riding) return leaveTrain();
  walking = !walking;
  document.body.classList.toggle("walking", walking);
  avatar.visible = walking;
  $("#walk span").textContent = walking ? "俯瞰に戻る" : "散歩する";
  if (walking) {
    const near = (
      roads.length
        ? roads
        : Array.from({ length: 21 }, (_, i) => [i - 10, 0]).filter(([x, z]) =>
            clear(x * 10, z * 10),
          )
    )
      .map(([x, z]) => new V(x * 10, 0, z * 10))
      .sort((a, b) => a.distanceTo(focus) - b.distanceTo(focus));
    avatar.position.copy(near[0] || new V(-104.6, 0, 54.6));
    const unseen = spots.findIndex((_, i) => !state.visits.includes(i));
    destination = Math.max(0, unseen);
    angle = 0.12;
    pitch = 0.24;
    avatar.rotation.y = angle;
    scene.fog = new T.Fog(0xc2eeff, 42, 144);
  } else {
    endTour();
    focus.copy(avatar.position);
    scene.fog = null;
  }
  select(0);
  keys = {};
  drag = null;
}
let nearby = null;
const talkButton = $("#talk");
function nearbyResident() {
  let best = 4.6,
    person = null;
  if (walking)
    for (const p of people) {
      if (!p.visible) continue;
      const d = Math.hypot(p.x - avatar.position.x, p.z - avatar.position.z);
      if (d < best) {
        best = d;
        person = p;
      }
    }
  if (person !== nearby) {
    nearby = person;
    talkButton.hidden = !person;
    if (person) talkButton.textContent = person.name + " と話す";
  }
}
function chat(person) {
  if (!person) return;
  const [line, comment] = conversation(person, state, happy);
  person.angle = Math.atan2(
    avatar.position.x - person.x,
    avatar.position.z - person.z,
  );
  person.step = 0;
  angle = person.angle + 0.48;
  pitch = 0.27;
  avatar.rotation.y = person.angle;
  move(0);
  show(
    '<div class="personName"><span style="background:#' +
      person.color.toString(16).padStart(6, "0") +
      '"></span>' +
      person.name +
      "</div><small>" +
      person.status +
      '</small><p class="speech">' +
      line +
      '</p><button id="ask">街の暮らしはどう？</button><button id="bye" class="spot">またね</button>',
  );
  $("#ask").onclick = () => {
    $(".speech").textContent = comment;
    $("#ask").remove();
  };
  $("#bye").onclick = () => dialog.close();
}
talkButton.onclick = () => chat(nearby);
function meet(person) {
  if (riding) leaveTrain();
  if (!walking) walk();
  // Prefer a sidewalk with room for the camera over standing in traffic.
  let best = -Infinity;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x = person.x + Math.sin(a) * 3,
      z = person.z + Math.cos(a) * 3;
    if (!clear(x, z) || !clear((x + person.x) / 2, (z + person.z) / 2))
      continue;
    const u = Math.round(x / 10),
      v = Math.round(z / 10);
    const pavement =
      at(u, v) === 1 &&
      Math.max(Math.abs(x - u * 10), Math.abs(z - v * 10)) >= 3.65;
    let score = pavement ? 5 : at(u, v) === 1 ? 0 : 2;
    for (let d = 1; d <= 6; d++) {
      if (!clear(x + d * Math.sin(a + 0.48), z + d * Math.cos(a + 0.48))) break;
      score++;
    }
    if (score > best) {
      best = score;
      avatar.position.set(x, 0, z);
    }
  }
  nearbyResident();
  dialog.close();
  chat(person);
}
$("#locals").onclick = () => {
  const outside = people.filter((p) => p.visible);
  const groups = new Map();
  for (const p of outside) if (!groups.has(p.status)) groups.set(p.status, p);
  const selected = [...groups.values()];
  const intro = outside.length
    ? "名前を選ぶと、その人のそばに移動して話せます。"
    : people.length
      ? "今はみんな屋内にいます。時間を進めてみましょう。"
      : "道路沿いに住宅を建てると、住民が外出します。";
  show(
    "<h2>住民の生活</h2><p>" +
      intro +
      "</p>" +
      selected
        .map(
          (p) =>
            '<button class="spot local"><span class="personName"><span style="background:#' +
            p.color.toString(16).padStart(6, "0") +
            '"></span>' +
            p.name +
            "</span>" +
            p.status +
            " ›</button>",
        )
        .join(""),
  );
  document
    .querySelectorAll(".local")
    .forEach((b, i) => (b.onclick = () => meet(selected[i])));
};

$("#walk").onclick = walk;
window.onkeydown = (e) => {
  if (dialog.open) return;
  keys[e.code] = true;
  if (indoors) {
    if (e.code === "Escape") {
      if (editing || looking) {
        editing = looking = false;
        roomUI();
      } else leaveRoom(false);
    }
    return;
  }
  if (e.code === "KeyE" && nearby && walking && !e.repeat) chat(nearby);
  if (e.code === "Escape") walking || riding ? walk() : select(0);
};
window.onkeyup = (e) => delete keys[e.code];
window.onblur = () => (keys = {});
for (let [i, k] of ["Up", "Left", "Down", "Right"].entries()) {
  const b = document.createElement("button");
  b.textContent = "↑←↓→"[i];
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    keys["Arrow" + k] = true;
  };
  b.onpointerup = b.onpointercancel = () => delete keys["Arrow" + k];
  $("#pad").append(b);
}
let step = 0;
function move(dt) {
  const x =
    Number(!!(keys.KeyD || keys.ArrowRight)) -
    Number(!!(keys.KeyA || keys.ArrowLeft));
  const z =
    Number(!!(keys.KeyS || keys.ArrowDown)) -
    Number(!!(keys.KeyW || keys.ArrowUp));
  const delta = new V(x, 0, z)
    .normalize()
    .applyAxisAngle(new V(0, 1, 0), walking ? angle : yaw);
  if (!walking) {
    focus.addScaledVector(delta, dt * span * 0.56);
    limit();
    overhead();
    return;
  }
  let p = avatar.position;
  if (x || z) {
    step += dt * 10;
    avatar.rotation.y = Math.atan2(-delta.x, -delta.z);
    delta.multiplyScalar(dt * 8);
    if (clear(p.x + delta.x, p.z)) p.x += delta.x;
    if (clear(p.x, p.z + delta.z)) p.z += delta.z;
  } else step = 0;
  legs[0].rotation.x = Math.sin(step) * 0.56;
  legs[1].rotation.x = -legs[0].rotation.x;
  let back = new V(Math.sin(angle), 0, Math.cos(angle)),
    d = 6.4;
  for (let i = 0.35; i < d; i += 0.22)
    if (!clear(p.x + back.x * i, p.z + back.z * i)) {
      d = Math.max(0.6, i - 0.24);
      break;
    }
  eye.position.copy(p).addScaledVector(back, d);
  eye.position.y = 2.3 + d * Math.tan(pitch);
  const coast = T.MathUtils.smoothstep(p.z, 52, 55.6);
  const fov = 62 + 26 * coast;
  if (eye.fov !== fov) {
    eye.fov = fov;
    eye.updateProjectionMatrix();
  }
  eye.lookAt(
    p.clone().add(new V(0, 1.85 + coast * 1.9 * Math.min(1, d / 6.4), 0)),
  );
  avatar.visible = d > 1.4;
  guide();
}
function setSpeed(n) {
  speed = n;
  document
    .querySelectorAll("#time button")
    .forEach((b, i) => b.classList.toggle("active", [0, 1, 3][i] === speed));
}
document
  .querySelectorAll("#time button")
  .forEach((b, i) => (b.onclick = () => setSpeed([0, 1, 3][i])));
setSpeed(1);
function show(html) {
  keys = {};
  $("article").innerHTML = html;
  if ($("#findBus"))
    $("#findBus").onclick = () => {
      const bus = flow.cars.find((c) => c.bus);
      dialog.close();
      select(0);
      focus.set(bus.x, 0, bus.z);
      zoom = 2.35;
      resize();
      overhead();
    };
  dialog.showModal();
}
$("#close").onclick = () => dialog.close();
$("#town").onclick = () => {
  show(
    '<h2>街の名前</h2><form><input maxlength="6" required><button>変更する</button></form>',
  );
  $("input").value = state.name;
  $("form").onsubmit = (e) => {
    e.preventDefault();
    state.name = $("input").value.trim() || state.name;
    stats();
    save();
    dialog.close();
  };
};
$("#stats").onclick = () =>
  show(
    "<h2>街のようす</h2>" +
      trafficReport() +
      "1日の収支　" +
      (income >= 0 ? "+" : "") +
      income +
      " コイン<p>うち鉄道収入　+" +
      railIncome() +
      " コイン</p><p>公共施設の維持費　−" +
      report.upkeep +
      " コイン<br>市役所による増収　+" +
      bonus +
      " コイン<br>学校による住宅定員　+" +
      report.capacity +
      " 人<br>病院・消防署の満足度加算　+" +
      report.happiness.toFixed(1) +
      "</p><p>人口　" +
      state.pop +
      " 人 → " +
      target +
      " 人</p>住宅と働く場所を道路沿いに増やすと人口が伸びます。公園やお店が増えると満足度が上がり、移住が早くなります。",
  );
$("#settings").onclick = () => {
  show(
    '<h2>遊び方・設定</h2>ドラッグで街を移動。建設メニューから施設を選び、空き地を押します。撤去すると建設費の半分が戻ります。<p>散歩中は矢印キーや WASD で移動し、ドラッグで見回します。</p>進行状況はこのブラウザに自動保存されます。<button id="home">中心に戻る</button><button class="danger" id="reset">街を初期化する</button>',
  );
  $("#home").onclick = () => {
    if (walking || riding) walk();
    focus.set(-7, 0, 10);
    yaw = 0.65;
    zoom = 1;
    resize();
    dialog.close();
  };
  $("#reset").onclick = () => {
    show(
      '<h2>街を初期化しますか？</h2>今の街は失われます。<button class="danger" id="yes">初期化する</button><button id="no">キャンセル</button>',
    );
    $("#no").onclick = () => dialog.close();
    $("#yes").onclick = () => {
      state = initial();
      save();
      location.reload();
    };
  };
};
// Keep the input loop responsive when the software renderer is busy.
let pendingFrame;
let last = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.12));
  last = now;
  if (!dialog.open) {
    if (state.light === "auto") state.phase = (state.phase + dt * speed) % 120;
    state.lifeTime += dt * speed;
    dayTime += dt * speed;
    if (dayTime >= 12) {
      dayTime -= 12;
      state.day++;
      updateWeather();
      state.money = Math.max(0, state.money + income);
      const previousCount = Math.ceil(state.pop / 12);
      state.pop +=
        Math.sign(target - state.pop) *
        Math.min(Math.abs(target - state.pop), Math.round(happy / 5));
      if (previousCount !== Math.ceil(state.pop / 12)) populate();
      stats();
      save();
    }
    advance(people, state);
    nearbyResident();
    spin(dt * speed);
    advanceTraffic(
      flow,
      state,
      dt * speed,
      people,
      walking ? avatar.position : null,
    );
    trains.step(state.lines, dt * speed);
    if (indoors) roomStep(dt);
    else if (riding) trainView();
    else move(dt);
  }
  if (software && pendingFrame) {
    if (gl.clientWaitSync(pendingFrame, 0, 0) === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(pendingFrame);
  }
  const level = lightLevels(tour ? { light: festivals[tour][2] } : state);
  const listener = riding
    ? trainPosition(riding)
    : walking
      ? avatar.position
      : focus;
  sound.update(
    listener,
    weather,
    level,
    state,
    enabled && !document.hidden && speed
      ? state.volume * (indoors && !looking ? 0.32 : 1)
      : 0,
  );
  festivalScene?.(weather, level, state.lifeTime);
  const period =
    level.dark > 0.45 ? "night" : level.sunset > 0.45 ? "dusk" : "day";
  if (document.body.dataset.period !== period)
    document.body.dataset.period = period;
  level.lights = Math.max(level.lights, weather.shade * 0.72);
  if (looking) windowView();
  effects(weather, state.lifeTime, !!map);
  skyView?.(
    weather,
    level,
    eye,
    walking || !!riding || looking,
    state.lifeTime,
    flow,
  );
  drawTraffic?.(flow, level);
  lighting?.update(level, eye, walking || !!riding || looking, weather.shade);
  drawPeople?.(people, level.dark, walking || !!riding, at, weather.wet);
  avatarMaterial.color.setScalar(1 + 1.6 * level.dark);
  if (indoors && !looking) drawRoom(level);
  else if (map) {
    drawMap(map, {
      time: state.lifeTime,
      weather,
      people,
      level,
      at,
      links,
      lines: state.lines,
      startStation,
      focus: riding ? trainPosition(riding) : walking ? avatar.position : focus,
      span: looking ? 52 : riding ? 66 : walking ? 48 : span,
      yaw: looking ? Math.PI - (side * Math.PI) / 2 : walking ? angle : yaw,
      avatar,
      flow,
      marker,
      walking,
      spots,
    });
  } else renderer.render(scene, walking || riding || looking ? eye : cam);
  const pin = $("#housePin");
  pin.hidden = true;
  if (state.house && !walking && !riding && !indoors && !tool) {
    const p = new V(
      state.house.x * 10,
      map ? 5.8 : 8.5,
      state.house.z * 10,
    ).project(cam);
    if (Math.abs(p.x) < 0.97 && Math.abs(p.y) < 0.94) {
      pin.hidden = false;
      pin.style.left = (p.x + 1) * 50 + "%";
      pin.style.top = (1 - p.y) * 50 + "%";
    }
  }
  document.getElementById("startup")?.remove();

  if (software) {
    pendingFrame = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  }
}
if (renderer) renderer.setAnimationLoop(frame);
else
  requestAnimationFrame(function tick(now) {
    frame(now);
    requestAnimationFrame(tick);
  });
