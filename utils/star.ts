import { entryNames } from "../data/paper";
import rides from "../data/rides.json";
import chains from "../data/chains.json";
export { chains };
import cfg from "../data/game-config.json";
export { cfg };
const { player, economy, orders, facilities, generators } = cfg;
export const jobs = [...entryNames],
  cost = facilities.cost,
  odds = generators.odds,
  expand = (capacity: number) =>
    (capacity - cfg.inventory.size + 1) * cfg.inventory.step;
export const size = 63;
const oldBuried = [0, 2, 4, 6, 10, 15, 19, 24, 28, 30, 32, 34];
export const { buried, soil } = cfg.board;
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
      ? 1 + Math.floor(soil.indexOf(i) / cfg.board.batch)
      : 0;
export type Item = {
  id: number;
  c: number;
  l: number;
  p: boolean;
  rare?: boolean;
  uses?: number;
  denominations?: number[];
  faceValue?: number;
  drops?: number[];
  full?: number;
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
  values = economy.values;
export const box = (c: number, l: number, id = 0): Item => ({
  ...item(c, l, true, id),
  uses: charges[l - 1],
});
const tier = (l: number) =>
  cfg.leveling.tiers.find((t) => l <= t[0]) ?? cfg.leveling.tiers.at(-1)!;
export const xpNeed = (l: number) => tier(l)[1];
export const limit = (g: Game) =>
  player.initial + player.perLevel * (g.level - 1);
export const interval = (g: Game) =>
  Math.max(
    player.minimum,
    player.recovery - Math.floor(g.level / player.speedStep),
  );
export const cap = (a: Item) =>
  a.c === 41 ? 1 : a.c >= 40 ? 5 : a.p ? odds.length : a.rare ? 5 : 15;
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
        "雞腿寶箱",
        "單枚金幣 雙枚金幣 金幣小疊 金幣袋 星光金幣山",
        "烤雞腿 雙份雞腿 三支雞腿 四支雞腿 五支雞腿",
      ][a.c - 40].split(" ")[a.l - 1]
    : chains[a.c][a.p ? "producers" : a.rare ? "rare" : "levels"]![a.l - 1];
export const same = (a: Item, b: Item) =>
  a.c === b.c && a.l === b.l && a.p === b.p && !!a.rare === !!b.rare;
export const weight = (o: Item[]) =>
  o.reduce((s, a) => s + 2 ** (a.l - 1) * (a.rare ? 3 : 1), 0);
export const ends = facilities.ends;
export const titles =
  "修好胡蘿蔔門架 修補地面 掛上魔魔胡胡招牌 擦亮青蘋果票窗 組裝售票台 固定蘋果屋頂 印出第一張票 架設香蕉電塔 串接燈泡 加固機房 啟動香蕉哥發電站 清掃鴨梨廣場 彩繪梨花步道 準備噴泉票券 點亮鴨梨噴泉 加固雙門柱 裝飾櫻桃拱門 擦亮櫻桃燈罩 試亮星燈 MOJO開園典禮".split(
    " ",
  );
export const story = orders.story.map((o) =>
  o.map(([c, l, r]) => item(c, l, false, 0, !!r)),
);
export const rideChain = (k: number) => 5 + Math.floor(k / 3);
rides.forEach(([theme, ride], k) => {
  jobs.push(theme + ride);

  titles.push(
    "鋪設" + ride + "基座",
    "安裝" + ride + "座艙",
    "佈置" + theme + "燈飾",
    ride + "試營運",
  );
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
  const cells = cfg.board.initial.map((a) =>
    a ? item(a[0], a[1], !!a[2], a[3]) : null,
  );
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
    stamina: player.initial,

    multiplier: 1,
    giftGems: 0,
    legacyLegs: 0,
    unlimited: false,
    elapsed: 0,
    legacyFame: 0,
    capacity: cfg.inventory.size,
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
    coins: economy.coins,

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
    volume: cfg.audio.effects,
    music: true,
    musicVolume: cfg.audio.music,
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
        (economy.rates[g.booth - 1] +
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
    const dt = Math.min(economy.maxSeconds - g.seconds, (now - g.last) / 1000);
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
  const mode = activeMode(g),
    paid = !g.unlimited || !cfg.features.unlimited;
  if (a.c < 40 && paid && g.stamina < mode[3]) return "雞腿不足";
  const j = open[Math.floor(random(g) * open.length)];
  if (a.c >= 40) {
    if (!a.drops) prepareBox(g, a, a.uses! / charges[a.l - 1]);
    const n = a.drops!.pop()!;
    g.cells[j] = item(a.c + 2, n, false, ++g.seq);
    g.cells[j]!.faceValue = (a.denominations ?? values)[n - 1];
    discover(g, g.cells[j]!);
    a.uses = a.uses! - 1;
    if (a.uses === 0) g.cells[i] = null;
    return j;
  }
  if (paid) g.stamina -= mode[3];
  const b = rollDrop(g, a, mode);
  b.id = ++g.seq;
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
    if (a.uses && b.uses) prepareBox(g, n, (fraction(a) + fraction(b)) / 2);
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
    g.gems += tier(g.level)[2];
    g.stamina += cfg.leveling.stamina;
    g.level++;
    g.xp = 0;

    g.elapsed = Math.min(g.elapsed, interval(g) * 1000 - 1);
  }
}
function bonus(n: number) {
  return n < orders.chest ? 40 : 0;
}
export function prizes(g: Game, i: number) {
  if (i === -1) return [];
  return i === 2
    ? [box(40, g.main + 1 === ends[g.stage + 1] ? 2 : 1)]
    : g.bonuses[i > 2 ? i - 1 : i]
      ? [box(g.bonuses[i > 2 ? i - 1 : i], 1)]
      : [];
}
export function redeem(g: Game, i: number) {
  const a = g.cells[i];
  if (!a || a.c < 42 || locked(g, i)) return 0;
  const n = a.faceValue ?? values[a.l - 1];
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
  if (o[0].l === 1 || random(g) < orders.extra) o.push(draw());
  if (
    g.stage > 0 &&
    !g.orders.some((q, i) => i !== 2 && q.some((a) => a.rare)) &&
    random(g) < orders.rare
  )
    o[0] = item(o[0].c, 1 + Math.floor(random(g) * 2), false, 0, true);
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
// Derived card never occupies a saved order slot.
function surplus(g: Game) {
  const reserved = match(g, g.orders[2]);
  return owned(g)
    .filter((a) => a.rare && a.l === cap(a) && !reserved.includes(a.id))
    .slice(0, 2);
}
export function submit(g: Game, i: number, expected = g.orders[i]) {
  const temporary = i === -1;
  const o = temporary ? surplus(g) : g.orders[i];
  if (
    !o?.length ||
    (temporary
      ? o.length !== 2 || !o.every((a, k) => expected?.[k]?.id === a.id)
      : expected !== o)
  )
    return false;
  const ids = temporary ? o.map((a) => a.id) : match(g, o);
  if (ids.includes(0)) return false;
  g.cells = g.cells.map((a) => (a && ids.includes(a.id) ? null : a));
  g.bag = g.bag.filter((a) => !ids.includes(a.id));
  const w = weight(o);
  g.coins += orders.base + orders.unit * w;
  for (const a of prizes(g, i)) {
    prepareBox(g, a);
    discover(g, a);
    a.id = ++g.seq;
    const j = free(g);
    if (j < 0) g.bag.push(a);
    else g.cells[j] = a;
  }
  g.done++;
  if (i !== 2 && ++g.sideDone % orders.kitEvery === 0) g.kitCredits++;
  if (temporary) return true;
  if (i === 2) {
    g.gems += ends.includes(g.main + 1) ? orders.finalGems : orders.gems;
    g.main++;
  } else g.bonuses[i > 2 ? i - 1 : i] = bonus(random(g));
  const choices = Array.from({ length: 14 }, (_, k) => k + 1).filter(
    (n) => !g.faces.includes(n),
  );
  g.faces[i] = choices[Math.floor(random(g) * choices.length)];

  g.orders[i] = i === 2 ? mission(g.stage, g.main) : next(g);
  return true;
}
export function facilityKit(stage: number) {
  if (stage >= jobs.length || stage % facilities.giftEvery) return null;
  const c = stage < 5 ? [0, 2, 3, 4, 1][stage] : rideChain(stage - 5);
  return item(
    c,
    1 + facilities.giftSteps.filter((n) => stage >= n).length,
    true,
  );
}
function giveItem(g: Game, a: Item) {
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
  giveItem(g, a);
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
  const chest = box(41, 1);
  prepareBox(g, chest);
  giveItem(g, chest);
  unlock(g);
  g.orders[2] = mission(g.stage, g.main);

  if (s < 4) {
    const a = item([2, 3, 4, 0][s], 1, true);
    if (s < 3) giveItem(g, a);
    for (const level of [2 + s, 4 + s, 9 + s])
      g.pending.push(item(a.c, level, false, ++g.seq));
    placeBlocks(g);
  }
  const gift = facilityKit(s);
  if (gift) giveItem(g, gift);
  syncOrders(g);
  return true;
}

// Keep the submission slot stable even when the visible cards change order.
export function orderCards(g: Game) {
  const extra = surplus(g);
  const cards = g.orders
    .map((o, i) => {
      const ids = match(g, o);
      const open = true;
      return { o, i, ids, open, ready: open && !ids.includes(0) };
    })
    .filter((card) => card.o.length);
  if (extra.length === 2)
    cards.unshift({
      i: -1,
      o: extra,
      ids: extra.map((a) => a.id),
      open: true,
      ready: true,
    });
  return cards.sort(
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
    add("book:" + id, "圖鑑 · " + nameOf(a), cfg.achievements.book);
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
    for (const [t, gems] of cfg.achievements.merge)
      if (count >= t)
        add(id + ":" + t, nameOf(a) + " · 合成 " + t + " 次", gems);
  }
  for (const t of cfg.achievements.orders)
    if (g.done >= t)
      add("orders:" + t, "累計交付 " + t + " 張訂單", cfg.achievements.reward);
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
  const n = fast ? economy.fastPrice : economy.refillPrice;
  if (
    g.gems < n ||
    (fast
      ? g.stage < 2 || g.seconds >= economy.maxSeconds
      : g.unlimited || g.stamina >= limit(g))
  )
    return false;
  g.gems -= n;
  if (fast) {
    const dt = Math.min(economy.fastSeconds, economy.maxSeconds - g.seconds);
    g.seconds += dt;
    g.earned += (rate(g) * dt) / 3600;
  } else {
    g.stamina += economy.refill;
    g.elapsed = 0;
  }
  return true;
}
export const modes = (g: Game) =>
  cfg.multipliers.modes.filter(
    ([n, on, min]) =>
      on && g.stage >= Number(min) && (n === 1 || cfg.features.boost),
  ) as number[][];
export function activeMode(g: Game) {
  const enabled = modes(g);
  return enabled.find((m) => m[0] === g.multiplier) ?? enabled[0];
}
export function rollDrop(g: Game, a: Item, mode = activeMode(g)) {
  const normal = odds[a.l - 1];
  const [one, two] = mode[0] === 1 ? normal : cfg.multipliers.boost[a.l - 1];
  const rare = random(g) * 100 < generators.rarePercent;
  const roll = random(g) * 100;
  return item(
    a.c,
    Math.min(
      rare ? 5 : 15,
      mode[4] + (roll < one ? 0 : roll < one + two ? 1 : 2),
    ),
    false,
    0,
    rare,
  );
}
export function fraction(a: Item) {
  return a.drops && a.full
    ? a.drops.reduce((n, l) => n + (a.denominations ?? values)[l - 1], 0) /
        a.full
    : a.uses! / charges[a.l - 1];
}
// Start with the fully merged result. Splitting preserves its binary value.
function mergedDrops(units: number) {
  const drops: number[] = [];
  for (let level = 5; level >= 1; level--) {
    const size = 2 ** (level - 1);
    while (units >= size) {
      drops.push(level);
      units -= size;
    }
  }
  return drops;
}
export function prepareBox(g: Game, a: Item, portion = 1, legacy = false) {
  if (a.c === 41 && !legacy) {
    const draw = ([lo, hi]: number[]) =>
      lo + Math.floor(random(g) * (hi - lo + 1));
    const drops = mergedDrops(draw(cfg.drumstickBox.units)),
      count = draw(cfg.drumstickBox.pieces);
    while (drops.length < count) {
      const k = Math.floor(random(g) * drops.filter((l) => l > 1).length);
      const l = drops.splice(k, 1)[0] - 1;
      drops.push(l, l);
      drops.sort((a, b) => b - a);
    }
    for (let i = drops.length - 1; i > 0; i--) {
      const j = Math.floor(random(g) * (i + 1));
      [drops[i], drops[j]] = [drops[j], drops[i]];
    }
    a.drops = drops;
    a.denominations = [...values];
    a.uses = drops.length;
    a.full = drops.reduce((n, l) => n + values[l - 1], 0);
    return;
  }
  const table = a.c === 40 ? cfg.chests : cfg.legacyBatteries;
  const [min, max] = table.ranges[a.l - 1],
    weights = table.weights[a.l - 1];
  a.full = min + Math.floor(random(g) * (max - min + 1));
  let left = Math.max(1, Math.round(a.full * portion));
  a.denominations = [...values];
  a.drops = [];
  while (left > 0) {
    const sum = weights.reduce((n, w, i) => (values[i] <= left ? n + w : n), 0);
    let roll = random(g) * sum;
    const i = weights.findIndex((w, i) => values[i] <= left && (roll -= w) < 0);
    if (i < 0) throw Error("寶箱權重無法兌現");
    left -= values[i];
    a.drops.push(i + 1);
  }
  a.uses = a.drops.length;
}
function checkConfig() {
  const must = (ok: boolean, key: string) => {
    if (!ok) throw Error("game-config.json 設定錯誤：" + key);
  };
  const weights = (r: number[]) =>
    r.length === 3 &&
    r.every((n) => n >= 0) &&
    Math.abs(r.reduce((x, y) => x + y, 0) - 100) < 1e-6;
  must(
    odds.length === 9 &&
      generators.rarePercent >= 0 &&
      generators.rarePercent <= 100 &&
      odds.every(weights) &&
      cfg.multipliers.boost.length === 9 &&
      cfg.multipliers.boost.every(weights),
    "odds",
  );
  must(
    values[0] === 1 &&
      values.length === 5 &&
      values.every((n) => Number.isInteger(n) && n > 0),
    "values",
  );
  const {
    units: [lo, hi],
    pieces: [min, max],
    recovery: [low, high],
  } = cfg.drumstickBox;
  must(
    [lo, hi, min, max, low, high].every(Number.isSafeInteger) &&
      lo > 0 &&
      lo <= hi &&
      hi <= 1024 &&
      min <= max &&
      max <= lo,
    "雞腿寶箱",
  );
  for (let n = lo; n <= hi; n++) {
    const drops = mergedDrops(n),
      total = drops.reduce((sum, l) => sum + values[l - 1], 0);
    must(drops.length <= min && total >= low && total <= high, "雞腿合成總值");
  }
  for (const t of [cfg.chests, cfg.legacyBatteries])
    must(
      t.ranges.length === 5 &&
        t.ranges.every(
          ([a, b], i) =>
            Number.isInteger(a) &&
            Number.isInteger(b) &&
            a >= 1 &&
            b >= a &&
            b <= 10000 &&
            t.weights[i].length === 5 &&
            t.weights[i][0] > 0 &&
            t.weights[i].every((w) => w >= 0),
        ),
      "箱子總額與權重",
    );
  must(
    cfg.multipliers.modes[0].slice(0, 3).join() === "1,true,0" &&
      cfg.multipliers.modes.every(
        ([m, on, s, c, l]) =>
          typeof on === "boolean" &&
          [m, c, l].every((x) => Number.isInteger(x) && Number(x) > 0) &&
          Number(s) >= 0,
      ),
    "modes",
  );
  must(
    cfg.leveling.tiers.every(
      ([l, x, n]) => l > 0 && Number.isInteger(x) && x >= 1 && n >= 0,
    ) &&
      player.minimum > 0 &&
      player.speedStep > 0 &&
      orders.kitEvery > 0,
    "等級",
  );
  must(
    ends.length === jobs.length + 1 &&
      ends.at(-1) === story.length &&
      cost.length === jobs.length &&
      story.every(
        (o) =>
          o.length > 0 &&
          o.length <= 3 &&
          o.every((a) => a.c >= 0 && a.c < 12 && a.l >= 1 && a.l <= cap(a)),
      ),
    "主線",
  );
  must(
    cfg.board.initial.length === size &&
      [orders.rare, orders.extra, orders.chest].every((p) => p >= 0 && p <= 1),
    "棋盤及訂單",
  );
}
checkConfig();
