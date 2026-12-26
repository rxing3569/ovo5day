import { distance, wall, basket, rewards, sealed } from "../data/park";
export function startFarm() {
  return {
    cells: Array.from({ length: 63 }, (_, i) =>
      i === 31
        ? basket
        : i === 30 || i === 32
          ? 1
          : distance(i) < 3
            ? 0
            : distance(i) === 3
              ? sealed[i]
              : wall,
    ),
    bag: [] as number[],
    orders: [[3]],
    done: 0,
    coins: 0,
    harvest: 0,
    highest: 1,
    motion: true,
  };
}
export type Farm = ReturnType<typeof startFarm>;
export function validFarm(g: Farm) {
  const level = (n: number) => Number.isInteger(n) && n >= 1 && n <= 7;
  return (
    g &&
    Array.isArray(g.cells) &&
    g.cells.length === 63 &&
    g.cells.filter((n) => n === basket).length === 1 &&
    g.cells.every(
      (n) =>
        n === 0 ||
        n === basket ||
        n === wall ||
        level(n) ||
        (n >= -5 && level(-n)),
    ) &&
    Array.isArray(g.bag) &&
    g.bag.length <= 5 &&
    g.bag.every(level) &&
    Array.isArray(g.orders) &&
    g.orders.length === (g.done < 3 ? 1 : 2) &&
    g.orders.every(
      (o) =>
        Array.isArray(o) &&
        o.length > 0 &&
        o.length <= 2 &&
        o.every((n) => level(n) && n >= 3),
    ) &&
    level(g.highest) &&
    [g.done, g.coins, g.harvest].every((n) => Number.isSafeInteger(n) && n >= 0)
  );
}
export function place(g: Farm, n = 1) {
  const source = g.cells.indexOf(basket);
  const i = g.cells.reduce(
    (best, v, j) =>
      v === 0 && (best < 0 || distance(j, source) < distance(best, source))
        ? j
        : best,
    -1,
  );
  if (i >= 0) g.cells[i] = n;
  return i;
}
export const pair = (a: number, b: number) =>
  a > 0 && a < 7 && a === Math.abs(b);
export function transfer(g: Farm, i: number, j: number, swap = true) {
  const c = g.cells,
    a = c[i],
    b = c[j];
  if (i === j || !(a > 0) || b === undefined) return false;
  if (pair(a, b)) {
    c[i] = 0;
    c[j] = a + 1;
    g.highest = Math.max(g.highest, a + 1);
    if (b < 0)
      c.forEach((v, k) => {
        if (v === wall && distance(j, k) === 1) c[k] = sealed[k];
      });
  } else if (b === 0 || (swap && b > 0)) {
    c[i] = b;
    c[j] = a;
  } else return false;
  return true;
}
export const price = (o: number[]) => o.reduce((s, n) => s + rewards[n], 0);
export const available = (g: Farm, o: number[], i: number) =>
  g.cells.filter((n) => n === o[i]).length >=
  o.slice(0, i + 1).filter((n) => n === o[i]).length;
export function deliverFarm(g: Farm, i: number) {
  const o = g.orders[i];
  if (!o || !o.every((_, j) => available(g, o, j))) return false;
  for (const n of o) {
    g.cells[g.cells.indexOf(n)] = 0;
    if (n === 7) g.harvest++;
  }
  g.done++;
  g.coins += price(o);
  g.orders.splice(i, 1);
  if (g.done < 3) g.orders.push([g.done === 1 ? 5 : 7]);
  else
    while (g.orders.length < 2)
      g.orders.push(
        Array.from(
          { length: Math.random() < 0.5 ? 1 : 2 },
          () => 3 + Math.floor(Math.random() * 5),
        ),
      );
  return true;
}
