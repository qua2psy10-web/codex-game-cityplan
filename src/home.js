export const furniture = {
  sofa: "ソファ",
  table: "テーブル",
  bed: "ベッド",
  shelf: "本棚",
  plant: "観葉植物",
  lamp: "ランプ",
  tv: "テレビ",
  empty: "空ける",
};
export const starterRoom = () => [
  "shelf",
  "plant",
  "lamp",
  "bed",
  "sofa",
  "table",
  "",
  "",
  "plant",
  "",
  "",
  "tv",
];
export const cellPos = (i) => ({
  x: (i % 4) * 3 - 4.5,
  z: Math.floor(i / 4) * 3 - 3,
});
export const cellAt = (x, z) =>
  Math.abs(x) < 6 && Math.abs(z) < 4.5
    ? Math.floor((z + 4.5) / 3) * 4 + Math.floor((x + 6) / 3)
    : -1;
export function routeTo(layout, start, end) {
  const queue = [[start]],
    seen = new Set([start]);
  for (const path of queue) {
    const i = path.at(-1);
    if (i === end) return path.slice(1);
    for (const j of [i - 4, i + 4, i - 1, i + 1]) {
      if (
        j < 0 ||
        j >= 12 ||
        layout[j] ||
        seen.has(j) ||
        Math.abs((j % 4) - (i % 4)) > 1
      )
        continue;
      queue.push([...path, j]);
      seen.add(j);
    }
  }
  return null;
}
export function canPlace(layout, i) {
  if (i === 10) return false;
  const trial = layout.slice();
  trial[i] = "occupied";
  // Removing furniture can expose a recess behind other pieces.
  // Keep existing walkable spaces accessible while the player rearranges.
  return (
    trial.filter((piece) => !piece).length >= 2 &&
    trial.every(
      (piece, j) =>
        piece ||
        routeTo(trial, 10, j) !== null ||
        routeTo(layout, 10, j) === null,
    )
  );
}
export function chooseHouse(tiles) {
  return Object.keys(tiles)
    .filter((k) => tiles[k] === 2)
    .map((k) => k.split(",").map(Number))
    .sort(([x, z], [u, v]) => (v - z) * 20 + Math.abs(x) - Math.abs(u))[0];
}
