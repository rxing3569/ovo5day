import {
  start,
  rollDrop,
  activeMode,
  box,
  prepareBox,
  values,
  story,
  ends,
  submit,
  repair,
  locked,
  item,
  cfg,
  odds,
} from "../utils/star";
import assert from "node:assert/strict";
const runs = 20000,
  stats: number[][] = Array.from({ length: 5 }, () => []);
let success = 0;
// Reserve stock by binary unit; unused inputs stay unmerged until requested.
// No battery, obstacle, idle recovery or gems counted. Clear rewards into storage.
for (let i = 0; i < runs; i++) {
  const g = start(0, Math.imul(i + 1, 2654435761) >>> 0);
  const stock = Array(10).fill(0);
  for (let j = 0; j < 63; j++) {
    const a = g.cells[j];
    if (a && !locked(g, j) && !a.p) {
      stock[a.c * 2] += 2 ** (a.l - 1);
      g.cells[j] = null;
    }
  }
  let spent = 0;
  while (g.stage < 5) {
    const order = g.orders[2];
    if (!order.length) {
      assert(repair(g));
      stats[g.stage - 1].push(spent);
      continue;
    }
    for (const a of order) {
      const p = g.cells.find((x) => x?.p && x.c === a.c)!;
      assert(p);
      const slot = a.c * 2 + Number(a.rare),
        need = 2 ** (a.l - 1);
      while (stock[slot] < need && g.stamina) {
        const b = rollDrop(g, p);
        g.stamina--;
        spent++;
        stock[b.c * 2 + Number(b.rare)] += 2 ** (b.l - 1);
      }
      if (stock[slot] < need) break;
      stock[slot] -= need;
      g.bag.push({ ...a, id: ++g.seq });
    }
    if (!submit(g, 2)) break;
    g.cells.forEach((a, j) => {
      if (a && a.c >= 40) g.cells[j] = null;
    });
  }
  success += Number(g.stage === 5);
}
console.log({
  success,
  runs,
  medianAndP95: stats.map((ar) => {
    ar.sort((a, b) => a - b);
    return [0.5, 0.95].map((q) => ar[Math.floor(q * ar.length)]);
  }),
});
assert(success >= runs * 0.95);
const g = start(0);
for (const c of [40, 41]) {
  for (let i = 0; i < 5; i++) {
    const [lo, hi] = (c === 40 ? cfg.chests : cfg.batteries).ranges[i];
    let sum = 0,
      high = 0,
      count = 0;
    for (let j = 0; j < 100000; j++) {
      const a = box(c, i + 1);
      prepareBox(g, a);
      const value = a.drops!.reduce((n, l) => n + values[l - 1], 0);
      assert(value === a.full && value >= lo && value <= hi);
      sum += value;
      for (const l of a.drops!) {
        count++;
        if (l > 1) high++;
      }
    }
    console.log(c, i + 1, sum / 100000, high / count);
    assert(Math.abs(sum / 100000 - (lo + hi) / 2) < 0.2);
  }
}
for (const m of [1, 2]) {
  g.stage = 5;
  g.multiplier = m;
  for (let i = 0; i < 9; i++) {
    const a = item(0, i + 1, true),
      freq = [0, 0, 0];
    for (let j = 0; j < 100000; j++) {
      const b = rollDrop(g, a);
      freq[b.l - m]++;
    }
    const expected = m === 1 ? odds[i].slice(1) : cfg.multipliers.boost[i];
    freq.forEach((n, j) => assert(Math.abs(n / 1000 - expected[j]) < 0.7));
  }
}
