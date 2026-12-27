import { entryNames } from "../data/paper";
import rides from "../data/rides.json";
import chains from "../data/chains.json";
export { chains };
export const jobs = [...entryNames],
  cost = [20, 50, 80, 100, 150],
  // rare %, level 1 %, level 2 %, level 3 %
  odds = [
    [10, 100, 0, 0],
    [11, 100, 0, 0],
    [12, 100, 0, 0],
    [13, 95, 5, 0],
    [14, 90, 10, 0],
    [15, 85, 15, 0],
    [16, 77, 20, 3],
    [18, 69, 25, 6],
    [20, 60, 30, 10],
  ],
  expand = (capacity: number) => (capacity - 7) * 10;
export const size = 63;
const oldBuried = [0, 2, 4, 6, 10, 15, 19, 24, 28, 30, 32, 34];
export const buried = [0, 6, 56, 62, 10, 15, 19, 22, 28, 34, 46, 51];
export const soil = [
  14, 20, 42, 48, 8, 12, 50, 54, 7, 13, 49, 55, 2, 4, 58, 60, 1, 5, 57, 61, 21,
  27, 53,
];
const oldSoil = Array.from({ length: 35 }, (_, i) => 34 - i).filter(
  (i) => !oldBuried.includes(i),
);
const vacant = Array.from({ length: 35 }, (_, i) => i).filter(
  (i) => !buried.includes(i) && !soil.includes(i),
);
export const remap = (i: number) =>
  oldBuried.includes(i)
    ? buried[oldBuried.indexOf(i)]
    : i < 35
      ? soil[oldSoil.indexOf(i)]
      : buried.includes(i) || soil.includes(i)
        ? vacant[[...buried, ...soil].filter((k) => k >= 35).indexOf(i)]
        : i;
export const need = (i: number) =>
  buried.includes(i)
    ? 999
    : soil.includes(i)
      ? 1 + Math.floor(soil.indexOf(i) / 5)
      : 0;
export type Item = {
  id: number;
  c: number;
  l: number;
  p: boolean;
  rare?: boolean;
  uses?: number;
};
export const item = (
  c: number,
  l = 1,
  p = false,
  id = 0,
  rare = false,
): Item => ({
  c,
  l,
  p,
  id,
  rare,
});
export const charges = [3, 7, 15, 32, 68],
  values = [1, 3, 7, 15, 32];
export const box = (c: number, l: number, id = 0): Item => ({
  ...item(c, l, true, id),
  uses: charges[l - 1],
});
export const xpNeed = (l: number) =>
  l <= 5
    ? 2
    : l <= 10
      ? 3
      : l <= 20
        ? 4
        : l <= 40
          ? 5
          : l <= 60
            ? 6
            : l <= 100
              ? 8
              : 10;
export const limit = (g: Game) => 98 + 2 * g.level;
export const interval = (g: Game) =>
  Math.max(30, 60 - Math.floor(g.level / 10));
export const cap = (a: Item) =>
  a.c >= 40 ? 5 : a.p ? odds.length : a.rare ? 5 : 15;
export const code = (a: Item) =>
  a.c >= 40
    ? "bonus" + a.c + "-" + a.l
    : chains[a.c].id +
      "_" +
      (a.p ? "P" : a.rare ? "R" : "I") +
      String(a.l).padStart(2, "0");
export const nameOf = (a: Item) =>
  a.c >= 40
    ? [
        "迷你木箱 銀扣木箱 黃金寶箱 水晶寶箱 SR 皇家寶箱",
        "迷你電池 雙芯電池 高效電池 星光蓄電池 SR 能量核心",
        "單枚金幣 雙枚金幣 金幣小疊 金幣袋 星光金幣山",
        "烤雞腿 雙份雞腿 三支雞腿 四支雞腿 五支雞腿",
      ][a.c - 40].split(" ")[a.l - 1]
    : chains[a.c][a.p ? "producers" : a.rare ? "rare" : "levels"]![a.l - 1];
export const same = (a: Item, b: Item) =>
  a.c === b.c && a.l === b.l && a.p === b.p && !!a.rare === !!b.rare;
export const weight = (o: Item[]) =>
  o.reduce((s, a) => s + 2 ** (a.l - 1) * (a.rare ? 3 : 1), 0);
const r = (c: number, l = 1) => item(c, l, false, 0, true),
  m = item;
export const ends = [0, 3, 7, 11, 15, 20];
export const titles =
  "修好胡蘿蔔門架 修補地面 掛上魔魔胡胡招牌 擦亮青蘋果票窗 組裝售票台 固定蘋果屋頂 印出第一張票 架設香蕉電塔 串接燈泡 加固機房 啟動香蕉哥發電站 清掃鴨梨廣場 彩繪梨花步道 準備噴泉票券 點亮鴨梨噴泉 加固雙門柱 裝飾櫻桃拱門 擦亮櫻桃燈罩 試亮星燈 MOJO開園典禮".split(
    " ",
  );
export const story = [
  [m(0, 2)],
  [m(1, 2), m(1, 2), m(0, 3)],
  [m(0, 4), r(0)],
  [m(2, 2)],
  [m(2, 3), m(0, 2)],
  [m(1, 3), r(1)],
  [m(0, 4), r(2)],
  [m(0, 3), m(2, 3)],
  [m(3, 3), r(3)],
  [m(1, 4), m(0, 3)],
  [m(3, 4), r(0, 2)],
  [m(2, 4), r(2)],
  [m(1, 4), r(1, 2)],
  [m(4, 4), r(4)],
  [m(3, 5), r(3, 2)],
  [m(1, 5), m(0, 4)],
  [r(1, 3), m(4, 3)],
  [m(2, 5), r(2, 2)],
  [m(3, 5), r(3, 3)],
  [m(4, 5), r(4, 3), m(0, 5)],
];
export const rideChain = (k: number) => 5 + Math.floor(k / 3);
rides.forEach(([theme, ride], k) => {
  const c = rideChain(k),
    l = 3 + Math.floor(k / 6);
  jobs.push(theme + ride);
  cost.push(150 + 10 * k);
  titles.push(
    "鋪設" + ride + "基座",
    "安裝" + ride + "座艙",
    "佈置" + theme + "燈飾",
    ride + "試營運",
  );
  story.push(
    [m(c, l), m(1, 3)],
    [m(0, 4), r(c, 1)],
    [m(3, 3), m(c, l + 1)],
    [r(c, 2), m(4, 3), m(c, l)],
  );
  ends.push(story.length);
});
export function unlock(g: Game) {
  const c = rideChain(g.stage - 5);
  if (g.stage < 5 || g.stage >= jobs.length || (g.stage - 5) % 3) return;
  const a = item(c, 1, true, ++g.seq),
    j = free(g);
  if (j < 0) g.bag.push(a);
  else g.cells[j] = a;
  discover(g, a);
}
export function mission(stage: number, main: number) {
  return main < ends[stage + 1] ? story[main] : [];
}
export function start(now = Date.now(), seed = 123) {
  const cells = Array<Item | null>(size).fill(null);
  buried.forEach(
    (i, j) =>
      (cells[i] = item(
        j % 2,
        [8, 10, 12, 12][j] || 1 + ((j - 4) % 3),
        false,
        oldBuried[j] + 1,
      )),
  );
  [37, 38, 43, 44, 51, 52].forEach(
    (i, j) => (cells[remap(i)] = item(Math.floor(j / 2), 1, false, i + 1)),
  );
  cells[47] = item(0, 1, true, 48);
  cells[remap(49)] = item(1, 1, true, 50);
  return {
    v: 4,
    gems: 0,
    merged: {} as Record<string, number>,
    claimed: [] as string[],
    rev: 0,
    seed,
    seq: size,
    blocks: [] as number[],
    pending: [] as Item[],
    cells,
    opened: [] as number[],
    bag: [] as Item[],
    faces: [1, 2, 3].map((n) => (((seed % 14) + n - 1) % 14) + 1),
    bonuses: [
      bonus(seed / 4294967296),
      bonus(((Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296),
    ],
    stamina: 100,
    unlimited: false,
    elapsed: 0,
    legacyFame: 0,
    capacity: 8,
    known: cells
      .filter((_, i) => !need(i))
      .filter(Boolean)
      .map((a) => code(a!)),
    orders: [[item(0, 3)], [item(1, 2)], story[0]],
    main: 0,
    done: 0,
    sideDone: 0,
    kitCredits: 0,
    stage: 0,
    coins: 200,

    levelRewards: 0,
    xp: 0,
    level: 1,
    last: now,
    earned: 0,
    seconds: 0,
    booth: 1,
    skin: 0,
    page: 1,
    intro: 0,
    motion: true,
    sound: true,
    volume: 50,
    tap: true,
  };
}
export type Game = ReturnType<typeof start>;
export const locked = (g: Game, i: number) =>
  !g.opened.includes(i) &&
  ((soil.includes(i) && need(i) > g.stage) ||
    (!!g.cells[i] && (buried.includes(i) || g.blocks.includes(i))));
export const owned = (g: Game) => [
  ...g.cells.filter((a, i): a is Item => !!a && !locked(g, i)),
  ...g.bag,
];
export const popularity = (g: Game) => g.legacyFame + 5 * g.stage;
const facilityBonus = (g: Game) =>
  [0, 0, 0, 4, 8, 18][Math.min(5, g.stage)] + 2 * (g.booth - 1);
export const rate = (g: Game) =>
  g.stage < 2
    ? 0
    : Math.round(
        ([12, 18, 26][g.booth - 1] +
          [0, 6, 14][Math.max(0, Math.min(2, g.stage - 3))]) *
          (1 + Math.min(0.5, facilityBonus(g) / 100)),
      );
export const payout = (g: Game) => Math.round(g.earned + 1e-8);
export function settle(g: Game, time: number) {
  const now = Math.max(time, g.last);
  if (g.stamina < limit(g)) {
    const ms = interval(g) * 1000,
      total = g.elapsed + now - g.last;
    g.stamina = Math.min(limit(g), g.stamina + Math.floor(total / ms));
    g.elapsed = g.stamina === limit(g) ? 0 : total % ms;
  } else g.elapsed = 0;
  if (rate(g)) {
    const dt = Math.min(28800 - g.seconds, (now - g.last) / 1000);
    g.seconds += dt;
    g.earned += (dt * rate(g)) / 3600;
  }
  g.last = now;
}
export function free(g: Game, i = 0) {
  const d = (j: number) =>
    Math.abs((i % 7) - (j % 7)) +
    Math.abs(Math.floor(i / 7) - Math.floor(j / 7));
  return g.cells.reduce<number>(
    (k, a, j) => (!a && !locked(g, j) && (k < 0 || d(j) < d(k)) ? j : k),
    -1,
  );
}
function random(g: Game) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
function discover(g: Game, a: Item) {
  if (!g.known.includes(code(a))) g.known.push(code(a));
}

export function produce(g: Game, i: number) {
  const a = g.cells[i],
    open = g.cells.flatMap((v, j) => (!v && !locked(g, j) ? [j] : []));
  if (!a?.p || locked(g, i)) return "無法產出";
  if (!open.length) return "棋盤已滿，請收進背包";
  if (a.c < 40 && !g.unlimited && !g.stamina) return "雞腿不足";
  const j = open[Math.floor(random(g) * open.length)];
  if (a.c >= 40) {
    const roll = random(g) * 100,
      l = a.l - 1;
    g.cells[j] = item(
      a.c + 2,
      roll < 100 - 5 * l ? 1 : roll < 100 - Math.max(0, l - 1) ? 2 : 3,
      false,
      ++g.seq,
    );
    discover(g, g.cells[j]!);
    a.uses = a.uses! - 1;
    if (a.uses === 0) g.cells[i] = null;
    return j;
  }
  if (!g.unlimited) g.stamina--;
  const [chance, one, two] = odds[a.l - 1],
    rare = random(g) * 100 < chance,
    roll = random(g) * 100;
  const b = item(
    a.c,
    roll < one ? 1 : roll < one + two ? 2 : 3,
    false,
    ++g.seq,
    rare,
  );
  g.cells[j] = b;
  discover(g, b);
  return j;
}
export function move(g: Game, i: number, j: number) {
  const a = g.cells[i],
    b = g.cells[j];
  if (!a || locked(g, i) || i === j || j < 0 || j >= size) return "取消";
  if (b && same(a, b)) {
    if (a.l >= cap(a)) return "最高階";
    const n = item(a.c, a.l + 1, a.p, ++g.seq, a.rare);
    if (a.uses && b.uses)
      n.uses = Math.floor(
        ((a.uses + b.uses) * charges[a.l]) / (2 * charges[a.l - 1]),
      );
    if (locked(g, j)) g.opened.push(j);
    g.cells[i] = null;
    g.cells[j] = n;
    const key = code(n);
    g.merged[key] = (g.merged[key] || 0) + 1;
    discover(g, n);
    return "合成成功";
  }
  if (locked(g, j)) return "尚未解鎖";
  g.cells[j] = a;
  g.cells[i] = b;
  return "移動";
}
export function match(g: Game, o: Item[]) {
  const all = owned(g);
  return o.map((a) => {
    const i = all.findIndex((b) => same(a, b));
    return i < 0 ? 0 : all.splice(i, 1)[0].id;
  });
}
export function advance(g: Game) {
  if (++g.xp >= xpNeed(g.level)) {
    g.level++;
    g.xp = 0;
    g.levelRewards++;
    g.elapsed = Math.min(g.elapsed, interval(g) * 1000 - 1);
  }
}
export const levelGift = { stamina: 20, gems: 5 };
export function claimLevelRewards(g: Game) {
  const n = g.levelRewards;
  if (!n || g.page !== 0) return false;
  g.levelRewards = 0;
  g.stamina += n * levelGift.stamina;
  g.gems += n * levelGift.gems;
  if (g.stamina >= limit(g)) g.elapsed = 0;
  return true;
}
function bonus(n: number) {
  return n < 0.05 ? 41 : n < 0.15 ? 40 : 0;
}
export function prizes(g: Game, i: number) {
  return i === 2
    ? [40, 41].map((c) => box(c, g.main + 1 === ends[g.stage + 1] ? 2 : 1))
    : g.bonuses[i > 2 ? i - 1 : i]
      ? [box(g.bonuses[i > 2 ? i - 1 : i], 1)]
      : [];
}
export function redeem(g: Game, i: number) {
  const a = g.cells[i];
  if (!a || a.c < 42 || locked(g, i)) return 0;
  const n = values[a.l - 1];
  if (a.c === 42) g.coins += n;
  else {
    g.stamina += n;
    if (g.stamina >= limit(g)) g.elapsed = 0;
  }
  g.cells[i] = null;
  return n;
}
export function next(g: Game) {
  const pool = owned(g).filter((a) => a.c < 40 && a.p);
  const draw = () =>
    item(
      pool.length
        ? pool[Math.floor(random(g) * pool.length)].c
        : Math.floor(random(g) * Math.min(5, g.stage + 2)),
      1 + Math.floor(random(g) * Math.min(3, 2 + g.stage)),
    );
  const o = [draw()];
  if (o[0].l === 1 || random(g) < 0.45) o.push(draw());
  if (
    g.stage > 0 &&
    !g.orders.some((q, i) => i !== 2 && q.some((a) => a.rare)) &&
    random(g) < 0.15
  )
    o[0] = r(o[0].c, 1 + Math.floor(random(g) * 2));
  return o;
}
// Slot 2 is always the scripted mission. Bonus indices omit that slot.
export function syncOrders(g: Game) {
  const series = new Set(
    g.cells
      .filter((a, i) => a?.p && a.c < 12 && !locked(g, i))
      .map((a) => a!.c),
  );
  const count = Math.min(12, g.stage + 2, series.size);
  while (g.orders.length < count + 1) {
    const faces = Array.from({ length: 14 }, (_, i) => i + 1).filter(
      (n) => !g.faces.includes(n),
    );
    g.orders.push(next(g));
    g.faces.push(faces[Math.floor(random(g) * faces.length)]);
    g.bonuses.push(bonus(random(g)));
  }
}
export function submit(g: Game, i: number, expected = g.orders[i]) {
  if (expected !== g.orders[i]) return false;
  const o = g.orders[i];
  if (!o?.length) return false;
  const ids = match(g, o);
  if (ids.includes(0)) return false;
  g.cells = g.cells.map((a) => (a && ids.includes(a.id) ? null : a));
  g.bag = g.bag.filter((a) => !ids.includes(a.id));
  const w = weight(o);
  g.coins += 10 + 5 * w;
  for (const a of prizes(g, i)) {
    discover(g, a);
    a.id = ++g.seq;
    const j = free(g);
    if (j < 0) g.bag.push(a);
    else g.cells[j] = a;
  }
  g.done++;
  if (i === 2) {
    g.gems += ends.includes(g.main + 1) ? 5 : 2;
    g.main++;
  } else g.bonuses[i > 2 ? i - 1 : i] = bonus(random(g));
  const choices = Array.from({ length: 14 }, (_, k) => k + 1).filter(
    (n) => !g.faces.includes(n),
  );
  g.faces[i] = choices[Math.floor(random(g) * choices.length)];
  if (i !== 2 && ++g.sideDone % 4 === 0) g.kitCredits++;
  g.orders[i] = i === 2 ? mission(g.stage, g.main) : next(g);
  return true;
}
export function facilityKit(stage: number) {
  if (stage >= jobs.length || stage % 2) return null;
  const c = stage < 5 ? [0, 2, 3, 4, 1][stage] : rideChain(stage - 5);
  return item(c, stage < 8 ? 1 : stage < 17 ? 2 : 3, true);
}
function giveKit(g: Game, a: Item) {
  a.id = ++g.seq;
  const j = free(g);
  if (j < 0) g.bag.push(a);
  else g.cells[j] = a;
  discover(g, a);
}
export function kitOptions(g: Game) {
  const levels = new Map<number, number>();
  for (const a of owned(g))
    if (a.p && a.c < 12) levels.set(a.c, Math.max(a.l, levels.get(a.c) || 1));
  return [...levels]
    .sort(([a], [b]) => a - b)
    .map(([c, l]) => item(c, Math.min(5, Math.max(1, l - 2)), true));
}
export function chooseKit(g: Game, c: number) {
  const a = kitOptions(g).find((a) => a.c === c);
  if (!a || !g.kitCredits) return false;
  g.kitCredits--;
  giveKit(g, a);
  syncOrders(g);
  return true;
}
export function repair(g: Game) {
  const s = g.stage;
  if (s >= jobs.length || g.main !== ends[s + 1] || g.coins < cost[s])
    return false;
  g.coins -= cost[s];

  g.stage++;
  advance(g);
  unlock(g);
  g.orders[2] = mission(g.stage, g.main);

  if (s < 4) {
    const a = item([2, 3, 4, 0][s], 1, true);
    if (s < 3) giveKit(g, a);
    for (const level of [2 + s, 4 + s, 9 + s])
      g.pending.push(item(a.c, level, false, ++g.seq));
    placeBlocks(g);
  }
  const gift = facilityKit(s);
  if (gift) giveKit(g, gift);
  syncOrders(g);
  return true;
}

// Keep the submission slot stable even when the visible cards change order.
export function orderCards(g: Game) {
  return g.orders
    .map((o, i) => {
      const ids = match(g, o);
      const open = true;
      return { o, i, ids, open, ready: open && !ids.includes(0) };
    })
    .filter((card) => card.o.length)
    .sort(
      (a, b) =>
        Number(b.ready) - Number(a.ready) ||
        Number(b.i === 2) - Number(a.i === 2),
    );
}
export function mergePairs(g: Game) {
  const pairs: number[][] = [];
  g.cells.forEach((a, i) => {
    if (!a || a.l >= cap(a) || locked(g, i)) return;
    g.cells.forEach((b, j) => {
      if (b && (j > i || locked(g, j)) && same(a, b)) pairs.push([i, j]);
    });
  });
  return pairs;
}

export function placeBlocks(g: Game) {
  if (!g.pending.length) return;
  const slots = soil
    .filter((i) => !locked(g, i) && !g.cells[i] && !g.opened.includes(i))
    .reverse();
  let free = g.cells.filter((a, i) => !a && !locked(g, i)).length;
  while (slots.length && g.pending.length && free > 8) {
    const i = slots.shift()!;
    g.cells[i] = g.pending.shift()!;
    g.blocks.push(i);
    free--;
  }
}

export function rewards(g: Game) {
  const out: { key: string; title: string; n: number }[] = [];
  const add = (key: string, title: string, n: number) => {
    if (!g.claimed.includes(key)) out.push({ key, title, n });
  };
  for (const id of new Set(g.known)) {
    const a = id.startsWith("bonus")
      ? item(+id.slice(5, 7), +id.slice(-1))
      : item(
          +id.slice(1, 3) - 1,
          +id.slice(-2),
          id[4] === "P",
          0,
          id[4] === "R",
        );
    add("book:" + id, "圖鑑 · " + nameOf(a), 1);
  }
  for (const [id, count] of Object.entries(g.merged)) {
    const a = id.startsWith("bonus")
      ? item(+id.slice(5, 7), +id.slice(-1))
      : item(
          +id.slice(1, 3) - 1,
          +id.slice(-2),
          id[4] === "P",
          0,
          id[4] === "R",
        );
    for (const t of [1, 50, 100])
      if (count >= t)
        add(
          id + ":" + t,
          nameOf(a) + " · 合成 " + t + " 次",
          t === 1 ? 1 : t === 50 ? 5 : 10,
        );
  }
  for (const t of [5, 10, 25, 50, 100, 200, 500, 1000])
    if (g.done >= t) add("orders:" + t, "累計交付 " + t + " 張訂單", 5);
  return out;
}
export function claim(g: Game, key?: string) {
  const list = rewards(g).filter(
    (a) =>
      !key ||
      (key === "achievements"
        ? !a.key.startsWith("book:")
        : key === "book"
          ? a.key.startsWith("book:")
          : a.key === key),
  );
  for (const a of list) {
    g.gems += a.n;
    g.claimed.push(a.key);
  }
  return list.reduce((n, a) => n + a.n, 0);
}
export function spend(g: Game, fast: boolean) {
  const n = fast ? 3 : 20;
  if (
    g.gems < n ||
    (fast
      ? g.stage < 2 || g.seconds >= 28800
      : g.unlimited || g.stamina >= limit(g))
  )
    return false;
  g.gems -= n;
  if (fast) {
    const dt = Math.min(3600, 28800 - g.seconds);
    g.seconds += dt;
    g.earned += (rate(g) * dt) / 3600;
  } else {
    g.stamina += 100;
    g.elapsed = 0;
  }
  return true;
}
