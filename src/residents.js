import { services } from "./services.js";
// Road corners and pavement midpoints form a pedestrian network.
// Buildings attach only to the pavement on their own side of the street.
const directions = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
const names = [
  "はる",
  "みお",
  "そうた",
  "あかり",
  "れん",
  "まい",
  "かい",
  "ゆう",
  "りん",
  "なぎ",
  "いつき",
  "あおい",
  "かほ",
  "そら",
  "たくみ",
  "えま",
];
const families = ["青木", "小川", "森", "田中", "中村", "石井", "山田", "渡辺"];
const colors = [
  0xf15a4a, 0x028fbb, 0xffbd22, 0x8154df, 0x19b78d, 0xfc70ae, 0x2e548b,
  0xff8733,
];
const activities = {
  school: ["通学中", "授業中", "今日は図工の時間に、好きな街の絵を描くんだ！"],
  clinic: [
    "通院中",
    "病院で受付中",
    "今日は定期健診です。帰りに少し歩こうと思って。",
  ],
  fire: [
    "消防署へ出勤中",
    "消防署で勤務中",
    "今日は消防署で訓練です。街の道を覚えるのも大事な仕事なんですよ。",
  ],
  hall: [
    "市役所へ移動中",
    "市役所で手続き中",
    "引っ越しの手続きをしに来ました。街の地図ももらえるかな。",
  ],
  station: [
    "駅へ通勤中",
    "駅で電車待ち",
    "駅まで歩いて、電車で仕事に行くんです。高架から見える海が好きでね。",
  ],
  work: [
    "出勤中",
    "仕事中",
    "今日はオフィスで打ち合わせ。お昼は近くのお店に寄ろうかな。",
  ],
  shop: [
    "お店へ移動中",
    "買い物中",
    "焼きたてのパンを買いに来ました。家族の分も買って帰ります。",
  ],
  park: [
    "公園へ移動中",
    "公園で休憩中",
    "木陰でひと休み。街にこういう場所があるとうれしいですね。",
  ],
  play: [
    "公園へ移動中",
    "公園で遊んでいる",
    "公園でおにごっこするんだ。夕ごはんまでには帰るよ！",
  ],
  stroll: [
    "散歩中",
    "散歩中",
    "いつもと違う道を歩くと、新しい発見がありますね。",
  ],
  night: [
    "夜の仕事へ",
    "夜勤中",
    "みんなが眠っている間も、街を支える仕事があるんですよ。",
  ],
};
export function network({ tiles, lines }) {
  const roads = new Map(),
    places = [];
  function node(x, z) {
    return { x, z, edges: [] };
  }
  function link(a, b) {
    a.edges.push(b);
    b.edges.push(a);
  }
  for (const [key, t] of Object.entries(tiles)) {
    if (t !== 1) continue;
    const [x, z] = key.split(",").map(Number);
    const sides = directions.map(([dx, dz]) =>
      node(x * 10 + dx * 4, z * 10 + dz * 4),
    );
    roads.set(key, sides);
    sides.forEach((side, i) => {
      const [dx, dz] = directions[i];
      const corner = node(side.x - dz * 4, side.z + dx * 4);
      link(side, corner);
      link(corner, sides[(i + 1) % 4]);
    });
  }
  for (const [key, sides] of roads) {
    const [x, z] = key.split(",").map(Number);
    sides.slice(0, 2).forEach((side, i) => {
      const [dx, dz] = directions[i];
      const neighbor = roads.get([x + dx, z + dz].join());
      if (neighbor) {
        // Join the two sidewalks across the tile boundary, never down the road centre.
        const across = neighbor[(i + 2) % 4];
        for (const a of side.edges)
          for (const b of across.edges) {
            if (Math.hypot(a.x - b.x, a.z - b.z) === 2) link(a, b);
          }
      }
    });
  }
  function attach(x, z, type, vertical = false) {
    const own = roads.get([x, z].join());
    if (own && type === "station") {
      places.push({ type, node: own[vertical ? 0 : 1] });
      return;
    }
    for (const [i, [dx, dz]] of directions.entries()) {
      const road = roads.get([x + dx, z + dz].join());
      if (!road) continue;
      const gate = node(
        x * 10 + dx * (type === "park" ? 0 : 4.55),
        z * 10 + dz * (type === "park" ? 0 : 4.55),
      );
      link(road[(i + 2) % 4], gate);
      places.push({ type, node: gate });
      break;
    }
  }
  for (const [key, t] of Object.entries(tiles)) {
    if (t > 1)
      attach(
        ...key.split(",").map(Number),
        services[t]?.key ?? ["", "", "home", "shop", "work", "park"][t],
      );
  }
  for (const line of lines)
    for (const p of [line.cells[0], line.cells.at(-1)])
      attach(...p, "station", line.vertical);
  return { roads, places };
}

function routes(home, places) {
  const queue = [home],
    prev = new Map([[home, null]]);
  for (const n of queue)
    for (const next of n.edges)
      if (!prev.has(next)) {
        prev.set(next, n);
        queue.push(next);
      }
  const options = {};
  for (const p of places) {
    if (!prev.has(p.node) || p.type === "home") continue;
    const path = [];
    for (let step = p.node; step; step = prev.get(step)) path.push(step);
    (options[p.type] ??= []).push(path.reverse());
  }
  options.stroll = queue
    .filter((n) => n !== home && n.edges.length > 1)
    .slice(2, 12)
    .map((n) => {
      const path = [];
      for (; n; n = prev.get(n)) path.push(n);
      return path.reverse();
    });
  return options;
}
function journey(points) {
  let distance = 0;
  const segments = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      dx = b.x - a.x,
      dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    segments.push({ a, dx, dz, start: distance, length });
    distance += length;
  }
  return { segments, distance };
}
export function residents(state) {
  const { places } = network(state);
  const homes = places.filter((p) => p.type === "home");
  if (!homes.length) return [];
  const count = Math.min(80, homes.length * 6, Math.ceil(state.pop / 12));
  const paths = new Map();
  return Array.from({ length: count }, (_, id) => {
    const home = homes[id % homes.length].node;
    if (!paths.has(home)) paths.set(home, routes(home, places));
    const options = paths.get(home);
    const civicRole = ["school", "clinic", "fire", "hall"][id % 12];
    const role = options[civicRole]?.length
      ? civicRole
      : [
          "work",
          "shop",
          "station",
          "park",
          "play",
          "work",
          "shop",
          "night",
          "park",
          "station",
        ][id % 10];
    const preferred =
      role === "play" ? "park" : role === "night" ? "work" : role;
    const dest = options[preferred]?.length
      ? preferred
      : ["shop", "park", "work", "station", "stroll"].find(
          (k) => options[k]?.length,
        );
    if (!dest) return null;
    const activity = dest === preferred ? role : dest;
    const choices = options[dest];
    const path = choices[(id * 7 + Math.floor(id / 3)) % choices.length];
    return {
      id,
      name:
        families[(id + Math.floor(id / names.length)) % families.length] +
        " " +
        names[id % names.length],
      color: colors[(id * 3) % colors.length],
      child: activity === "play" || activity === "school",
      activity,
      route: journey(path),
      visible: false,
    };
  }).filter(Boolean);
}
export function advance(people, state) {
  for (const p of people) {
    const { id, activity, route } = p;
    const offset = ((id * 37) % 97) / 97;
    const worker = ["station", "work", "school", "fire"].includes(activity);
    const start = worker
      ? 92 + offset * 15
      : activity === "night"
        ? 30 + offset * 10
        : activity === "play"
          ? 9 + offset * 12
          : 110 + offset * 25;
    const duration = worker
      ? 54 + offset * 11
      : activity === "night"
        ? 48
        : activity === "play"
          ? 18
          : 26 + offset * 9;
    let elapsed = (state.phase - start + 120) % 120;
    if (state.light !== "auto") {
      // Keep pedestrians moving even while the player holds the scenery fixed.
      const outside =
        state.light === "night"
          ? (id % 6 === 0 && !p.child) || activity === "night"
          : activity !== "night";
      elapsed = outside
        ? (state.lifeTime + offset * duration) % duration
        : duration + 1;
    }
    p.visible = elapsed < duration;
    if (!p.visible) {
      p.status = "在宅中";
      continue;
    }
    const travel = Math.min(
      duration * 0.44,
      Math.max(4, route.distance / (3.5 + offset)),
    );
    const returning = elapsed >= duration - travel;
    const moving = elapsed < travel || returning;
    const progress = Math.min(
      1,
      elapsed / travel,
      (duration - elapsed) / travel,
    );
    const dist = progress * route.distance;
    const seg =
      route.segments.find((s) => dist <= s.start + s.length) ||
      route.segments.at(-1);
    const f = (dist - seg.start) / seg.length;
    const lane = (offset - 0.5) * 0.57;
    p.x = seg.a.x + seg.dx * f + lane;
    p.z = seg.a.z + seg.dz * f + lane;
    p.angle = Math.atan2(seg.dx, seg.dz) + (returning ? Math.PI : 0);
    p.step = moving ? Math.sin(dist * 2.7) * 0.58 : 0;
    p.status = returning ? "帰宅中" : activities[activity][moving ? 0 : 1];
    p.returning = returning;
    if (!moving) {
      if (activity === "park" || activity === "play") {
        const theta = elapsed * (p.child ? 2 : 0.24) + id;
        p.x += Math.cos(theta) * (p.child ? 1.28 : 0.72);
        p.z += Math.sin(theta) * 0.82;
        p.angle = -theta;
        if (p.child) p.step = Math.sin(theta * 5) * 0.6;
      } else if (worker || activity === "night") {
        p.visible = activity === "station" && elapsed < travel + 2;
      } else {
        p.x += Math.sin(id) * 0.47;
        p.z += Math.cos(id) * 0.47;
      }
    }
  }
}
export function conversation(p, state, happy) {
  const line = p.returning
    ? p.activity === "school"
      ? "ただいま！ 学校で友だちと街の絵を描いたよ。"
      : p.child
        ? "いっぱい遊んだよ！ おなかがすいたから帰るね。"
        : "今日も一日おつかれさまです。これから家に帰ります。"
    : activities[p.activity][2];
  const impressions = {
    school: "学校まで歩いて行けるよ。帰り道に友だちと話すのが楽しみ！",
    clinic: "近くに病院があると、調子が悪いときにも心強いです。",
    fire: "道がつながっていると、私たちも住宅街にすぐに向かえます。",
    hall: "窓口で教えてもらったおかげで、手続きが一度で済みそうです。",
    station:
      "駅まで歩けるのが助かります。朝はホームから街を眺めるのが日課です。",
    work: "仕事帰りに寄れるお店が家の近くにあると、夕飯の支度が楽なんです。",
    park: "公園のベンチに座ると、風が気持ちいいんですよ。",
    play: "友だちと公園で遊ぶのがいちばん好き！ 今度は海の観覧車も見たいな。",
    shop: "買い物のついでに散歩もできるのが、この街のいいところです。",
    night: "夜道で家の窓に明かりが見えると、ほっとするんです。",
    stroll: state.lines.length
      ? "高架を走る電車、見ましたか？ 今度は乗ってみたいな。"
      : "もう少し散歩できる道が増えるとうれしいです。",
  };
  const comment =
    happy < 75 && !p.child && p.id % 2 === 0
      ? "近所に公園やお店がもっと増えるといいな。"
      : impressions[p.activity];
  return [line, comment];
}
