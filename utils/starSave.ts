import {
  start,
  cfg,
  charges,
  fraction,
  prepareBox,
  activeMode,
  code,
  owned,
  syncOrders,
  remap,
  unlock,
  jobs,
  advance,
  limit,
  interval,
  xpNeed,
  buried,
  cap,
  soil,
  ends,
  mission,
  type Game,
  type Item,
} from "./star";
const key = "starpark:v1";
export function valid(g: Game) {
  try {
    const int = (v: number) => Number.isSafeInteger(v) && v >= 0;
    const check = (a: Item) =>
      a &&
      int(a.id) &&
      int(a.c) &&
      (a.faceValue === undefined ||
        (a.c >= 42 && int(a.faceValue) && a.faceValue > 0)) &&
      (a.denominations === undefined ||
        (Array.isArray(a.denominations) &&
          a.denominations.length === 5 &&
          a.denominations.every((n) => int(n) && n > 0))) &&
      (a.c < 12 ||
        (a.c >= 40 &&
          a.c <= 43 &&
          !a.rare &&
          a.p === a.c < 42 &&
          (!a.p ||
            (Number.isInteger(a.uses) &&
              a.uses! > 0 &&
              (a.drops
                ? Array.isArray(a.drops) &&
                  a.drops.length === a.uses &&
                  a.drops.every((l) => int(l) && l >= 1 && l <= 5) &&
                  int(a.full!) &&
                  a.full! > 0 &&
                  fraction(a) <= 1
                : a.uses! <= charges[a.l - 1]))))) &&
      int(a.l) &&
      a.l >= 1 &&
      a.l <= cap(a) &&
      (a.rare === undefined || typeof a.rare === "boolean") &&
      !(a.rare && a.p) &&
      typeof a.p === "boolean";
    if (
      !g ||
      g.v !== 4 ||
      Object.entries(start()).some(
        ([k, v]) =>
          typeof g[k as keyof Game] !== typeof v ||
          (Array.isArray(v) && !Array.isArray(g[k as keyof Game])),
      )
    )
      return false;
    const all = [
      ...g.cells.filter((a): a is Item => a !== null),
      ...g.bag,

      ...g.pending,
    ];
    return (
      g.cells.length === 63 &&
      g.blocks.every((i) => soil.includes(i)) &&
      all.every((a) => check(a) && a.id > 0 && a.id <= g.seq) &&
      new Set(all.map((a) => a.id)).size === all.length &&
      g.orders.length >= 3 &&
      g.orders.length <= 13 &&
      g.orders.every(
        (o, i) =>
          Array.isArray(o) &&
          o.length <= 3 &&
          (i === 2 || o.length) &&
          o.every((a) => check(a) && !a.p && a.c < 12),
      ) &&
      g.opened.every((i) => buried.includes(i) || g.blocks.includes(i)) &&
      g.known.every((s) =>
        /^(bonus4[0-3]-[1-5]|G(0[1-9]|1[012])_(I(0[1-9]|1[0-5])|R0[1-5]|P0[1-9]))$/.test(
          s,
        ),
      ) &&
      Object.values(g).every(
        (v) => typeof v !== "number" || (Number.isFinite(v) && v >= 0),
      ) &&
      [
        g.stage,
        g.page,
        g.intro,
        g.level,
        g.coins,
        g.stamina,
        g.legacyFame,

        g.rev,
        g.booth,
        g.skin,
        g.seq,
        g.xp,
        g.main,
        g.done,
      ].every(int) &&
      g.main >= ends[g.stage] &&
      g.main <= (ends[g.stage + 1] ?? ends.at(-1)!) &&
      !!g.orders[2].length === !!mission(g.stage, g.main).length &&
      int(g.sideDone) &&
      int(g.kitCredits) &&
      g.kitCredits <= g.sideDone &&
      int(g.multiplier) &&
      typeof g.music === "boolean" &&
      int(g.musicVolume) &&
      g.musicVolume <= 100 &&
      int(g.giftGems) &&
      int(g.legacyLegs) &&
      int(g.levelRewards) &&
      g.levelRewards < g.level &&
      g.level >= 1 &&
      g.stage <= jobs.length &&
      int(g.gems) &&
      g.claimed.every((k) => typeof k === "string") &&
      Object.entries(g.merged).every(
        ([k, v]) =>
          int(v) && /^(bonus4[0-3]-[1-5]|G(0[1-9]|1[012])_[IPR]\d\d)$/.test(k),
      ) &&
      g.booth >= 1 &&
      g.booth <= 3 &&
      g.page <= 2 &&
      g.skin < 3 &&
      g.seconds <= cfg.economy.maxSeconds &&
      int(g.capacity) &&
      g.capacity >= 1 &&
      g.xp < xpNeed(g.level) &&
      g.elapsed < interval(g) * 1000 &&
      g.faces.length === g.orders.length &&
      new Set(g.faces).size === g.faces.length &&
      g.faces.every((n) => int(n) && n > 0 && n <= 14) &&
      g.bonuses.length === g.orders.length - 1 &&
      g.bonuses.every((n) => [0, 40, 41].includes(n))
    );
  } catch {
    return false;
  }
}
let db: IDBDatabase | undefined;
export function migrate(g: Game) {
  const clean = (_: string, value: unknown) =>
    ["refresh", "energy", "tick", "left", "end"].includes(_)
      ? undefined
      : value;
  const v = JSON.parse(JSON.stringify(g, clean)) as Game;
  if (v.v === 1 && v.cells.length === 56) {
    const row = [0, 1, 2, 3, 4, 5, 6].map((i) => start().cells[remap(i)]);
    for (const a of row) if (a) a.id = ++v.seq;
    v.cells = [...row, ...v.cells];
    v.opened = v.opened.map((i) => i + 7);
    v.blocks = [];
    v.pending = [];
    v.v = 2;
    v.main = ends[v.stage];
    v.orders[2] = mission(v.stage, v.main);
  }
  if (v.v === 2) {
    const old = v as Game & { cab?: Item[]; mail?: Item[]; stars?: number };
    v.bag.push(...(old.cab ?? []), ...(old.mail ?? []));
    delete old.cab;
    delete old.mail;
    delete old.stars;
    v.v = 3;
    v.xp = 0;
    v.level = 1;
    v.levelRewards = 0;
    v.stamina = 100;
    v.elapsed = 0;
    v.legacyFame = v.done;
    if (v.main <= 20) {
      v.level =
        1 +
        Math.floor(Math.min(v.main, 10) / 2) +
        Math.floor(Math.max(0, v.main - 10) / 3);
      v.xp = v.main <= 10 ? v.main % 2 : (v.main - 10) % 3;
    }
    v.stamina = limit(v);
    v.levelRewards = 0;
    v.faces = [1, 2, 3];
    v.bonuses = [0, 0];
  }
  if (v.v === 3 && v.cells.length === 63) {
    const cells = v.cells.slice();
    v.cells.forEach((a, i) => (cells[remap(i)] = a));
    v.cells = cells;
    v.opened = v.opened.map(remap);
    v.blocks = v.blocks.map(remap);
    v.v = 4;
    v.gems = 0;
    v.claimed = [];
    v.merged = {};
    if (v.stage === 5) {
      v.orders[2] = mission(v.stage, v.main);
      unlock(v);
    }
  }
  if (v.v === 4 && v.levelRewards === undefined) v.levelRewards = 0;
  if (v.v === 4) {
    v.music ??= v.sound && v.volume > 0;
    v.musicVolume ??= cfg.audio.music;
    v.multiplier ??= 1;
    v.multiplier = activeMode(v)[0];
    delete (v as Game & { misses?: number[] }).misses;
    // Retire legacy batteries before applying the new one-level cap.
    const retire = (a: Item | null) => {
      if (a?.c !== 41) return false;
      if (a.l > 1) return true;
      if (!a.drops && a.uses && a.uses <= charges[0])
        prepareBox(v, a, fraction(a), true);
      return false;
    };
    v.cells = v.cells.map((a) => (retire(a) ? null : a));
    v.bag = v.bag.filter((a) => !retire(a));
    v.bonuses = v.bonuses.map((n) => (n === 41 ? 0 : n));
    v.known = v.known.filter((id) => !/^bonus41-[2-5]$/.test(id));
    for (let l = 2; l <= 5; l++) delete v.merged["bonus41-" + l];
    v.giftGems ??= v.levelRewards * 5;
    v.legacyLegs ??= v.levelRewards * 20;
    if (Number.isSafeInteger(v.xp) && v.xp >= xpNeed(v.level) && v.xp < 100) {
      const credit = v.xp;
      v.xp = 0;
      for (let i = 0; i < credit; i++) advance(v);
    }
    v.elapsed = Math.min(v.elapsed, interval(v) * 1000 - 1);
    v.seconds = Math.min(v.seconds, cfg.economy.maxSeconds);
    v.unlimited = cfg.features.unlimited && (v.unlimited ?? false);
    v.sideDone ??= 0;
    v.kitCredits ??= 0;
  }
  if (valid(v)) {
    if (v.levelRewards) {
      v.gems += v.giftGems;
      v.stamina += v.legacyLegs;
      v.levelRewards = v.giftGems = v.legacyLegs = 0;
    }
    for (const a of [...v.cells, ...v.bag])
      if (a?.uses && !a.drops) prepareBox(v, a, fraction(a));
    // A missing obstacle cannot be merged. Keep its tile open after reuse.
    for (const i of [...buried, ...v.blocks])
      if (!v.cells[i] && !v.opened.includes(i)) v.opened.push(i);
    v.known = [
      ...new Set([
        ...v.known,
        ...owned(v).map(code),
        ...Object.keys(v.merged).filter((id) => id.startsWith("bonus")),
      ]),
    ];
    syncOrders(v);
  }
  return v;
}
export async function load() {
  let best: Game | undefined;
  let backup = "";
  function read(raw: string) {
    try {
      const parsed = JSON.parse(raw);
      const g = migrate(parsed);
      if (valid(g) && (!best || best.rev < g.rev)) {
        best = g;
        backup = parsed.v < 4 ? raw : "";
      }
    } catch {}
  }
  try {
    for (const i of [0, 1]) read(localStorage.getItem(key + i) || "");
  } catch {}
  try {
    const req = indexedDB.open(key, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("game");
    db = await new Promise<IDBDatabase>((res, rej) => {
      req.onsuccess = () => res(req.result);
      req.onerror = rej;
    });
    const q = db.transaction("game").objectStore("game").getAll();
    await new Promise<void>((res, rej) => {
      q.onsuccess = () => {
        q.result.forEach(read);
        res();
      };
      q.onerror = rej;
    });
  } catch {}
  if (backup)
    try {
      localStorage.setItem("starpark:backup-pre-v4", backup);
    } catch {}
  return best;
}
export function store(g: Game) {
  const raw = JSON.stringify(g),
    i = g.rev % 2;
  try {
    db?.transaction("game", "readwrite").objectStore("game").put(raw, i);
  } catch {}
  try {
    localStorage.setItem(key + i, raw);
    return true;
  } catch {
    return !!db;
  }
}
