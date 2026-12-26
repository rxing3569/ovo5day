<script setup lang="ts">
import { names, tutorial, basket, wall } from "~/data/park";
import {
  startFarm,
  validFarm,
  place,
  pair,
  transfer,
  available,
  price,
  deliverFarm,
} from "~/utils/farm";
useHead({ title: "樂園小鎮｜兔子的胡蘿蔔農場" });
const key = "park:farm:v2";
const g = ref(startFarm()),
  sel = ref(-1),
  panel = ref(""),
  hint = ref<number[]>([]),
  msg = ref(""),
  pop = ref(-1),
  mood = ref(""),
  offline = ref(false);
const current = computed(() => g.value.cells[sel.value] || 0);
const opened = computed(() => g.value.cells.filter((n) => n >= 0).length);
const matches = (i: number) =>
  pair(current.value, g.value.cells[i]) || hint.value.includes(i);
const drag = ref<{ i: number; x: number; y: number; moved: boolean }>();
let idle: number, flash: number;
function wait() {
  hint.value = [];
  clearTimeout(idle);
  idle = window.setTimeout(() => {
    const c = g.value.cells;
    for (const i of c.keys()) {
      const j = c.findIndex((v, k) => k !== i && pair(c[i], v));
      if (j >= 0) {
        hint.value = [i, j];
        break;
      }
    }
  }, 5000);
}
onMounted(() => {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "null");
    if (validFarm(stored)) g.value = stored;
    else
      g.value.motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    offline.value = true;
  }
  wait();
});
onUnmounted(() => {
  clearTimeout(idle);
  clearTimeout(flash);
});
function save(i = -1, text = "", face = "") {
  sel.value = -1;
  msg.value = text;
  mood.value = face;
  pop.value = i;
  clearTimeout(flash);
  flash = window.setTimeout(() => {
    pop.value = -1;
    mood.value = "";
    msg.value = "";
  }, 1600);
  wait();
  try {
    localStorage.setItem(key, JSON.stringify(g.value));
    offline.value = false;
  } catch {
    offline.value = true;
  }
}
function pick(i: number, from = -1) {
  const j = from >= 0 ? from : sel.value,
    c = g.value.cells,
    n = c[i];
  wait();
  msg.value = "";
  if (from < 0 && n === basket) {
    const target = place(g.value);
    save(target, target < 0 ? "棋盤滿了，請合成或放入背包" : "");
    return;
  }
  if (j >= 0 && j !== i && transfer(g.value, j, i, from >= 0)) {
    save(i, n < 0 ? "開地成功！" : "", n < 0 ? "wow" : "");
    return;
  }
  if (from >= 0) {
    if (n < 0) msg.value = "需要相同階段的作物";
    return;
  }
  sel.value = i === j || !n ? -1 : i;
}
function down(e: PointerEvent, i: number) {
  if (!e.isPrimary || e.button !== 0) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  drag.value = { i, x: e.clientX, y: e.clientY, moved: false };
  wait();
}
function move(e: PointerEvent) {
  const d = drag.value;
  if (!d || !e.isPrimary || g.value.cells[d.i] <= 0) return;
  if (Math.hypot(d.x - e.clientX, d.y - e.clientY) > 6) d.moved = true;
  if (d.moved) {
    d.x = e.clientX;
    d.y = e.clientY;
  }
}
function up(e: PointerEvent) {
  if (!e.isPrimary) return;
  const d = drag.value;
  drag.value = undefined;
  const t = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest<HTMLElement>("[data-cell]");
  if (!t || !d) return;
  const i = Number(t.dataset.cell);
  if (d.moved || i === d.i) pick(i, d.moved ? d.i : -1);
}
function submit(i: number) {
  const o = g.value.orders[i],
    amount = price(o);
  if (!o.every((_, j) => available(g.value, o, j))) {
    msg.value = "請先集齊訂單上的作物";
    return;
  }
  if (g.value.motion) {
    const used = new Set<number>();
    for (const n of o) {
      const k = g.value.cells.findIndex((v, j) => v === n && !used.has(j));
      used.add(k);
      const a = document.querySelector<HTMLElement>('[data-cell="' + k + '"]'),
        b = document.querySelectorAll(".farm-order")[i];
      if (!a || !b) continue;
      const r = a.getBoundingClientRect(),
        dest = b.getBoundingClientRect(),
        fly = a.cloneNode(true) as HTMLElement;
      fly.removeAttribute("data-cell");
      Object.assign(fly.style, {
        position: "fixed",
        pointerEvents: "none",
        left: r.left + "px",
        top: r.top + "px",
        width: r.width + "px",
        height: r.height + "px",
        background: "none",
        zIndex: 10,
      });
      document.body.append(fly);
      fly.animate(
        [
          { transform: "translate(0,0)" },
          {
            transform:
              "translate(" +
              (dest.left - r.left + 28) +
              "px," +
              (dest.top - r.top) +
              "px) scale(.45)",
            opacity: 0,
          },
        ],
        450,
      ).onfinish = () => fly.remove();
    }
  }
  if (deliverFarm(g.value, i)) save(-1, "交付成功！ 金幣 +" + amount, "happy");
}
function bag(i: number) {
  if (
    i < 0 &&
    current.value > 0 &&
    current.value < 8 &&
    g.value.bag.length < 5
  ) {
    g.value.bag.push(current.value);
    g.value.cells[sel.value] = 0;
    save();
    panel.value = "";
  } else if (i >= 0 && g.value.bag[i]) {
    const k = place(g.value, g.value.bag[i]);
    if (k < 0) {
      alert("棋盤滿了");
      return;
    }
    g.value.bag.splice(i, 1);
    save(k);
    panel.value = "";
  }
}
function discard() {
  if (
    current.value > 0 &&
    current.value < 8 &&
    confirm("丟棄" + names[current.value] + "？")
  ) {
    g.value.cells[sel.value] = 0;
    save();
  }
}
function reset() {
  if (confirm("重新開始兔子農場？")) {
    g.value = startFarm();
    panel.value = "";
    save();
  }
}
</script>
<template>
  <main class="farm" :class="{ still: !g.motion }">
    <section class="phone">
      <div class="sky">
        <svg
          class="hills"
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle cx="70" cy="79" r="31" fill="#ffecae" />
          <path
            fill="#fff7e6"
            d="M116 90q-4-13 12-12q12-30 32-5q24-2 25 17M245 62q5-15 15-10q15-25 30 0q12-4 15 10"
          />
          <path fill="#83bd92" d="M0 112Q84 69 160 121Q270 43 400 99V220H0" />
          <path fill="#ffdb95" d="M51 108L95 75L135 106V160H51" />
          <path fill="#ce5841" d="M36 111L93 65L148 110H129L94 85L55 111" />
          <path fill="#9c5238" d="M79 117H109V162H79" />
          <path fill="#a4d05a" d="M0 118Q152 144 253 118T400 133V220H0" />
          <path fill="#79ae4f" d="M0 163Q177 113 400 174V220H0" />
        </svg>
        <header>
          <button @click="panel = '任務'">
            ★ Lv.{{ 1 + Math.floor(g.done / 5) }}</button
          ><span><FarmArt :n="6" class="mini" /> {{ g.harvest }}</span
          ><span><i class="coin"></i> {{ g.coins }}</span
          ><button aria-label="設定" @click="panel = '設定'">⚙</button>
        </header>
        <div class="shelf">
          <button class="tile" @click="panel = '圖鑑'">
            <FarmArt :n="7" />圖鑑
          </button>
          <button class="tile blue" @click="panel = '任務'">
            <b>✓</b>任務
          </button>
          <button
            v-for="(o, i) in g.orders"
            :key="g.done + '-' + i"
            class="farm-order"
            :class="{ ready: o.every((_, k) => available(g, o, k)) }"
            @click="submit(i)"
          >
            <FarmArt class="bunny" :n="10" :mood="mood" />
            <small
              >{{ tutorial[g.done] || "收成訂單" }}　<i class="coin"></i
              >{{ price(o) }}</small
            >
            <span
              v-for="(n, k) in o"
              :key="k"
              :class="{ ok: available(g, o, k) }"
              ><FarmArt :n="n" /><i v-if="available(g, o, k)">✓</i></span
            >
            <strong v-if="o.every((_, k) => available(g, o, k))">交付</strong>
          </button>
        </div>
      </div>
      <div class="board">
        <button
          v-for="(n, i) in g.cells"
          :key="i"
          :data-cell="i"
          :aria-label="(n < 0 && n !== wall ? '封印' : '') + names[Math.abs(n)]"
          :class="{
            brick: n === wall,
            seal: n < 0 && n !== wall,
            chosen: sel === i,
            match: matches(i) && sel !== i,
            pop: pop === i,
            faded: drag?.moved && drag.i === i,
          }"
          @pointerdown="down($event, i)"
          @pointermove="move"
          @pointerup="up"
          @pointercancel="drag = undefined"
          @click.prevent="!$event.detail && pick(i)"
        >
          <FarmArt v-if="n && n !== wall" :n="Math.abs(n)" />
          <svg v-if="n === basket" class="bolt" viewBox="0 0 32 40">
            <path
              fill="#24cafe"
              stroke="white"
              stroke-width="3"
              d="M11 3H29L19 17H28L5 37L12 22H3Z"
            />
          </svg>
        </button>
      </div>
      <footer>
        <button @click="panel = '背包'">
          <svg viewBox="0 0 64 60" stroke="#7e4124" stroke-width="3">
            <rect x="23" y="4" width="18" height="16" rx="6" fill="#ffcd85" />
            <rect x="9" y="12" width="46" height="44" rx="14" fill="#c77136" />
            <rect x="14" y="31" width="36" height="22" rx="8" fill="#ffae54" />
            <path
              d="M10 30Q32 39 54 30V22Q51 9 32 10Q12 9 10 22Z"
              fill="#ffcc78"
            />
            <rect
              x="27"
              y="29"
              width="10"
              height="12"
              rx="3"
              fill="#fff0a3"
            /></svg
          ><small>{{ g.bag.length }}/5</small>
        </button>
        <div aria-live="polite">
          <template v-if="msg">{{ msg }}</template>
          <template v-else-if="current === wall"
            >開啟相鄰地塊，露出作物</template
          >
          <template v-else-if="current"
            ><b>{{ names[Math.abs(current)] }} · Lv.{{ Math.abs(current) }}</b>
            <small v-if="current < 0">拖入同階作物即可開地</small>
            <small v-else
              >{{
                current === 7 ? "最高階" : "下一階 " + names[current + 1]
              }}　<button @click="discard">丟棄</button></small
            ></template
          >
          <template v-else>{{
            g.done ? "點擊物品查看詳情" : "點籃子取種子，合併相同作物"
          }}</template>
        </div>
        <button @click="panel = '地圖'">
          <svg viewBox="0 0 64 60">
            <path
              d="M6 15L23 9L41 15L58 9V49L41 55L23 49L6 55Z"
              fill="#ffde98"
              stroke="#fff"
              stroke-width="4"
            />
            <path
              d="M9 39L22 29L40 39L55 27"
              stroke="#59b4d6"
              stroke-width="6"
              fill="none"
            />
            <path
              d="M34 39Q8 5 34 4Q60 5 34 39"
              fill="#f55b46"
              stroke="white"
              stroke-width="2"
            />
            <circle cx="34" cy="16" r="5" fill="white" /></svg
          ><small>{{ opened }}/63</small>
        </button>
      </footer>
      <small v-if="offline" class="warning">無法存取進度</small>
      <FarmArt
        v-if="drag?.moved"
        class="ghost"
        :n="g.cells[drag.i]"
        :style="{ left: drag.x + 'px', top: drag.y + 'px' }"
      />
      <div v-if="panel" class="veil" @click.self="panel = ''">
        <section role="dialog" :aria-label="panel">
          <h2>{{ panel }}</h2>
          <template v-if="panel === '圖鑑'"
            ><div v-for="n in 7" :key="n" class="line">
              <FarmArt
                :n="n"
                :style="{
                  filter: n > g.highest ? 'brightness(0) opacity(.3)' : '',
                }"
              />
              Lv.{{ n }}　{{ n > g.highest ? "尚未發現" : names[n] }}
            </div></template
          >
          <template v-if="panel === '背包'"
            ><p>點選棋盤作物後可存入，點背包作物取回。</p>
            <div class="slots">
              <button v-for="n in 5" :key="n" @click="bag(n - 1)">
                <FarmArt v-if="g.bag[n - 1]" :n="g.bag[n - 1]" />
              </button>
            </div>
            <button
              :disabled="current <= 0 || g.bag.length >= 5"
              @click="bag(-1)"
            >
              存入選取作物
            </button></template
          >
          <template v-if="panel === '地圖'"
            ><div class="map">
              <i
                v-for="(n, i) in g.cells"
                :key="i"
                :style="{
                  background:
                    n >= 0 ? '#86bb52' : n === wall ? '#ab7771' : '#eaae65',
                }"
              />
            </div>
            開地 {{ opened }} / 63　收成 {{ g.harvest }}</template
          >
          <template v-if="panel === '任務'"
            ><p>
              已交付 {{ g.done }} 張訂單，再交付 {{ 5 - (g.done % 5) }} 張升級
            </p>
            <div v-for="(o, i) in g.orders" :key="i">
              {{ o.map((n) => names[n]).join(" + ") }}　<i class="coin"></i
              >{{ price(o) }}
            </div>
            <p>
              集齊作物後點兔子訂單交付。交付胡蘿蔔寶寶可累積收成。
            </p></template
          >
          <template v-if="panel === '設定'"
            ><p>
              點種子籃生成種子，拖曳或依序點選相同作物合成。把作物拖到同階封印上開地。長按拖曳籃子即可搬移。
            </p>
            <button
              @click="
                g.motion = !g.motion;
                save();
              "
            >
              動畫 {{ g.motion ? "開" : "關" }}</button
            ><button @click="reset">重新開始</button></template
          >
          <br /><button @click="panel = ''">返回農場</button>
        </section>
      </div>
    </section>
  </main>
</template>
<style scoped>
.farm {
  background: white;
  display: grid;
  place-items: center;
  height: 100dvh;
  color: #743d28;
  font-weight: 800;
  user-select: none;
  -webkit-touch-callout: none;
}
.phone {
  width: min(
    100vw,
    460px,
    calc(
      (100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom)) / 1.92
    )
  );
  height: min(100dvh, 1000px);
  position: relative;
  display: flex;
  flex-direction: column;
  container-type: size;
  background: linear-gradient(95deg, #ae3444, #d45045, #ae3244);
  overflow: hidden;
  font-size: 14px;
}
button {
  font: inherit;
  color: inherit;
  border: 0;
  padding: 0;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
}
button:disabled {
  opacity: 0.4;
}
.sky {
  flex: 1;
  position: relative;
  background: linear-gradient(#76c6f9, #ffe5a4);
  border-bottom: 1.4cqw solid #873032;
  margin-bottom: 2cqw;
}
.hills {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
header,
.shelf,
footer {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0 3cqw;
}
header {
  top: calc(3cqw + env(safe-area-inset-top));
  color: white;
  font-size: 3.6cqw;
  text-shadow: 0 1px 2px #573924;
}
header > * {
  border-radius: 7cqw;
  padding: 1cqw 2cqw;
  background: #344568a6;
  border: 2px solid #fff8;
  min-width: 21%;
  text-align: center;
}
header button {
  background: #309f7c;
  border-color: #ffe897;
  box-shadow: 0 2px #287565;
}
header button:last-child {
  font-size: 5cqw;
  min-width: 10%;
  padding: 0;
}
.shelf {
  bottom: 0;
  gap: 2cqw;
  align-items: flex-end;
  padding-bottom: 1cqw;
  justify-content: flex-start;
}
.tile,
.farm-order,
footer div,
.veil section {
  position: relative;
  border-radius: 3cqw;
  background: #ffebcf;
  box-shadow:
    0 1cqw #7e3329,
    0 1.4cqw 2cqw #64183166,
    inset 0 0 0 0.5cqw #fffc;
}
.tile {
  width: 14cqw;
  height: 16cqw;
  background: linear-gradient(#ffe984, #ffa829);
  font-size: 2.8cqw;
}
.tile svg,
.tile b {
  display: block;
  height: 10cqw;
  margin: auto;
}
.blue {
  background: linear-gradient(#d7f8ff, #8395ff);
}
.blue b {
  font-size: 9cqw;
  line-height: 1;
  color: #48b822;
  text-shadow: 1px 2px white;
}
.farm-order {
  margin-left: auto;
  width: 30cqw;
  max-width: 40cqw;
  flex: 1;
  height: 18cqw;
  background: linear-gradient(#ffd89f 31%, #fff5df 31%);
  white-space: nowrap;
}
.farm-order small {
  font-size: 2.55cqw;
  display: block;
  height: 5cqw;
}
.farm-order span {
  position: relative;
  display: inline-block;
  width: 11cqw;
  height: 11cqw;
  border-radius: 2cqw;
  background: #edd0af;
  margin: 0 0.5cqw;
}
.farm-order .ok {
  background: #94cd50;
}
.farm-order span i {
  position: absolute;
  bottom: 0;
  right: 0;
  color: white;
}
.farm-order strong {
  position: absolute;
  top: -6cqw;
  right: -1cqw;
  color: white;
  background: #51ab32;
  border: 2px solid white;
  padding: 0 1cqw;
  border-radius: 2cqw;
  font-size: 3cqw;
}
.ready {
  outline: 1cqw solid #c9ff5a;
}
.bunny {
  position: absolute;
  width: clamp(
    12cqw,
    calc(
      100cqh - 180cqw - env(safe-area-inset-top) - env(safe-area-inset-bottom)
    ),
    20cqw
  );
  bottom: 93%;
  left: 50%;
  transform: translateX(-50%);
}
.board {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(9, 1fr);
  width: 94%;
  aspect-ratio: 7/9;
  margin: auto;
  box-shadow:
    0 0 0 1.1cqw #ffbc47,
    0 1.4cqw 0 1cqw #832836,
    0 2cqw 3cqw #520c29;
  border-radius: 1cqw;
  overflow: hidden;
}
.board button {
  background: #f5dfc6;
  position: relative;
  touch-action: none;
  min-width: 0;
  min-height: 0;
}
.board button:nth-child(odd):not(.brick, .seal, .chosen) {
  background: #eacfb2;
}
.board svg {
  position: absolute;
  inset: 0;
  width: 100%;
  pointer-events: none;
}
.board .brick {
  background: linear-gradient(#ae7781, #965f70);
  box-shadow:
    inset 0 0 0 0.6cqw #c88d91,
    inset 0 1.5cqw #ffffff26,
    inset 0 -1.5cqw #58213826;
  border-radius: 1.3cqw;
}
.board .brick:after {
  content: "";
  position: absolute;
  top: 46%;
  left: 0;
  width: 100%;
  height: 9%;
  background: #c88d91;
}
.board .seal {
  background: #dba788;
}
.seal svg {
  filter: brightness(0.82);
  transform: translateY(-6%) scale(0.9);
}
.seal:after {
  content: "";
  position: absolute;
  inset: 61% 1% 0;
  background: linear-gradient(80deg, #c46d69 48%, #9c4c51 49% 52%, #e38e79 53%);
  clip-path: polygon(0 0, 32% 15%, 45% 50%, 65% 17%, 100% 0, 100% 100%, 0 100%);
  border-radius: 1cqw;
  box-shadow: inset 0 -1cqw #8c494b;
}
.board button.chosen {
  background: #98c849;
}
.board .match {
  box-shadow: inset 0 0 0 1cqw #9cc93f;
  animation: pulse 1s infinite alternate;
}
.board .bolt {
  inset: auto -3% -3% auto;
  width: 39%;
  filter: drop-shadow(0 1px 2px #008eff);
}
.pop svg,
.ready .bunny {
  animation: jump 0.45s;
}
.pop:before {
  content: "✦";
  position: absolute;
  top: 0;
  left: 5%;
  color: #ffab00;
  animation: jump 0.4s;
}
@keyframes jump {
  50% {
    scale: 1.16;
    translate: 0 -10%;
  }
}
@keyframes pulse {
  to {
    filter: brightness(1.17);
  }
}
.faded {
  opacity: 0.56;
}
.ghost {
  position: fixed;
  width: 14cqw;
  translate: -50% -56%;
  pointer-events: none;
  z-index: 4;
}
footer {
  position: relative;
  gap: 2cqw;
  padding: 6cqw 3cqw calc(4cqw + env(safe-area-inset-bottom));
}
footer > button {
  background: linear-gradient(#4ab980, #117c64);
  width: 15cqw;
  height: 15cqw;
  border-radius: 50%;
  color: white;
  border: 0.8cqw solid #ffd25a;
  font-size: 7cqw;
  line-height: 1;
  box-shadow: 0 1cqw #732c32;
}
footer small {
  display: block;
  font-size: 2.8cqw;
  line-height: 1.4;
}
footer div {
  flex: 1;
  display: grid;
  place-content: center;
  text-align: center;
  font-size: 3.2cqw;
  height: 15cqw;
}
footer div button {
  color: #b93530;
}
.veil {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: #32102188;
  z-index: 5;
}
.veil section {
  padding: 5cqw;
  width: 88%;
  text-align: center;
  max-height: 90%;
  overflow: auto;
  line-height: 1.8;
}
.veil button {
  background: #287d5e;
  color: white;
  padding: 2cqw;
  border-radius: 2cqw;
  margin: 2cqw 1cqw 0;
}
.line,
.slots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3cqw;
}
.line svg {
  width: 12cqw;
}
.slots {
  gap: 0;
}
.slots button {
  width: 13cqw;
  height: 13cqw;
  padding: 0;
  background: #ddb286;
}
.map {
  margin: 3cqw auto;
  display: grid;
  width: 53cqw;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.map i {
  aspect-ratio: 1;
}
.warning {
  position: absolute;
  top: 0;
  background: white;
}
.still *,
.still *:before {
  animation: none !important;
}

.mini {
  vertical-align: middle;
  width: 5cqw;
  margin: -1cqw 0;
}
.coin {
  display: inline-block;
  vertical-align: middle;
  width: 1em;
  height: 1em;
  margin-right: 0.25em;
  border-radius: 50%;
  border: 2px solid #ffdd5b;
  background: linear-gradient(130deg, #fff49a, #ffad14 60%);
  box-shadow:
    0 1px #be6922,
    inset 1px 1px #e79522;
}
footer > button svg {
  display: block;
  margin: auto;
  width: 8.6cqw;
}
.board .brick {
  background: linear-gradient(#b57f86, #a56e7e);
  border-radius: 0.8cqw;
}
.board {
  background: #c88d91;
}
.farm-order small {
  line-height: 5cqw;
}
@media (max-aspect-ratio: 1/1) {
  .farm {
    background: #ad3641;
  }
}
</style>
