import waves from "./sound/waves.mp3?inline";
import rain from "./sound/rain.mp3?inline";
import birds from "./sound/birds.mp3?inline";
import train from "./sound/train.mp3?inline";
import { trainPosition } from "./rail";
import { burstPeriod, showFireworks } from "./festival";

export function soundscape() {
  let ctx, master, loading, lastBurst, lastBolt;
  const tracks = {};
  async function init() {
    const urls = { waves, rain, birds, train };
    for (const [name, url] of Object.entries(urls)) {
      const data = Uint8Array.from(atob(url.split(",")[1]), (c) =>
        c.charCodeAt(0),
      );
      const src = ctx.createBufferSource();
      src.buffer = await ctx.decodeAudioData(data.buffer);
      src.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain).connect(master);
      src.start();
      tracks[name] = gain.gain;
    }
  }
  async function start() {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
    }
    await ctx.resume();
    await (loading ??= init());
  }
  // A short noise impulse and a rolling low-frequency tail follow the flash.
  function rumble(storm, volume, delay) {
    const duration = storm ? 3.3 : 1.5;
    const buffer = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * duration),
      ctx.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    let low = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / ctx.sampleRate;
      const noise = Math.random() * 2 - 1;
      low += (noise - low) * 0.023;
      const envelope = storm ? 0.64 + 0.33 * Math.cos(13 * t) : 1;
      samples[i] =
        (low * 3 + noise * 0.21 * Math.exp(-12 * t)) *
        Math.exp((-5 * t) / duration) *
        envelope *
        volume;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(master);
    src.start(ctx.currentTime + delay);
  }
  function update(p, weather, level, state, volume) {
    if (!ctx) return;
    const now = ctx.currentTime,
      time = state.lifeTime;
    const dist = (x, z) => Math.hypot(p.x - x, p.z - z);
    const sea = Math.max(0, Math.min(1, (p.z + 6) / 66));
    let rail = 0;
    for (const line of state.lines) {
      const q = trainPosition(line);
      if (line.clock % (line.length * 0.95 + 2) > 2)
        rail = Math.max(rail, Math.max(0, 1 - dist(q.x, q.z) / 42));
    }
    const mix = {
      rain: weather.wet ? (weather.sky === "storm" ? 0.82 : 0.58) : 0,
      waves: 0.055 + 0.61 * sea,
      train: rail * 0.56,
      birds:
        (1 - level.dark) *
        (weather.wet ? 0.035 : weather.snow ? 0.08 : 0.32) *
        (1 - 0.7 * sea),
    };
    master.gain.setTargetAtTime(volume / 100, now, 0.035);
    for (const [name, param] of Object.entries(tracks))
      param.setTargetAtTime(mix[name], now, 0.24);
    const burst = Math.floor((time - 1) / burstPeriod),
      bolt = Math.floor((time - 5) / 11);
    if (
      volume &&
      lastBurst !== undefined &&
      burst !== lastBurst &&
      showFireworks(weather.season, level.dark)
    ) {
      const d = dist(30, 106);
      rumble(false, 0.58 * Math.max(0, 1 - d / 175), d / 343);
    }
    if (
      volume &&
      lastBolt !== undefined &&
      bolt !== lastBolt &&
      weather.sky === "storm"
    )
      rumble(true, 0.63, 0.4);
    lastBurst = burst;
    lastBolt = bolt;
  }
  function mute() {
    if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
  }
  document.addEventListener("visibilitychange", mute);
  return { start, update, mute };
}
