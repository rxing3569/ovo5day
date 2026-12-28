<script setup lang="ts">
import { portrait, building } from "~/utils/facility";
import {
  start,
  syncOrders,
  cfg,
  activeMode,
  modes,
  cap,
  rewards,
  claim,
  spend,
  limit,
  interval,
  xpNeed,
  prizes,
  redeem,
  values,
  size,
  ends,
  titles,
  placeBlocks,
  odds,
  facilityKit,
  kitOptions,
  chooseKit,
  chains,
  code,
  item,
  nameOf,
  same,
  match,
  weight,
  produce,
  move,
  submit,
  orderCards,
  mergePairs,
  repair,
  locked,
  need,
  rate,
  payout,
  popularity,
  free,
  expand,
  settle,
  cost,
  jobs,
  type Item,
} from "~/utils/star";
import { load, store, valid, migrate } from "~/utils/starSave";
import {
  Upload,
  Download,
  Hammer,
  Ticket,
  Flower2,
  ChevronDown,
  ChevronUp,
  ArrowUpCircle,
  Coins,
  Star,
  Settings,
  Backpack,
  Map as MapIcon,
  BookOpen,
  Mail,
  ClipboardCheck,
  Boxes,
  Grid2x2,
} from "lucide-vue-next";
const assetRoot = useRuntimeConfig().app.baseURL;
useHead({ title: "SR 樂園｜重拾歡笑" });

const g = ref(start()),
  sel = ref(-1),
  modal = ref(""),
  msg = ref(""),
  loaded = ref(false),
  readonlyTab = ref(false),
  flash = ref(-1),
  dialog = ref("");
import { useParkAudio } from "~/utils/parkAudio";
const audio = useParkAudio(g, readonlyTab, assetRoot + "park-town.m4a");
const mode = computed(() => activeMode(g.value));
function changeMode() {
  const choices = modes(g.value);
  g.value.multiplier =
    choices[(choices.indexOf(mode.value) + 1) % choices.length][0];
  save();
}
const picked = computed(() => g.value.cells[sel.value]);
const abu = portrait(0);
const xpToast = ref<{
  id: number;
  level: number;
  up: boolean;
  from: number;
  to: number;
  total: number;
}>();
let xpTimer: ReturnType<typeof setTimeout>;
function showProgress(before: number, previous: number) {
  const s = g.value,
    up = s.level > before,
    total = xpNeed(before);
  xpToast.value = {
    id: s.main,
    level: s.level,
    up,
    from: previous,
    to: up ? total : s.xp,
    total,
  };
  clearTimeout(xpTimer);
  xpTimer = setTimeout(
    () => {
      xpToast.value = undefined;
    },
    up ? 2300 : 1700,
  );
}
const lines = [
  "門架少了一把扳手。把兩支螺絲起子拖在一起，就能幫我修好它！",
  "魔魔胡胡的大門打開了！下一站是青蘋果售票亭。",
  "青蘋果售票亭開張了！第一張票送給你。",
  "香蕉哥接通了電，整條街的路燈都亮了！",
  "鴨梨廣場的噴泉開始跳舞了！",
];
const list = computed(() => g.value.bag);
const art = (id: string) => assetRoot + "paper/ui-" + id + ".svg";
const devFill = import.meta.dev
  ? () => {
      const s = g.value;
      s.stamina = Math.max(s.stamina, limit(s));
      s.elapsed = 0;
      commit("雞腿已恢復");
    }
  : undefined;
const devComplete = import.meta.dev
  ? () => {
      const s = g.value,
        o = s.orders[2];
      if (!o.length)
        return ask("目前沒有主線訂單，請到地圖確認修復進度。", false);
      if (performance.now() - lastOrder < 400) return;
      match(s, o).forEach((id, k) => {
        if (!id) s.bag.push({ ...o[k], id: ++s.seq });
      });
      modal.value = "";
      s.page = 1;
      order(2, o);
    }
  : undefined;
function collectAlbum(source: EventTarget | null, key = "book") {
  const n = claim(g.value, key);
  if (!n) return;
  const dest = document.querySelector("header .gem img");
  const src =
    source instanceof Element
      ? (source.querySelector("img.prize") ?? source.querySelector("img"))
      : null;
  if (src && dest && g.value.motion) {
    for (let i = 0; i < Math.min(n, 10); i++)
      sendPaper(src, dest, i * 75, true);
    dest.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.45)" },
        { transform: "scale(1)" },
      ],
      { duration: 300, delay: 480 },
    );
  }
  commit("寶石 +" + n);
}
const unclaimed = computed(() =>
  rewards(g.value).filter((a) => !a.key.startsWith("book:")),
);
function collectGems(key?: string) {
  const n = claim(g.value, key ?? "achievements");
  if (n) commit("寶石 +" + n);
}
async function buy(fast: boolean) {
  if (
    !(await ask(
      fast
        ? "花 " +
            cfg.economy.fastPrice +
            " 顆寶石加速售票亭 1 小時？最多累積 8 小時。"
        : "花 " +
            cfg.economy.refillPrice +
            " 顆寶石補充 " +
            cfg.economy.refill +
            " 支雞腿？超過上限的雞腿會保留。",
    ))
  )
    return;
  tick();
  if (spend(g.value, fast)) commit(fast ? "售票亭已加速" : "雞腿已補充");
}
const progress = computed(() => {
  const { stage, main } = g.value;
  if (stage === jobs.length) return "全部設施已開放";
  const total = ends[stage + 1] - ends[stage],
    done = main - ends[stage];
  return done === total
    ? "任務全數完成 · 可修復"
    : "主線進度 " +
        done +
        "／" +
        total +
        " · 一般訂單 " +
        (g.value.sideDone % cfg.orders.kitEvery) +
        "/" +
        cfg.orders.kitEvery;
});
const slots = computed(() => Array.from({ length: size }, (_, i) => i));
let clock: number,
  hide: number,
  release: (() => void) | undefined,
  ctx: AudioContext | undefined;
let undo = ref<null | (() => void)>(null),
  until = 0;
function tell(t: string) {
  msg.value = t;
  clearTimeout(hide);
  hide = window.setTimeout(() => {
    msg.value = "";
    flash.value = -1;
  }, 2100);
}
function save() {
  if (!loaded.value || readonlyTab.value) return;
  g.value.rev++;
  if (!store(g.value)) tell("儲存失敗，請匯出備份");
}
function commit(t = "", i = -1, n = 520, merged = false) {
  syncOrders(g.value);
  if (merged || t.startsWith("交付成功")) placeBlocks(g.value);
  if (merged) resetHint();
  else hint.value = [];
  undo.value = null;
  flash.value = i;
  tell(t);
  save();
  if (g.value.sound && g.value.volume && window.AudioContext) {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator(),
      v = ctx.createGain();
    o.frequency.value = n;
    v.gain.value = g.value.volume * 0.001;
    v.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.17);
    o.connect(v).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.18);
  }
}
function tick() {
  settle(g.value, Date.now());
  if (Date.now() > until) undo.value = null;
}
function talk(k: number) {
  dialog.value =
    k < 5
      ? lines[k]
      : jobs[k - 1] +
        " 已完成！" +
        (jobs[k]
          ? "下一站 · " + jobs[k]
          : "全園開放，謝謝你讓樂園重新亮起來！");
  modal.value = "回憶";
}
function conflict(e: StorageEvent) {
  if (
    e.key?.startsWith("starpark:v1") &&
    e.newValue &&
    loaded.value &&
    JSON.parse(e.newValue).rev >= g.value.rev
  )
    readonlyTab.value = true;
}
function visibility() {
  resetHint();
  drag.value = null;
  if (loaded.value && !readonlyTab.value) {
    tick();
    save();
  }
}
onMounted(async () => {
  if (navigator.locks)
    await new Promise<void>((resolve) => {
      navigator.locks.request("starpark", { ifAvailable: true }, (lock) => {
        readonlyTab.value = !lock;
        resolve();
        if (lock) return new Promise<void>((r) => (release = r));
      });
    });
  const old = await load();
  if (old) g.value = old;
  else {
    g.value = start(Date.now(), Math.floor(Math.random() * 4294967296));
    g.value.motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  loaded.value = true;
  tick();
  if (!g.value.intro) talk(0);
  window.addEventListener("storage", conflict);
  resetHint();
  clock = window.setInterval(tick, 1000);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("pagehide", visibility);
  window.addEventListener("resize", cancel);
  window.addEventListener("blur", cancel);
});
onBeforeUnmount(() => {
  clearTimeout(xpTimer);
  audio.stop();
  clearTimeout(buildTimer);
  cancel();
  visibility();
  clearTimeout(waitHint);
  clearTimeout(clearHint);
  release?.();
  window.removeEventListener("storage", conflict);
  clearInterval(clock);
  clearTimeout(hide);
  ctx?.close();
  document.removeEventListener("visibilitychange", visibility);
  window.removeEventListener("pagehide", visibility);
  window.removeEventListener("resize", cancel);
  window.removeEventListener("blur", cancel);
});
function close(skip = false) {
  if (afterRepair && modal.value === "回憶") {
    finishRepair(afterRepair.before, afterRepair.previous);
    afterRepair = undefined;
  }
  if (!g.value.intro) g.value.intro = skip ? 5 : 1;
  modal.value = "";
  save();
}
function page(p: number) {
  g.value.page = p;
  modal.value = "";
  save();
}

const target = ref<Item>();
function locate(a: Item) {
  target.value = a;
  modal.value = "找素材";
}
function find() {
  const a = target.value!;
  const s = g.value;
  let i = s.cells.findIndex((b, j) => b && !locked(s, j) && same(a, b));
  if (i < 0 && s.bag.some((b) => same(a, b))) return pack();
  if (i < 0) i = s.cells.findIndex((b) => b?.p && b.c === a.c);
  if (i < 0) return pack();
  sel.value = i;
  modal.value = "";
  flash.value = i;
  tell(nameOf(s.cells[i]!));
}
const detailName = (a: Item) =>
  a.p && a.c < 12 ? chains[a.c].name : nameOf(a);
const preview = ref<Item>();
const origin = ref("");
function book(a: Item) {
  preview.value = a;
  origin.value = code(a);
  modal.value = "物品圖鑑";
}
const series = computed(() => {
  const a = preview.value!;
  return Array.from({ length: cap(a) }, (_, i) => ({ ...a, l: i + 1 }));
});
const relations = computed(() => {
  const a = preview.value!;
  if (!a.p) return [item(a.c >= 42 ? a.c - 2 : a.c, 1, true)];
  if (a.c >= 40) return [item(a.c + 2, 1)];
  return [item(a.c, 1), item(a.c, 1, false, 0, true)];
});
const readyMap = computed(
  () => g.value.stage < jobs.length && !g.value.orders[2].length,
);
function toMap() {
  folded.value = false;
  page(0);
}
function pack() {
  modal.value = "背包";
}
function put() {
  const a = picked.value,
    s = g.value;
  if (!a || locked(s, sel.value)) return;
  if (s.bag.length >= s.capacity) return tell("背包已滿");
  s.bag.push(a);
  s.cells[sel.value] = null;
  sel.value = -1;
  commit("收納完成");
}
function take(a: Item) {
  const s = g.value,
    i = free(s);
  if (i < 0) return ask("棋盤已滿，請先合成或收納物品。", false);
  const k = list.value.findIndex((b) => a.id === b.id);
  if (k < 0) return;
  s.cells[i] = list.value.splice(k, 1)[0];
  sel.value = i;
  modal.value = "";
  commit("已取回", i);
}
const bagSlots = computed(() =>
  Math.max(20, 4 * Math.ceil((g.value.capacity + 1) / 4)),
);
const bagTarget = ref<HTMLElement>();
function overBag(e: PointerEvent) {
  const b = bagTarget.value?.getBoundingClientRect();
  return (
    b &&
    e.clientX >= b.left &&
    e.clientX <= b.right &&
    e.clientY >= b.top &&
    e.clientY <= b.bottom
  );
}
async function grow() {
  const s = g.value,
    n = expand(s.capacity);
  if (s.gems < n) return ask("還差 " + (n - s.gems) + " 顆寶石。", false);
  if (
    (await ask("花費 " + n + " 顆寶石增加一格背包空間？")) &&
    s.gems >= n &&
    expand(s.capacity) === n
  ) {
    s.gems -= n;
    s.capacity++;
    commit();
  }
}
async function sell() {
  const s = g.value,
    i = sel.value,
    a = picked.value;
  if (
    !a ||
    a.p ||
    a.c >= 40 ||
    locked(s, i) ||
    s.orders[2].some((b) => same(a, b))
  )
    return tell("任務物品與合成器受保護");
  const n = Math.max(1, Math.floor(weight([a]) / cfg.economy.sellDivisor));
  if (!(await ask("出售" + nameOf(a) + "，獲得 " + n + " 金幣？"))) return;
  s.cells[i] = null;
  s.coins += n;
  sel.value = -1;
  commit("已出售，五秒內可復原");
  until = Date.now() + 5000;
  undo.value = () => {
    if (Date.now() <= until) {
      s.cells[i] = a;
      s.coins -= n;
      commit("已復原");
    }
  };
}
let hold: number;
const drag = ref<null | {
  i: number;
  x: number;
  y: number;
  active: boolean;
  target: number;
}>(null);
function cancel() {
  clearTimeout(hold);
  drag.value = null;
}
function down(e: PointerEvent, i: number) {
  hint.value = [];
  if (!e.isPrimary || e.button !== 0) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  drag.value = { i, x: e.clientX, y: e.clientY, active: false, target: i };
  hold = window.setTimeout(() => {
    if (!drag.value || drag.value.active) return;
    cancel();
    if (locked(g.value, i)) {
      sel.value = -1;
      pick(i);
    } else {
      sel.value = g.value.cells[i] ? i : -1;
      tell("");
    }
  }, 460);
}
function point(e: PointerEvent) {
  return Number(
    document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-cell]")?.dataset.cell ?? -1,
  );
}
function shift(e: PointerEvent) {
  const d = drag.value;
  if (!d || !e.isPrimary || !g.value.cells[d.i] || locked(g.value, d.i)) return;
  if (Math.hypot(d.x - e.clientX, d.y - e.clientY) > 8) d.active = true;
  if (d.active) {
    d.x = e.clientX;
    d.y = e.clientY;
    d.target = overBag(e) ? -2 : point(e);
  }
}
function up(e: PointerEvent) {
  if (!e.isPrimary) return;
  const d = drag.value,
    j = point(e);
  cancel();
  if (d?.active && overBag(e)) {
    sel.value = d.i;
    put();
    return;
  }
  if (d && j >= 0 && (d.active || d.i === j)) pick(j, d.active ? d.i : -1);
}
function pick(j: number, from = -1) {
  tick();
  const s = g.value,
    b = s.cells[j],
    i = from >= 0 ? from : sel.value,
    a = s.cells[i];
  if (!b && locked(s, j)) {
    sel.value = -1;
    return tell("修復「" + jobs[need(j) - 1] + "」後開放");
  }
  if (
    i !== j &&
    a &&
    !locked(s, i) &&
    (from >= 0 || (s.tap && (!b || same(a, b))))
  ) {
    const r = move(s, i, j);
    sel.value = -1;
    if (r === "移動" || r === "合成成功") {
      if (r === "合成成功" && s.intro === 1 && code(s.cells[j]!) === "G01_I02")
        s.intro = 2;
      commit("", j, 850, r === "合成成功");
      if (r === "移動") {
        until = Infinity;
        undo.value = () => {
          s.cells[i] = a;
          s.cells[j] = b;
          commit();
        };
      }
    } else tell(r);
    return;
  }
  if (from >= 0) return;
  if (locked(s, j)) {
    sel.value = -1;
    return tell(
      b
        ? "拖入同階" + nameOf(b) + "解鎖"
        : "完成「" + jobs[need(j) - 1] + "」解鎖",
    );
  }
  sel.value = b ? j : -1;
  if (b && b.c >= 42) {
    if (i !== j) return;
    const dest = document.querySelector(b.c === 42 ? "header span" : ".energy");
    const source = document.querySelector('[data-cell="' + j + '"] img');
    if (dest && source) sendPaper(source, dest, 0);
    const n = redeem(s, j);
    sel.value = -1;
    commit((b.c === 42 ? "金幣" : "雞腿") + " +" + n);
    return;
  }
  if (b?.p) {
    if (i !== j) return;
    const base = b.c < 40 ? mode.value[4] : 1;
    const r = produce(s, j);
    if (r === "雞腿不足") modal.value = "雞腿";
    else if (typeof r === "string") tell(r);
    else {
      if (!s.cells[j]) sel.value = -1;
      if (s.intro === 4) s.intro = 5;
      commit("", -1, 390);
      fly(j, r);
      const drop = s.cells[r]!;
      if (drop.l > base) {
        lucky.value.set(drop.id, drop.l - base);
        setTimeout(() => lucky.value.delete(drop.id), s.motion ? 1460 : 1100);
      }
      if (s.cells[r]?.rare) tell("✦ 稀有 · " + nameOf(s.cells[r]!));
      if (s.motion)
        document
          .querySelector('[data-cell="' + j + '"] .sticker')
          ?.animate([{ scale: 1 }, { scale: 0.82 }, { scale: 1 }], {
            duration: 160,
          });
    }
  }
}
function focusCell(e: KeyboardEvent, i: number) {
  const delta: Record<string, number> = {
    ArrowUp: -7,
    ArrowDown: 7,
    ArrowLeft: -1,
    ArrowRight: 1,
  };
  if (delta[e.key]) {
    e.preventDefault();
    document
      .querySelector<HTMLElement>('[data-cell="' + (i + delta[e.key]) + '"]')
      ?.focus();
  }
}
function sendPaper(
  source: Element,
  destination: Element,
  delay = 0,
  gem = false,
) {
  if (!g.value.motion) return;
  const a = source.getBoundingClientRect(),
    b = destination.getBoundingClientRect();
  const paper = source.cloneNode(true) as HTMLElement;
  Object.assign(paper.style, {
    position: "fixed",
    left: a.left + "px",
    top: a.top + "px",
    width: a.width + "px",
    height: a.height + "px",
    pointerEvents: "none",
    zIndex: 1000,
    margin: 0,
  });
  document.body.appendChild(paper);
  if (gem) {
    paper.className = "gem-flight";
    const x = b.left + b.width / 2 - a.left - a.width / 2,
      y = b.top + b.height / 2 - a.top - a.height / 2;
    const flight = paper.animate(
      [
        { transform: "scale(.8)" },
        {
          transform: `translate(${x * 0.4 - 42}px,${y * 0.4 + 24}px) scale(1.35)`,
          offset: 0.36,
        },
        { transform: `translate(${x}px,${y}px) scale(.85)` },
      ],
      { duration: 590, delay, fill: "both", easing: "ease-in-out" },
    );
    flight.onfinish = flight.oncancel = () => paper.remove();
    return;
  }
  const anim = paper.animate(
    [
      { transform: "scale(1)" },
      {
        transform:
          "translate(" +
          (b.left + b.width / 2 - a.left - a.width / 2) +
          "px," +
          (b.top + b.height / 2 - a.top - a.height / 2) +
          "px) scale(.24)",
        opacity: 0,
      },
    ],
    { duration: 380, delay, fill: "both", easing: "ease-in" },
  );
  anim.onfinish = anim.oncancel = () => paper.remove();
}
let lastOrder = -Infinity;
function order(i: number, expected: Item[]) {
  if (performance.now() - lastOrder < 400) return;
  const s = g.value;
  tick();
  const ids = match(s, expected);
  const sources = ids.map((id) =>
    document.querySelector(
      '[data-cell="' + s.cells.findIndex((a) => a?.id === id) + '"] img',
    ),
  );
  const seq = s.seq;
  if (submit(s, i, expected)) {
    s.cells.forEach((a, j) => {
      if (a && a.id > seq && a.c >= 40) {
        const origin = document.querySelector('[data-order="' + i + '"]');
        const el = document.querySelector('[data-cell="' + j + '"]');
        if (origin && el)
          sendPaper(origin.querySelector(".prizes") || origin, el, 100);
      }
    });

    const card = document.querySelector('[data-order="' + i + '"]'),
      coin = document.querySelector("header span");
    if (card) {
      sources.forEach((src, j) => {
        if (src) sendPaper(src, card, 50 * j);
      });
      const reward = card.querySelector(".prizes");
      if (reward && coin) sendPaper(reward, coin, 180);
    }
    lastOrder = performance.now();
    if (s.intro <= 2 && i === 2) s.intro = 4;
    sel.value = -1;
    commit(
      i === 2
        ? s.orders[2].length
          ? "主線任務完成"
          : "任務完成，回地圖修復並結算 EXP"
        : s.sideDone % cfg.orders.kitEvery === 0
          ? "交付成功 · 到地圖自選生成器"
          : "交付成功",
      -1,
      990,
    );
  } else
    tell(i === 2 && s.stage < s.main ? "先完成目前的修復" : "仍缺少指定素材");
}
async function fix() {
  const s = g.value;
  tick();
  if (s.orders[2].length) {
    if (match(s, s.orders[2]).every(Boolean)) order(2, s.orders[2]);
    else page(1);
    return;
  }
  if (s.coins < cost[s.stage])
    return ask("還差 " + (cost[s.stage] - s.coins) + " 金幣", false);
  if (
    !(await ask(
      "花費 " + cost[s.stage] + " 金幣完成「" + jobs[s.stage] + "」？",
    ))
  )
    return;
  tick();
  const gemsBefore = s.gems;
  const before = s.level,
    previous = s.xp;
  if (!repair(s)) return tell("完成訂單取得更多金幣");
  if (s.intro === 3) s.intro = 4;
  commit("修復完成", -1, 1100);
  earned.value = s.gems - gemsBefore;
  afterRepair = { before, previous };
  if (s.motion && cfg.features.repair) {
    buildingStage.value = s.stage - 1;
    audio.build(cfg.animations.repair);
    buildTimer = setTimeout(endBuild, cfg.animations.repair);
  } else talk(s.stage);
}
const earned = ref(0);
const buildingStage = ref(-1);
let buildTimer: ReturnType<typeof setTimeout>;
function endBuild() {
  audio.stop();
  clearTimeout(buildTimer);
  if (buildingStage.value < 0) return;
  buildingStage.value = -1;
  talk(g.value.stage);
}
let afterRepair: { before: number; previous: number } | undefined;
function finishRepair(before: number, previous: number) {
  const s = g.value;
  showProgress(before, previous);
  if (s.level > before && s.motion)
    nextTick(() => {
      for (const cls of ["energy", "gem"]) {
        const src = document.querySelector(".xp-toast .reward-" + cls),
          dst = document.querySelector("header ." + cls);
        if (src && dst) sendPaper(src, dst, 360);
      }
      const badge = document.querySelector("header .rank");
      if (!badge) return;
      for (let n = 0; n < 7; n++) {
        const spark = document.createElement("span");
        spark.textContent = "✦";
        spark.setAttribute("aria-hidden", "true");
        spark.style.cssText =
          "position:absolute;left:14px;top:12px;color:#f3b438;pointer-events:none";
        badge.appendChild(spark);
        const a = (n * Math.PI) / 6;
        const anim = spark.animate(
          [
            { transform: "translate(0,0)" },
            {
              opacity: 0,
              transform:
                "translate(" +
                Math.cos(a) * 56 +
                "px," +
                Math.sin(a) * 56 +
                "px) scale(.4)",
            },
          ],
          { duration: 750 },
        );
        anim.onfinish = () => spark.remove();
      }
    });
}
function takeKit(a: Item) {
  if (!chooseKit(g.value, a.c)) return;
  modal.value = "";
  folded.value = false;
  commit(
    "已取得 " +
      nameOf(a) +
      (g.value.bag.at(-1)?.id === g.value.seq ? "（背包）" : "（棋盤）"),
  );
}
function collect() {
  tick();
  const s = g.value,
    n = payout(s);
  if (n) {
    s.coins += n;
    s.earned = 0;
    s.seconds = 0;
    commit("領取 " + n + " 金幣");
  }
}
async function upgrade() {
  tick();
  const s = g.value,
    n = cfg.economy.upgrade[s.booth];
  if (n && s.coins < n) return ask("還差 " + (n - s.coins) + " 金幣。", false);
  if (n && s.coins >= n && (await ask("確認升級售票亭？"))) {
    s.coins -= n;
    s.booth++;
    commit("升級成功");
  }
}
async function reset() {
  if ((await ask("清除SR 樂園進度？")) && (await ask("確定重新開始？"))) {
    const s = start(Date.now(), Math.floor(Math.random() * 4294967296));
    s.rev = g.value.rev;
    g.value = migrate(s);
    sel.value = -1;
    commit();
    talk(0);
  }
}
function download() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(g.value)]));
  a.download = "SR 樂園.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const filePicker = ref<HTMLInputElement>();
const switches = [
  ["unlimited", "無限雞腿模式"],
  ["motion", "動畫"],
  ["tap", "點選移動"],
  ["sound", "音效"],
  ["music", "背景音樂"],
] as const;
async function restore(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  (e.target as HTMLInputElement).value = "";
  try {
    const s = migrate(JSON.parse(await f.text()));
    if (!valid(s)) throw Error();
    if (await ask("用此備份取代進度？")) {
      s.rev = g.value.rev;
      g.value = migrate(s);
      tick();
      sel.value = -1;
      modal.value = "";
      commit("已匯入");
    }
  } catch {
    ask("存檔格式不符，已保留原進度。", false);
  }
}

const promptBox = ref<HTMLDialogElement>();
const question = ref(""),
  choice = ref(true),
  asking = ref(false);
function ask(text: string, canCancel = true) {
  const box = promptBox.value;
  if (!box || asking.value) return Promise.resolve(false);
  question.value = text;
  choice.value = canCancel;
  asking.value = true;
  box.returnValue = "";
  box.showModal();
  return new Promise<boolean>((resolve) => {
    box.onclose = () => {
      asking.value = false;
      resolve(box.returnValue === "yes" && !readonlyTab.value);
    };
  });
}
const cards = computed(() => orderCards(g.value));
const rail = ref<HTMLElement>();
watch(
  () =>
    cards.value
      .filter((c) => c.ready)
      .map((c) => c.i)
      .join(","),
  (v) => {
    if (v)
      rail.value?.scrollTo({
        left: 0,
        behavior: g.value.motion ? "smooth" : "instant",
      });
  },
  { flush: "post" },
);
const green = computed(
  () =>
    new Set(
      cards.value
        .filter((c) => c.open)
        .flatMap((c) => c.ids)
        .filter(Boolean),
    ),
);
const hint = ref<number[]>([]);
let waitHint: number, clearHint: number;
function resetHint() {
  clearTimeout(waitHint);
  clearTimeout(clearHint);
  hint.value = [];
  if (
    !import.meta.client ||
    document.hidden ||
    modal.value ||
    asking.value ||
    g.value.page !== 1 ||
    readonlyTab.value
  )
    return;
  waitHint = window.setTimeout(() => {
    if (!drag.value && !landing.value.size) {
      const pairs = mergePairs(g.value);
      if (pairs.length)
        hint.value = pairs[Math.floor(Math.random() * pairs.length)];
    }
    clearHint = window.setTimeout(resetHint, 1050);
  }, cfg.animations.hint);
}
watch([modal, asking, () => g.value.page, readonlyTab], resetHint);
const folded = ref(false);
const lucky = ref(new Map<number, number>());
const landing = ref(new Set<number>());
function fly(source: number, dest: number) {
  if (!g.value.motion) return;
  const id = g.value.cells[dest]!.id;
  landing.value.add(id);
  nextTick(() => {
    const src = document.querySelector('[data-cell="' + source + '"]');
    const el = document.querySelector<HTMLElement>(
      '[data-cell="' + dest + '"] .sticker',
    );
    if (!src || !el || g.value.cells[dest]?.id !== id) {
      landing.value.delete(id);
      return;
    }
    const a = src.getBoundingClientRect(),
      b = el.getBoundingClientRect();
    const x = a.left + a.width / 2 - b.left - b.width / 2,
      y = a.top + a.height / 2 - b.top - b.height / 2;
    const lift = Math.min(88, 35 + Math.hypot(x, y) * 0.23);
    const frames = Array.from({ length: 21 }, (_, i) => {
      const t = i / 20;
      return {
        transform:
          "translate(" +
          x * (1 - t) +
          "px," +
          (y * (1 - t) - 4 * lift * t * (1 - t)) +
          "px) rotate(" +
          -24 * (1 - t) +
          "deg) scale(" +
          (0.6 + 0.4 * t + 0.45 * Math.sin(Math.PI * t)) +
          ")",
      };
    });
    const anim = el.animate(frames, {
      duration: cfg.animations.fly,
      easing: "ease-in-out",
    });
    anim.onfinish = anim.oncancel = () => landing.value.delete(id);
  });
}
</script>
<template>
  <main
    class="star"
    @contextmenu.prevent
    @keydown.esc="!asking && (modal ? close() : (sel = -1))"
  >
    <div v-if="!loaded">SR 樂園 · 正在讀取園區…</div>
    <div v-else-if="readonlyTab">
      已在其他分頁開園，請關閉該分頁後重新整理。
    </div>
    <section
      v-else
      class="shell"
      :class="{ still: !g.motion, explore: g.page === 0 }"
    >
      <header :inert="buildingStage >= 0">
        <button
          class="rank"
          :key="g.level"
          :style="{ '--xp': (g.xp / xpNeed(g.level)) * 360 + 'deg' }"
          @click="modal = '園長'"
        >
          {{ g.level }}
        </button>
        <button class="energy" @click="modal = '雞腿'" aria-label="雞腿">
          <img :src="assetRoot + 'paper/bonus43-1.svg'" alt="" />{{
            g.unlimited ? "∞" : g.stamina + "/" + limit(g)
          }}
        </button>
        <span
          ><img :src="art('coins')" alt="金幣" />{{
            g.coins.toLocaleString("en-US")
          }}</span
        >
        <div class="gem"><img :src="art('gem')" alt="寶石" />{{ g.gems }}</div>
        <button aria-label="設定" class="round" @click="modal = '設定'">
          <img class="game-art" :src="art('settings')" alt="" />
        </button>
      </header>
      <div
        v-if="xpToast && g.page === 0"
        :key="xpToast.id"
        role="status"
        class="xp-toast"
        :class="{ promoted: xpToast.up }"
      >
        <img :src="abu" alt="" />
        <div>
          <strong>{{
            xpToast.up ? "升級！ Lv." + xpToast.level : "經驗值 +1"
          }}</strong>
          <div class="xp-track">
            <i
              :style="{
                '--old': xpToast.from / xpToast.total,
                '--new': xpToast.to / xpToast.total,
              }"
            />
          </div>
          <small v-if="xpToast.up"
            >EXP +1　<img
              class="reward-energy"
              :src="assetRoot + 'paper/bonus43-1.svg'"
              alt="雞腿"
            />
            +{{ cfg.leveling.stamina }}　<img
              class="reward-gem"
              :src="art('gem')"
              alt="寶石"
            />
            +{{ earned }}</small
          ><small v-else>EXP　{{ xpToast.to }} / {{ xpToast.total }}</small>
        </div>
      </div>
      <div v-if="g.page === 1" class="merge">
        <div ref="rail" class="orders" aria-label="左右滑動查看更多訂單">
          <article
            v-for="{ o, i, ids, ready } in cards"
            :key="i"
            :data-order="i"
            :aria-label="i === 2 ? titles[g.main] : '一般訂單'"
            :class="{ ready }"
          >
            <div>
              <img
                class="sticker guest"
                :src="
                  assetRoot +
                  'park-faces/' +
                  String(g.faces[i]).padStart(2, '0') +
                  '.png'
                "
                alt=""
              />
            </div>
            <div class="row">
              <button
                v-for="(a, k) in o"
                :key="k"
                :class="{ ok: ids[k] }"
                @click="locate(a)"
              >
                <ParkIcon :piece="a" :aria-label="nameOf(a)" />
              </button>
            </div>
            <div class="prizes">
              <img :src="art('coins')" alt="金幣" />{{
                cfg.orders.base + cfg.orders.unit * weight(o)
              }}
              <span class="guest-space"></span
              ><template v-if="i === 2"
                ><img :src="art('gem')" alt="寶石" />{{
                  ends.includes(g.main + 1)
                    ? cfg.orders.finalGems
                    : cfg.orders.gems
                }}</template
              >
              <ParkIcon v-for="a in prizes(g, i)" :key="a.c" :piece="a" />
            </div>
            <button v-if="ready" class="primary" @click="order(i, o)">
              完成
            </button>
          </article>
        </div>
        <div class="mission-strip">
          <button
            v-if="devComplete && g.orders[2].length"
            class="skip-main"
            @click="devComplete"
          >
            DEV 一鍵通關
          </button>
          <template v-if="g.stage < jobs.length"
            ><span>{{ jobs[g.stage] }}</span>
            <button v-if="readyMap" class="repair-link" @click="toMap">
              ✓ 主線完成 · 前往修復
            </button>
            <template v-else
              ><progress
                :value="g.main - ends[g.stage]"
                :max="ends[g.stage + 1] - ends[g.stage]"
              ></progress
              >主線 {{ g.main - ends[g.stage] }}／{{
                ends[g.stage + 1] - ends[g.stage]
              }}</template
            ></template
          >
          <template v-else>全園已開放</template>
        </div>
        <div v-if="msg" class="park-tip" :key="msg" role="status">
          {{ msg }}
        </div>
        <div class="grid">
          <button
            v-for="i in slots"
            :key="i"
            :data-cell="i"
            :class="{
              rare: g.cells[i]?.rare,
              wild: locked(g, i),
              brick: locked(g, i) && !g.cells[i],
              flying: g.cells[i] && landing.has(g.cells[i]!.id),
              chosen: i === sel,
              hit: drag?.active && drag.target === i,
              pop: flash === i,
              want: green.has(g.cells[i]?.id ?? 0),
              nudge: hint.includes(i),
            }"
            :aria-label="
              g.cells[i]
                ? nameOf(g.cells[i]!)
                : locked(g, i)
                  ? '修復' + jobs[need(i) - 1] + '後開放'
                  : '空格'
            "
            @keydown="focusCell($event, i)"
            @pointerdown="down($event, i)"
            @pointermove="shift"
            @pointerup="up"
            @pointercancel="cancel"
            @click.prevent="!$event.detail && pick(i)"
          >
            <template v-if="g.cells[i]">
              <b
                v-if="lucky.has(g.cells[i]!.id)"
                :key="'drop' + g.cells[i]!.id"
                class="drop-grade"
                :class="{ great: lucky.get(g.cells[i]!.id) === 2 }"
                >{{ lucky.get(g.cells[i]!.id) === 1 ? "Good" : "Great" }}</b
              >
              <ParkIcon :key="g.cells[i]!.id" :piece="g.cells[i]!" /><img
                v-if="g.cells[i]!.p"
                class="power"
                :src="assetRoot + 'paper/bonus43-1.svg'"
                alt="生成器"
              />
            </template>
            <small v-if="locked(g, i) && !g.cells[i]" class="gate-number"
              >設施 {{ need(i) }}</small
            >
            <img
              v-if="locked(g, i)"
              class="padlock"
              :src="art('lock')"
              alt="鎖定"
            />
          </button>
        </div>
        <div class="info">
          <button
            ref="bagTarget"
            class="round"
            :class="{ receiving: drag?.target === -2 }"
            aria-label="背包"
            @click="pack()"
          >
            <img class="game-art" :src="art('bag')" alt="" />
          </button>
          <template v-if="picked"
            ><div class="item-detail">
              <button aria-label="查看物品圖鑑" @click="book(picked)">ⓘ</button>
              <strong>{{ detailName(picked) }} </strong>
              <small
                >Lv.{{ picked.l }}／{{ cap(picked) }}
                <b v-if="picked.l === cap(picked)">MAX 已達最高等級</b></small
              >
              <small>{{
                picked.p
                  ? (picked.c >= 40
                      ? "剩餘 " + picked.uses + " 次"
                      : "稀有 " + odds[picked.l - 1][0] + "%") + " · 再點生成"
                  : picked.c >= 42
                    ? "再點領取 " + (picked.faceValue ?? values[picked.l - 1])
                    : picked.l === cap(picked)
                      ? "訂單交付"
                      : picked.rare
                        ? "稀有素材 · 同階合成"
                        : "同階合成"
              }}</small>
            </div>
            <button
              class="boost-btn"
              v-if="picked.p && picked.c < 12 && modes(g).length > 1"
              @click="changeMode"
              :class="{ boosted: mode[0] > 1 }"
              aria-label="切換生成倍率"
            >
              ×{{ mode[0]
              }}<small>{{
                g.unlimited ? "免費" : mode[3] + "雞腿"
              }}</small></button
            ><button v-if="!picked.p && picked.c < 40" @click="sell">
              出售
            </button></template
          >
          <template v-else
            ><button v-if="undo" @click="undo()">撤銷</button
            ><template v-else
              ><button
                class="compact-pass"
                v-if="devComplete && g.stage < jobs.length"
                @click="g.orders[2].length ? devComplete() : page(0)"
              >
                {{ g.orders[2].length ? "DEV 一鍵通關" : "前往修復" }}</button
              ><span>點擊物品查看詳情</span></template
            ></template
          ><button
            class="round"
            aria-label="樂園"
            :class="{ promptMap: readyMap }"
            @click="toMap"
          >
            <img class="game-art" :src="art('map')" alt="" />
          </button>
        </div>
        <ParkIcon
          class="ghost"
          v-if="drag?.active && g.cells[drag.i]"
          :piece="g.cells[drag.i]!"
          :style="{ left: drag.x + 'px', top: drag.y + 'px' }"
        />
      </div>
      <div v-else-if="g.page === 0" class="parkview">
        <ParkAtlas
          :key="buildingStage >= 0 ? buildingStage : g.stage"
          :building-stage="buildingStage"
          :booth="g.booth"
          :visitors="
            g.stage < 2 ? 0 : Math.min(12, 2 + Math.floor(popularity(g) / 3))
          "
          :motion="g.motion"
          :stage="g.stage"
          :main="g.main"
          :skin="g.skin"
          @repair="folded = false"
          @income="modal = '售票亭'"
        />
        <button v-if="buildingStage >= 0" class="skip-build" @click="endBuild">
          略過動畫 ›
        </button>
        <article v-show="buildingStage < 0" :class="{ folded }">
          <button
            class="fold"
            :aria-label="folded ? '顯示任務' : '收合任務'"
            @click="folded = !folded"
          >
            <template v-if="folded">{{ progress }} <ChevronUp /></template
            ><ChevronDown v-else />
          </button>
          <template v-if="!folded">
            <div class="mission">
              <img
                :src="
                  portrait(g.stage) ||
                  assetRoot +
                    'paper/' +
                    building(Math.min(g.stage, jobs.length - 1), 2) +
                    '.svg'
                "
                alt=""
              />
              <div>
                <small>{{
                  jobs[g.stage]
                    ? "設施 " + (g.stage + 1) + " · " + jobs[g.stage]
                    : "SR 樂園"
                }}</small>
                <div class="progressLabel">{{ progress }}</div>
                <h2>
                  {{
                    g.orders[2].length
                      ? titles[g.main]
                      : g.stage === jobs.length
                        ? "全部設施已開放"
                        : "準備修復"
                  }}
                </h2>
                <div class="steps">
                  <i
                    v-for="n in g.stage === jobs.length
                      ? 5
                      : ends[g.stage + 1] - ends[g.stage]"
                    :key="n"
                    :class="{
                      lit:
                        g.stage === jobs.length || n <= g.main - ends[g.stage],
                    }"
                  />
                </div>
              </div>
            </div>
            <div v-if="g.orders[2].length" class="materials">
              <ParkIcon
                v-for="(a, k) in g.orders[2]"
                :key="k"
                :piece="a"
                :class="{ have: match(g, g.orders[2])[k] }"
              /><b
                >◆
                {{
                  ends.includes(g.main + 1)
                    ? cfg.orders.finalGems
                    : cfg.orders.gems
                }}</b
              >
            </div>
            <div v-else-if="g.stage < jobs.length" class="materials">
              <Coins />{{ cost[g.stage].toLocaleString("en-US") }}　修復後 EXP
              +1
            </div>
            <div v-if="facilityKit(g.stage)" class="kit-preview">
              <ParkIcon :piece="facilityKit(g.stage)!" />修復贈送
              {{ nameOf(facilityKit(g.stage)!) }}
            </div>
            <div class="actions">
              <button v-if="g.stage < jobs.length" class="primary" @click="fix">
                <Hammer />{{
                  g.orders[2].length
                    ? match(g, g.orders[2]).every(Boolean)
                      ? "完成任務"
                      : "前往合成"
                    : "修復"
                }}
              </button>
              <button v-if="g.stage >= 2" @click="modal = '售票亭'">
                <Ticket /> 營收 {{ payout(g).toLocaleString("en-US") }}
              </button>
              <button
                v-if="g.stage >= 4"
                @click="
                  g.skin = (g.skin + 1) % 3;
                  save();
                "
              >
                <Flower2 />花圃
              </button>
            </div>
            <p>{{ msg }}</p>
          </template>
        </article>
      </div>
      <ParkAlbum
        v-else
        :known="g.known"
        :claimed="g.claimed"
        @collect="collectAlbum"
        @achievements="modal = '寶石與成就'"
        @story="modal = '故事'"
      />
      <nav v-if="g.page !== 1 && buildingStage < 0">
        <button
          class="round"
          :aria-label="g.page === 0 ? '收藏' : '樂園'"
          @click="page(g.page === 0 ? 2 : 0)"
        >
          <img
            class="game-art"
            :src="art(g.page === 0 ? 'book' : 'map')"
            alt=""
          />
        </button>
        <button
          class="kit-get"
          v-if="g.page === 0 && g.kitCredits"
          @click="modal = '自選生成器'"
        >
          自選生成器 ×{{ g.kitCredits }}
        </button>
        <button class="round" aria-label="合成" @click="page(1)">
          <img class="game-art" :src="art('merge')" alt="" />
        </button>
      </nav>
      <div v-if="modal" class="veil" @click.self="close()">
        <section
          role="dialog"
          :aria-label="modal"
          :class="{ inventory: modal === '背包' }"
        >
          <h2>{{ !g.intro ? "MOJO FAMILY 樂園" : modal }}</h2>
          <template v-if="modal === '自選生成器'"
            ><p>
              每完成
              {{ cfg.orders.kitEvery }} 張一般訂單可選一台，棋盤滿時放入背包。
            </p>
            <div class="kit-list">
              <button v-for="a in kitOptions(g)" :key="a.c" @click="takeKit(a)">
                <ParkIcon :piece="a" />{{ nameOf(a) }}
              </button>
            </div></template
          >
          <template v-if="modal === '找素材' && target">
            <ParkIcon class="portrait" :piece="target" />
            <h3>{{ nameOf(target) }}</h3>
            <p>
              由{{ chains[target.c].name
              }}{{ target.rare ? "稀有" : "普通" }}產出，需
              {{ 2 ** (target.l - 1) }} 件一階素材合成。
            </p>
            <button @click="find">定位物品或合成器</button
            ><button @click="book(target)">查看系列</button></template
          >
          <p v-if="!g.intro">
            嗨，我是阿蔔！魔魔胡胡在大門口等你！一起修好胡蘿蔔門架，再去青蘋果售票亭印出第一張門票。
          </p>
          <template v-if="modal === '回憶'"
            ><img class="abu" :src="abu" alt="" />
            <h3>阿蔔</h3>
            <p>{{ dialog }}</p>
            <p
              v-if="
                afterRepair &&
                cfg.multipliers.modes.some(
                  (m) => m[1] && m[2] === g.stage && m[0] === 2,
                )
              "
            >
              已解鎖 ×2！選取生成器後，在棋盤下方切換倍率。
            </p>
            <button v-if="!g.intro" @click="close(true)">
              略過教學
            </button></template
          >
          <template v-if="modal === '背包'">
            <button class="bagClose" aria-label="關閉背包" @click="close()">
              ×
            </button>
            <p>點擊物品放回棋盤　{{ list.length }} / {{ g.capacity }}</p>
            <div class="pockets">
              <template v-for="n in bagSlots" :key="n">
                <button
                  v-if="n <= g.capacity"
                  :disabled="!list[n - 1]"
                  :aria-label="list[n - 1] ? nameOf(list[n - 1]) : '空格'"
                  @click="take(list[n - 1])"
                >
                  <ParkIcon v-if="list[n - 1]" :piece="list[n - 1]" />
                </button>
                <button
                  class="addSlot"
                  v-else-if="n === g.capacity + 1"
                  @click="grow"
                >
                  擴充<span
                    ><img :src="art('gem')" alt="寶石" />{{
                      expand(g.capacity)
                    }}</span
                  >
                </button>
                <span class="sealed" v-else
                  ><img :src="art('lock')" alt="鎖定"
                /></span>
              </template>
            </div>
            <div class="extra" v-if="list.length > g.capacity">
              <strong>額外獎勵</strong>
              <div class="pockets">
                <button
                  v-for="a in list.slice(g.capacity)"
                  :key="a.id"
                  @click="take(a)"
                >
                  <ParkIcon :piece="a" />
                </button>
              </div>
            </div>
          </template>
          <template v-if="modal === '物品圖鑑' && preview">
            <h3>
              {{ detailName(preview) }} · Lv.{{ preview.l }}／{{ cap(preview) }}
              {{ preview.l === cap(preview) ? "MAX 已達最高等級" : "" }}
            </h3>
            <div class="lineage">
              <button
                v-for="a in series"
                :key="code(a)"
                :class="{ here: code(a) === code(preview) }"
                @click="preview = a"
              >
                <ParkIcon :piece="a" />{{ a.l
                }}<b v-if="!g.known.includes(code(a))">?</b
                ><em v-if="origin === code(a)">★</em>
              </button>
            </div>
            <p>{{ preview.p ? "可產出" : "來源" }}</p>
            <button
              v-for="a in relations"
              :key="code(a)"
              class="related"
              @click="preview = a"
            >
              <ParkIcon :piece="a" />{{ nameOf(a) }} ⓘ
            </button>
            <p v-if="preview.p && preview.c < 12">
              稀有 {{ odds[preview.l - 1][0] }}% · Good
              {{
                (mode[0] === 1
                  ? odds[preview.l - 1].slice(1)
                  : cfg.multipliers.boost[preview.l - 1])[1]
              }}% · Great
              {{
                (mode[0] === 1
                  ? odds[preview.l - 1].slice(1)
                  : cfg.multipliers.boost[preview.l - 1])[2]
              }}%
            </p>
          </template>
          <template v-if="modal === '寶石與成就'">
            <p>持有 {{ g.gems }} 顆寶石</p>
            <button
              :disabled="
                g.unlimited ||
                g.gems < cfg.economy.refillPrice ||
                g.stamina >= limit(g)
              "
              @click="buy(false)"
            >
              {{ cfg.economy.refillPrice }} ◆ 補充
              {{ cfg.economy.refill }} 支雞腿
            </button>
            <button
              :disabled="
                g.gems < cfg.economy.fastPrice ||
                g.stage < 2 ||
                g.seconds >= cfg.economy.maxSeconds
              "
              @click="buy(true)"
            >
              {{ cfg.economy.fastPrice }} ◆ 售票亭加速 1 小時
            </button>
            <button @click="page(2)">前往圖鑑領取寶石</button>
            <p>
              主線每關 +{{ cfg.orders.gems }}，設施最後一關 +{{
                cfg.orders.finalGems
              }}。圖鑑每件 +{{ cfg.achievements.book }}。
            </p>
            <p>
              已交付 {{ g.done }} 張訂單 · 同道具合成
              {{ cfg.achievements.merge.map((a) => a[0]).join("、") }} 次可領獎
            </p>
            <button
              class="primary"
              :disabled="!unclaimed.length"
              @click="collectGems()"
            >
              全部領取 · {{ unclaimed.reduce((n, a) => n + a.n, 0) }} ◆
            </button>
            <div class="awards">
              <button
                v-for="a in unclaimed"
                :key="a.key"
                @click="collectGems(a.key)"
              >
                {{ a.title }}　+{{ a.n }} ◆
              </button>
              <p v-for="(count, id) in g.merged" :key="id">
                <img
                  width="32"
                  :src="assetRoot + 'paper/' + id + '.svg'"
                  :alt="String(id)"
                />
                已合成 {{ count }} 次
              </p>
            </div>
          </template>
          <template v-if="modal === '雞腿'">
            <p v-if="g.unlimited">
              無限雞腿模式已開啟，生成物品不扣雞腿。可在設定中關閉。
            </p>
            <template v-else
              ><p>
                {{ g.stamina }} / {{ limit(g) }} · 每 {{ interval(g) }} 秒恢復 1
                點
              </p>
              <p>
                {{
                  g.stamina >= limit(g)
                    ? "雞腿已滿"
                    : "下一點還有 " +
                      Math.ceil(interval(g) - g.elapsed / 1000) +
                      " 秒"
                }}
              </p>
              <button
                class="primary"
                :disabled="
                  g.unlimited ||
                  g.gems < cfg.economy.refillPrice ||
                  g.stamina >= limit(g)
                "
                @click="buy(false)"
              >
                {{ cfg.economy.refillPrice }} 寶石換
                {{ cfg.economy.refill }} 支雞腿
              </button>
              <button
                v-if="mode[0] > 1"
                @click="
                  g.multiplier = 1;
                  close();
                "
              >
                切回單倍
              </button>
              <p v-if="g.gems < cfg.economy.refillPrice">
                還差 {{ cfg.economy.refillPrice - g.gems }} 顆寶石
              </p>
              完成主線可獲得電池，選取電池後再點一次產出雞腿，再連點同一格雞腿兩次即可領取。</template
            ></template
          >
          <template v-if="modal === '故事'"
            ><button v-for="n in g.stage + 1" :key="n" @click="talk(n - 1)">
              {{ jobs[n - 2] || "阿蔔的邀請函" }}
            </button></template
          >
          <template v-if="modal === '售票亭'"
            ><p>Lv.{{ g.booth }}　每小時 {{ rate(g) }} 金幣</p>
            <button
              class="primary booth-action"
              :disabled="!payout(g)"
              @click="collect"
            >
              <Coins />領取 {{ payout(g).toLocaleString("en-US") }}</button
            ><button class="booth-action" v-if="g.booth < 3" @click="upgrade">
              <ArrowUpCircle /> 升級 ◉ {{ cfg.economy.upgrade[g.booth] }}
            </button>
            <p>最多累積 {{ cfg.economy.maxSeconds / 3600 }} 小時</p></template
          >
          <template v-if="modal === '園長'"
            ><p>
              阿蔔　Lv.{{ g.level }}　經驗 {{ g.xp }} / {{ xpNeed(g.level) }}
            </p>
            完成 {{ g.done }} 張訂單

            <p>
              下級雞腿上限 {{ limit(g) + cfg.player.perLevel }} · 目前每
              {{ interval(g) }} 秒恢復 1 點
            </p></template
          >
          <div v-if="modal === '設定'" class="preferences">
            <div class="prefs-panel">
              <button
                v-for="[key, title] in switches.filter(
                  ([k]) => k !== 'unlimited' || cfg.features.unlimited,
                )"
                :key="key"
                type="button"
                role="switch"
                :aria-checked="g[key]"
                :aria-label="title"
                @click="
                  g[key] = !g[key];
                  save();
                "
              >
                <img
                  v-if="key === 'unlimited'"
                  :src="assetRoot + 'paper/bonus43-1.svg'"
                  alt=""
                />{{ title }}<i aria-hidden="true"></i>
              </button>
              <label
                >背景音樂音量<input
                  type="range"
                  v-model.number="g.musicVolume"
                  @change="save" /></label
              ><label
                >音效音量<input
                  type="range"
                  v-model.number="g.volume"
                  aria-label="音量"
                  @change="save"
              /></label>
            </div>
            <div class="backup-actions">
              <button @click="download"><Download />匯出存檔</button>
              <button @click="filePicker?.click()"><Upload />匯入備份</button>
              <input
                ref="filePicker"
                hidden
                style="display: none"
                type="file"
                accept=".json,application/json"
                @change="restore"
              />
            </div>
            <small>SR 樂園 · 進度儲存在此瀏覽器</small>
            <div v-if="devComplete" class="dev-actions">
              <button @click="devComplete">一鍵完成主線任務</button
              ><button v-if="devFill" @click="devFill">恢復全部雞腿</button>
            </div>
            <button class="reset-game" @click="reset">重新開始</button>
          </div>
          <br v-if="modal !== '背包' && modal !== '設定'" /><button
            v-if="modal !== '背包'"
            class="primary"
            @click="close()"
          >
            {{ g.intro ? "返回" : "開始修復" }}
          </button>
        </section>
      </div>
      <dialog ref="promptBox" aria-labelledby="paper-question">
        <img class="abu" :src="abu" alt="阿蔔" />
        <h2>{{ choice ? "確認操作" : "阿蔔提醒" }}</h2>
        <p id="paper-question">{{ question }}</p>
        <form method="dialog">
          <button v-if="choice" value="no" autofocus>取消</button>
          <button class="primary" value="yes">
            {{ choice ? "確定" : "知道了" }}
          </button>
        </form>
      </dialog>
    </section>
  </main>
</template>
<style scoped src="../assets/css/paper.css"></style>
