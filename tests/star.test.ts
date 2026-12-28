import { test } from "node:test";
import assert from "node:assert/strict";
import {
  start,
  odds,
  interval,
  advance,
  box,
  redeem,
  limit,
  chains,
  move,
  free,
  locked,
  produce,
  settle,
  submit,
  repair,
  item,
  rate,
  payout,
  popularity,
  match,
  weight,
} from "../utils/star";
import { migrate, valid } from "../utils/starSave";

import { existsSync } from "node:fs";
test("資料與檔案", () => {
  assert.equal(new Set(chains.map((x) => x.id)).size, 40);
  for (const c of chains) {
    assert.equal(c.levels.length, c.rare ? 15 : 8);
    assert.equal(c.producers.length, c.rare ? 9 : 8);
  }
  for (const c of chains.slice(0, 12))
    for (const kind of ["I", "P", "R"])
      for (let n = 1; n <= (kind === "P" ? 9 : kind === "R" ? 5 : 15); n++)
        assert(
          existsSync(
            "public/paper/" +
              c.id +
              "_" +
              kind +
              String(n).padStart(2, "0") +
              ".svg",
          ),
        );
  for (let k = 0; k < 5; k++)
    for (let t = 0; t < 4; t++)
      assert(existsSync("public/paper/site" + k + "-" + t + ".svg"));
});
test("合成和埋藏格", () => {
  const g = start(0);
  assert.equal(move(g, 37, 10), "合成成功");
  assert.equal(g.cells[10]?.l, 2);
  assert(!locked(g, 10));
  assert(locked(g, 4));
  assert.equal(move(g, 38, 43), "移動");

  g.cells[38] = item(0, 15);
  g.cells[43] = item(0, 15);
  assert.equal(move(g, 38, 43), "最高階");
});
test("舊檔清理及體力扣除", () => {
  const old = start(0);
  Object.assign(old, { energy: 0, tick: 0 });
  Object.assign(old.cells[47]!, { left: 0, end: 999999 });
  const g = migrate(old);
  assert(valid(g));
  assert(!("energy" in g));
  for (let i = 0; i < 20; i++) assert.equal(typeof produce(g, 47), "number");
  const snap = JSON.stringify(g);
  assert.equal(typeof produce(g, 47), "string");
  assert.equal(JSON.stringify(g), snap);
  for (let i = 0; i < 80; i++) {
    g.cells[35] = null;
    assert.equal(produce(g, 47), 35);
  }
});
test("訂單跨背包、重複交付與壞檔", () => {
  const g = start(0);
  g.orders[0] = [item(1), item(1)];
  g.bag.push(g.cells[43]!);
  g.cells[43] = null;
  const before = g.orders[0];
  assert(submit(g, 0, before));
  assert(!g.bag.length);
  assert(!submit(g, 0, before));
  assert(valid(g));
  g.cells[35] = g.cells[37];
  assert(!valid(g));
});
test("主線通關到開園", () => {
  const g = start(0);
  assert(!repair(g));
  for (let k = 0; k < 5; k++) {
    while (g.orders[2].length) {
      for (const a of g.orders[2]) g.bag.push({ ...a, id: ++g.seq });
      assert(submit(g, 2));
      assert(valid(g));
    }
    assert(repair(g));
    assert(valid(g));
    if (k === 2) {
      assert.equal(rate(g), 12);
      settle(g, g.last + 7200000);
      assert.equal(g.earned, 24);
      settle(g, g.last + 36000000);
      assert.equal(g.earned, 96);
    }
  }
  assert.equal(g.level, 5);
  assert.equal(g.xp, 1);
  assert.equal(g.stage, 5);
  assert.equal(
    g.cells.filter((_, i) => locked(g, i)).length + g.pending.length,
    24,
  );
});
test("合成器升級，滿位獎勵不丟失", () => {
  const g = start(0);
  g.cells[48] = item(0, 1, true, ++g.seq);
  move(g, 47, 48);
  assert.equal(g.cells[48]!.l, 2);
  g.main = 3;
  g.orders[2] = [];
  g.done = 3;
  g.bonuses = [0, 0];
  for (let i = 0; i < 63; i++)
    if (!g.cells[i]) g.cells[i] = item(0, 1, false, ++g.seq);
  repair(g);
  assert(g.bag.some((a) => a.c === 2));
  assert.equal(g.bag.filter((a) => a.c === 41).length, 1);
});
test("產出可落在所有開放空格，固定種子可重播", () => {
  const seen = new Set<number>();
  for (let seed = 1; seed <= 3000; seed += 13) {
    const a = start(0, seed),
      b = start(0, seed);
    const j = produce(a, 47);
    assert(typeof j === "number" && j >= 0 && !b.cells[j]);
    seen.add(j);
    assert.equal(j, produce(b, 47));
  }
  assert.equal(seen.size, 20);
});
test("可交付訂單排在前面，原訂單位置與主線條件不變", async () => {
  const { orderCards, mergePairs } = await import("../utils/star");
  const g = start();
  assert(mergePairs(g).some(([a, b]) => a === 37 && b === 38));
  move(g, 43, 44);
  const first = orderCards(g)[0];
  assert.equal(first.i, 1);
  assert(first.ready);
  assert.equal(g.orders[0][0].c, 0);
  assert(submit(g, first.i, first.o));
  move(g, 37, 38);
  move(g, 18, 52);
  assert(orderCards(g).find((c) => c.i === 2)?.ready);
});

test("人氣獨立計分，時薪及領取金額四捨五入", () => {
  const g = start();
  g.stage = 4;
  g.done = 8;
  assert.equal(popularity(g), 20);
  assert.equal(rate(g), 19);
  g.done++;
  assert.equal(rate(g), 19);
  g.earned = 2.49;
  assert.equal(payout(g), 2);
  g.earned = 2.5;
  assert.equal(payout(g), 3);
});

test("舊版棋盤升級及雙線上限", () => {
  const old = start();
  old.v = 1;
  old.cells = old.cells.slice(7);
  old.opened = [3];
  const g = migrate(old);
  assert(valid(g));
  assert.equal(g.cells[47]?.id, 48);
  assert.deepEqual(g.opened, [10, 22, 34, 46]);
  g.cells[37] = item(0, 4, false, 101, true);
  g.cells[38] = item(0, 4);
  assert.equal(move(g, 37, 38), "移動");
  g.cells[37] = item(0, 4, false, 102, true);
  assert.equal(move(g, 37, 38), "合成成功");
  assert.equal(g.cells[38]?.l, 5);
  g.cells[37] = item(0, 5, false, 103, true);
  assert.equal(move(g, 37, 38), "最高階");
});
test("每階十萬次抽樣", () => {
  for (let level = 1; level <= 9; level++) {
    const g = start();
    g.cells[47]!.l = level;
    g.stamina = 100000;
    let rare = 0;
    const counts = [0, 0, 0];
    for (let i = 0; i < 100000; i++) {
      const j = produce(g, 47) as number;
      const a = g.cells[j]!;
      rare += Number(a.rare);
      counts[a.l - 1]++;
      g.cells[j] = null;
    }
    const row = odds[level - 1];
    assert(Math.abs(rare / 1000 - 15) < 1);
    counts.forEach((n, i) =>
      assert(row[i] ? Math.abs(n / 1000 - row[i]) < 1 : n === 0),
    );
    assert(counts[1] > 0);
    assert(level >= 3 === counts[2] > 0);
  }
});
test("體力離線恢復、餘秒、升級和速度上限", () => {
  const g = start(0);
  g.stamina = 0;
  assert.equal(produce(g, 47), "雞腿不足");
  settle(g, 59999);
  assert.equal(g.stamina, 0);
  settle(g, 60001);
  assert.equal(g.stamina, 1);
  assert.equal(g.elapsed, 1);
  advance(g);
  assert.equal(limit(g), 102);
  assert.equal(g.stamina, 51);
  g.level = 10;
  assert.equal(interval(g), 59);
  g.level = 310;
  assert.equal(interval(g), 30);
  settle(g, 1e9);
  assert.equal(g.stamina, limit(g));
  assert.equal(g.elapsed, 0);
});
test("零體力可產雞腿，寶箱不能升階", () => {
  const g = start();
  g.stamina = 0;
  g.cells[35] = box(41, 1, ++g.seq);
  g.cells[36] = box(41, 1, ++g.seq);
  const j = produce(g, 35) as number;
  assert(redeem(g, j) > 0);
  assert.equal(move(g, 35, 36), "最高階");
  assert(valid(g));
  g.cells[35] = item(42, 5, false, ++g.seq);
  assert.equal(redeem(g, 35), 32);
  assert.equal(g.coins, 232);
});
test("v2 合併收納並按主線回推等級", () => {
  const g = start();
  Object.assign(g, {
    v: 2,
    main: 3,
    done: 6,
    cab: [box(40, 1, ++g.seq)],
    mail: [],
  });
  g.orders[2] = [];
  const n = migrate(g);
  assert(valid(n));
  assert.equal(n.level, 3);
  assert.equal(n.stamina, 152);
  assert.equal(n.bag.length, 1);
  assert.equal(popularity(n), 6);
});
test("MOJO 園區全關卡、圖鑑與成就防重領", async () => {
  const { jobs, ends, claim, spend, mission, unlock, story } =
    await import("../utils/star");
  const g = start();

  g.coins = 99999;
  assert.equal(story.length, 104);
  while (g.stage < jobs.length) {
    while (g.orders[2].length) {
      for (const a of g.orders[2]) {
        assert(
          [...g.bag, ...g.cells].some((b) => b?.p && b.c === a.c && b.l >= 1),
        );
        g.bag.push({ ...a, id: ++g.seq });
      }
      assert(submit(g, 2));
      assert(valid(g));
    }
    assert(repair(g));
    assert(valid(g));
  }
  assert.equal(g.main, ends.at(-1));
  assert.equal(g.gems, 21 * 11 + 55 + 10 * 5 + 3 * 8);
  assert(claim(g) > 0);
  assert.equal(claim(g), 0);
  g.stamina = 0;
  assert(spend(g, false));
  assert.equal(g.stamina, 100);
  assert(spend(g, true));
});
test("普通訂單不發寶石，合成成就按產物分開且存檔後不能重領", async () => {
  const { claim } = await import("../utils/star");
  const g = start();
  move(g, 43, 44);
  assert(submit(g, 1));
  assert.equal(g.gems, 0);
  assert.equal(claim(g, "G02_I02:1"), 1);
  for (let i = 2; i <= 100; i++) {
    g.cells[35] = item(1, 1, false, ++g.seq);
    g.cells[36] = item(1, 1, false, ++g.seq);
    assert.equal(move(g, 35, 36), "合成成功");
    if (i === 49) assert.equal(claim(g, "G02_I02:50"), 0);
    if (i === 50) assert.equal(claim(g, "G02_I02:50"), 5);
  }
  assert.equal(claim(g, "G02_I02:100"), 10);
  const saved = migrate(g);
  assert(valid(saved));
  assert.equal(claim(saved, "G02_I02:100"), 0);
});

test("生成器開放一般訂單，收納或重讀不會刪除或重複開單", async () => {
  const { syncOrders, ends, mission, claim } = await import("../utils/star");
  const g = start();
  g.main = ends[1];
  g.orders[2] = [];
  assert(repair(g));
  assert.equal(g.orders.length, 4);
  const i = g.cells.findIndex((a) => a?.p && a.c === 2 && a.l === 1);
  g.bag.push(g.cells[i]!);
  g.cells[i] = null;
  syncOrders(g);
  assert.equal(g.orders.length, 4);
  assert.deepEqual(g.orders[2], mission(g.stage, g.main));
  const battery = free(g);
  g.cells[battery] = box(41, 1);
  g.cells[battery]!.id = ++g.seq;
  const drop = produce(g, battery) as number;
  const id = "book:bonus43-" + g.cells[drop]!.l;
  assert.equal(claim(g, id), 1);
  const saved = migrate(JSON.parse(JSON.stringify(g)));
  assert(valid(saved));
  assert.equal(saved.orders.length, 4);
  assert.equal(claim(saved, id), 0);
});
test("圖鑑批領獨立於成就，20 寶石完整補充 100 體力", async () => {
  const { claim, spend } = await import("../utils/star");
  const g = start();
  move(g, 43, 44);
  assert.equal(claim(g, "book"), new Set(g.known).size);
  assert.equal(claim(g, "book"), 0);
  assert(claim(g, "achievements") > 0);
  g.gems = 20;
  assert(!spend(g, false));
  g.stamina = 97;
  assert(spend(g, false));
  assert.equal(g.gems, 0);
  assert.equal(g.stamina, 197);
  assert(valid(g));
});
test("地圖修復才累積 EXP，獎勵跨存檔只領一次", async () => {
  const g = start();
  for (let stage = 0; stage < 2; stage++) {
    while (g.orders[2].length) {
      for (const a of g.orders[2]) g.bag.push({ ...a, id: ++g.seq });
      assert(submit(g, 2));
      assert.equal(g.xp, 0);
    }
    g.page = 0;
    const before = g.gems;
    assert(repair(g));
    assert.equal(g.gems, before + 5);
  }
  const s = migrate(g);
  assert.equal(s.level, 3);
  assert.equal(s.levelRewards, 0);

  assert.equal(s.stamina, g.stamina);
  assert.equal(s.gems, g.gems);
  assert.equal(migrate(s).gems, s.gems);
});
test("空白障礙格重新放入物品不再上鎖", () => {
  const g = start();
  g.cells[0] = null;
  const s = migrate(g);
  assert(!locked(s, 0));
  assert.equal(move(s, 37, 0), "移動");
  assert(!locked(s, 0));
  assert(locked(s, 14));
  s.stage = 1;
  assert(!locked(s, 14));
});
test("九階上限與一般訂單自選獎勵", async () => {
  const { chooseKit, facilityKit, kitOptions } = await import("../utils/star");
  const g = start();
  assert.equal(g.cells[47]?.l, 1);
  assert.equal(facilityKit(0)?.c, 0);
  assert.equal(facilityKit(1), null);
  assert.equal(facilityKit(8)?.l, 2);
  assert.equal(facilityKit(18)?.l, 3);
  for (let i = 0; i < 4; i++) {
    for (const a of g.orders[0]) g.bag.push({ ...a, id: ++g.seq });
    assert(submit(g, 0));
  }
  const saved = migrate(g);
  assert.equal(saved.kitCredits, 1);
  saved.cells[47]!.l = 8;
  saved.cells[37] = item(0, 8, true, ++saved.seq);
  assert.equal(move(saved, 37, 47), "合成成功");
  assert.equal(kitOptions(saved)[0].l, 5);
  assert(!chooseKit(saved, 11));
  assert(chooseKit(saved, 0));
  assert(!chooseKit(saved, 0));
  saved.cells[37] = item(0, 9, true, ++saved.seq);
  assert.equal(move(saved, 37, 47), "最高階");
  assert(valid(saved));
});

test("測試模式生成不耗體力，零體力仍可生成", () => {
  const g = start();
  g.unlimited = true;
  for (const n of [100, 0]) {
    g.stamina = n;
    assert.equal(typeof produce(g, 47), "number");
    assert.equal(g.stamina, n);
  }
  assert(migrate(g).unlimited);
  g.unlimited = false;
  assert.equal(produce(g, 47), "雞腿不足");
});
test("雙倍成本、寶箱隔離與舊檔待領", async () => {
  const { activeMode, prepareBox } = await import("../utils/star");
  const g = start();
  g.multiplier = 2;
  assert.equal(activeMode(g)[0], 1);
  g.stage = 5;
  g.stamina = 1;
  assert.equal(produce(g, 47), "雞腿不足");
  g.stamina = 2;

  const j = produce(g, 47) as number;
  assert(g.cells[j]!.l >= 2);

  assert.equal(g.stamina, 0);
  g.cells[j] = box(40, 3, ++g.seq);
  prepareBox(g, g.cells[j]!);
  assert.equal(typeof produce(g, j), "number");
  const old = start();
  old.level = 2;
  old.levelRewards = 1;
  old.page = 0;
  const saved = migrate(
    JSON.parse(
      JSON.stringify(old, (k, v) =>
        ["legacyLegs", "giftGems", "misses", "multiplier"].includes(k)
          ? undefined
          : v,
      ),
    ),
  );
  assert(valid(saved));
  assert.equal(migrate(saved).gems, 5);
  assert.equal(saved.stamina, 120);
  assert.equal(saved.gems, 5);
});
test("寶箱開到一半重讀，剩餘掉落與總值不變", async () => {
  const { prepareBox } = await import("../utils/star");
  for (const c of [40, 41]) {
    const g = start();
    const a = box(c, c === 41 ? 1 : 5, ++g.seq);
    g.cells[47] = a;
    prepareBox(g, a);
    const first = produce(g, 47) as number;
    let total = g.cells[first]!.faceValue!;
    const saved = migrate(JSON.parse(JSON.stringify(g)));
    assert(valid(saved));
    assert.deepEqual(saved.cells[47]?.drops, a.drops);
    while (saved.cells[47]) {
      const j = produce(saved, 47) as number;
      total += saved.cells[j]!.faceValue!;
      saved.cells[j] = null;
    }
    assert.equal(total, a.full);
  }
});
test("跨系列滿階臨時任務可連續交付，舊卡不能重送", async () => {
  const { orderCards } = await import("../utils/star");
  const g = start();
  const extra = () => orderCards(g).find((a) => a.i === -1);
  g.cells[35] = item(0, 5, false, ++g.seq, true);
  assert(!extra());
  for (let i = 1; i <= 3; i++) g.bag.push(item(i, 5, false, ++g.seq, true));
  const card = extra()!;
  assert(submit(g, -1, card.o));
  assert.equal(g.coins, 690);
  assert.equal(g.cells[35], null);
  assert(!submit(g, -1, card.o));
  assert(submit(g, -1, extra()!.o));
  assert(!extra());
  assert.equal(g.sideDone, 2);
  assert(valid(g));
});
test("舊高階箱移除且不補體力", () => {
  const g = start();
  g.bag.push({ ...box(41, 4, ++g.seq), uses: 2, drops: [2, 4], full: 44 });
  g.known.push("bonus41-4");
  const n = migrate(g);
  assert(valid(n));
  assert.equal(n.stamina, 100);
  assert.equal(n.bag.length, 0);
  assert(!n.known.includes("bonus41-4"));
  assert.equal(migrate(n).stamina, 100);
});
test("訂單和單獨升級不送雞腿寶箱，未升級的設施通關也送一箱", async () => {
  const { prizes, owned } = await import("../utils/star");
  const g = start();
  assert.deepEqual(
    prizes(g, 2).map((a) => a.c),
    [40],
  );
  g.level = 5;
  const boxes = () => owned(g).filter((a) => a.c === 41);
  advance(g);
  assert.equal(boxes().length, 0);
  advance(g);
  assert.equal(boxes().length, 0);
  g.main = g.done = 3;
  g.orders[2] = [];
  assert(repair(g));
  assert.equal(g.level, 6);
  assert.equal(boxes().length, 1);
  const [gift] = boxes();
  assert.equal(gift.l, 1);
  assert(gift.uses! >= 10 && gift.uses! <= 14);
  assert.deepEqual(
    owned(migrate(g)).find((a) => a.id === gift.id)?.drops,
    gift.drops,
  );
});
