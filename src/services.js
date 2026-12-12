export const services = {
  10: {
    name: "学校",
    key: "school",
    price: 2400,
    upkeep: 12,
    description: "通学できる住宅1棟につき定員＋10人",
    color: 0xe48639,
    symbol: "学",
  },
  11: {
    name: "病院",
    key: "clinic",
    price: 3600,
    upkeep: 22,
    description: "通院できる住宅の割合で満足度＋最大8ポイント",
    color: 0x039f9a,
    symbol: "＋",
  },
  12: {
    name: "消防署",
    key: "fire",
    price: 2800,
    upkeep: 14,
    description: "消防署が守る住宅の割合で満足度＋最大6ポイント",
    color: 0xd9372c,
    symbol: "消",
  },
  13: {
    name: "市役所",
    key: "hall",
    price: 4800,
    upkeep: 20,
    description: "手続きに行ける住宅の割合で税収＋最大15％",
    color: 0x4266a9,
    symbol: "市",
  },
};
export const kinds = Object.keys(services).map(Number);

// Routes and coverage use the same connected sidewalk components.
export function coverage(tiles, places) {
  const report = { homes: 0, upkeep: 0 };
  for (const kind of kinds) report[kind] = { count: 0, active: 0, homes: 0 };
  for (const t of Object.values(tiles)) {
    if (t === 2) report.homes++;
    if (services[t]) {
      report[t].count++;
      report.upkeep += services[t].upkeep;
    }
  }
  const components = new Map();
  for (const { type, node } of places) {
    if (!components.has(node)) {
      const district = new Set();
      const queue = [node];
      components.set(node, district);
      for (const n of queue)
        for (const edge of n.edges)
          if (!components.has(edge)) {
            components.set(edge, district);
            queue.push(edge);
          }
    }
    components.get(node).add(type);
  }
  for (const { type, node } of places)
    for (const kind of kinds) {
      const key = services[kind].key;
      if (type === key) report[kind].active++;
      if (type === "home" && components.get(node).has(key))
        report[kind].homes++;
    }
  const homes = Math.max(1, report.homes);
  report.capacity = report[10].homes * 10;
  report.happiness = (report[11].homes * 8 + report[12].homes * 6) / homes;
  report.taxRate = (0.15 * report[13].homes) / homes;
  return report;
}
