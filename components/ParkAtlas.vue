<script setup lang="ts">
import { ends, cfg } from "~/utils/star";
import Panzoom from "@panzoom/panzoom";
import { LockKeyhole, Hammer, Ticket, Check } from "lucide-vue-next";
import { portrait, building } from "~/utils/facility";
const props = defineProps<{
  stage: number;
  buildingStage: number;
  main: number;
  skin: number;
  motion: boolean;
  visitors: number;
  booth: number;
}>();
const total = (k: number) => ends[k + 1] - ends[k];
const count = (k: number) =>
  Math.min(total(k), Math.max(0, props.main - ends[k]));
const base = useRuntimeConfig().app.baseURL;
const emit = defineEmits(["repair", "income"]);
import { spots, scenery, siteNames } from "~/data/paper";
const layers = computed(() =>
  [
    ...scenery,
    ...spots.map(([x, y], k) => ({
      art: building(
        k,
        props.stage < k
          ? 0
          : props.stage === k
            ? 1
            : props.stage >= 5 || (k === 1 && props.booth > 1)
              ? 3
              : 2,
      ),
      x,
      y,
      w: k === 0 ? 15 : 11,
    })),
    ...(props.stage >= 4
      ? [{ art: "flower" + props.skin, x: 57, y: 46, w: 5 }]
      : []),
  ].sort((a, b) => a.y - b.y),
);
const atlas = ref<HTMLElement>(),
  view = ref<HTMLElement>();
let camera: ReturnType<typeof Panzoom>, observer: ResizeObserver;
let start = [0, 0];
function record(e: PointerEvent) {
  start = [e.clientX, e.clientY];
}
function guard(e: MouseEvent) {
  if (e.detail && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8)
    e.stopPropagation();
}
const focusY = (height: number) => (height < 661 ? 0.31 : 0.39);
function initialPosition() {
  const v = view.value!,
    size = atlas.value!.offsetWidth;
  const [x, y] = spots[Math.min(props.stage, spots.length - 1)];
  return {
    startX: (v.clientWidth - size) / 2 + size * (0.5 - x / 100),
    startY: v.clientHeight * focusY(v.clientHeight) - size * (1.2 + y / 100),
  };
}
onMounted(() => {
  camera = Panzoom(atlas.value!, {
    contain: "outside",
    ...initialPosition(),
    pinchAndPan: true,
    minScale: 0.55,
    maxScale: 2.5,
    animate: false,
  });
  view.value!.addEventListener("wheel", camera.zoomWithWheel, {
    passive: false,
  });
  let width = view.value!.clientWidth,
    height = view.value!.clientHeight,
    size = atlas.value!.offsetWidth;
  observer = new ResizeObserver(() => {
    const { x, y } = camera.getPan();
    const v = view.value!,
      ratio = atlas.value!.offsetWidth / size;
    camera.pan(
      v.clientWidth / 2 + (x - width / 2) * ratio,
      v.clientHeight * focusY(v.clientHeight) +
        (y - height * focusY(height)) * ratio,
      { force: true },
    );
    width = v.clientWidth;
    height = v.clientHeight;
    size = atlas.value!.offsetWidth;
  });
  observer.observe(view.value!);
});
const phase = computed(() => props.buildingStage);
const focus = ref("");
watch(phase, (k) => {
  focus.value = "";
  if (k < 0) return;
  // Use the rendered map bounds so manual zoom and pan remain intact.
  const v = view.value!.getBoundingClientRect();
  const map = atlas.value!.querySelector(".island")!.getBoundingClientRect();
  const size = atlas.value!.offsetWidth;
  const zoom = map.width / size;
  const [x, y] = spots[k];
  const scale = Math.min(1.35, v.width / (size * 0.18)) / zoom;
  const dx =
    (v.left + v.width / 2 - map.left) / zoom - ((size * x) / 100) * scale;
  const dy =
    (v.top + v.height / 2 - map.top) / zoom - size * (y / 100 - 0.012) * scale;
  focus.value = `translate(${dx}px,${dy}px) scale(${scale})`;
});
onBeforeUnmount(() => {
  observer.disconnect();
  view.value?.removeEventListener("wheel", camera.zoomWithWheel);
  camera.destroy();
});
</script>
<template>
  <div
    class="viewport"
    ref="view"
    :class="{ constructing: phase >= 0 }"
    :style="{ '--duration': cfg.animations.repair + 'ms' }"
  >
    <div
      class="atlas"
      :class="{ playing: motion }"
      @pointerdown.capture="record"
      @click.capture="guard"
      ref="atlas"
    >
      <div class="island" :style="{ transform: focus }">
        <PaperTerrain />
        <img
          v-for="p in layers.filter(
            (p) => phase < 0 || !p.art.startsWith('ride-' + phase + '-'),
          )"
          :key="p.art + '-' + p.x + '-' + p.y"
          class="paper"
          :class="{ gate: p.art.startsWith('ride-0-') }"
          :style="{
            left: p.x + '%',
            top: p.y + '%',
            width: p.w + '%',
            zIndex: Math.round((p.y + 120) / 2.1),
          }"
          :src="base + 'paper/' + p.art + '.svg'"
          draggable="false"
          alt=""
        />
        <div
          v-if="phase >= 0"
          class="works"
          :style="{
            left: spots[phase][0] + '%',
            top: spots[phase][1] + '%',
            width: phase === 0 ? '15%' : '11%',
          }"
        >
          <img
            v-for="i in 3"
            :key="'old' + i"
            :class="'old slice' + i"
            :src="base + 'paper/' + building(phase, 1) + '.svg'"
            alt=""
          />
          <img
            v-for="i in 3"
            :key="'new' + i"
            :class="'fresh slice' + i"
            :src="base + 'paper/' + building(phase, 3) + '.svg'"
            alt=""
          />
          <div class="construction" aria-hidden="true">
            <i v-for="i in 6" :key="i" :style="{ '--n': i }"></i
            ><Hammer /><span></span>
          </div>
          <b
            v-for="n in 20"
            :key="n"
            :style="{
              rotate: n * 18 + 'deg',
              background: ['#ffca48', '#ff7972', '#64ccb8', '#fff'][n % 4],
            }"
          />
        </div>
        <div
          v-for="([x, y], k) in spots"
          :key="k"
          :style="{ left: x + '%', top: y + '%' }"
          class="spot"
          :class="{ waiting: k > stage, branded: portrait(k) }"
        >
          <img v-if="portrait(k)" :src="portrait(k)" class="crest" alt="" />
          <button v-if="k === stage" class="task" @click="emit('repair')">
            <Hammer />查看任務
          </button>
          <button
            v-else-if="k === 1 && stage > 1"
            class="task income"
            @click="emit('income')"
          >
            <Ticket />售票亭
          </button>
          <span v-else-if="k > stage"><LockKeyhole :size="18" /></span>
          <Check v-else class="done" />
          <b class="sign"
            ><strong
              class="ring"
              role="progressbar"
              :aria-label="siteNames[k]"
              :aria-valuenow="count(k)"
              :aria-valuemax="total(k)"
              :style="{
                '--fill': (count(k) / total(k)) * 360 + 'deg',
                '--ink':
                  k < stage
                    ? '#37866b'
                    : count(k) === total(k)
                      ? '#eea426'
                      : '#4da483',
              }"
              ><LockKeyhole v-if="k > stage" :size="15" /><Check
                v-else-if="k < stage"
                :size="18"
              /><template v-else
                >{{ count(k) }}/{{ total(k) }}</template
              ></strong
            >{{ siteNames[k] }}</b
          >
        </div>
        <i
          v-for="n in visitors"
          :key="n"
          :style="{
            animationDelay: -n * 1.4 + 's',
            animationPlayState: motion ? 'running' : 'paused',
            background: ['#d44f66', '#479ca4', '#636dda'][n % 3],
          }"
        />
      </div>
    </div>
  </div>
</template>
<style scoped>
.viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #b0e2ef;
  touch-action: none;
}
.atlas {
  position: relative;
  width: max(1630px, 155dvh);
  aspect-ratio: 1 / 2.45;
  background: #b9dff0;
}
.island {
  transform-origin: 0 0;
  transition: transform calc(var(--duration) * 0.15);
  position: absolute;
  top: 48.97959184%;
  width: 100%;
  aspect-ratio: 1;
  background-size: 100%;
  cursor: grab;
}
.spot,
.flowers {
  position: absolute;
  translate: -50% -50%;
  text-align: center;
  pointer-events: none;
}
.paper {
  position: absolute;
  translate: -50% -60%;
  pointer-events: none;
  filter: drop-shadow(0 4px 1px #634a3326);
}
.playing .paper {
  animation: place 0.36s ease-out;
}
@keyframes place {
  from {
    scale: 0.72;
    opacity: 0.3;
  }
}
.spot {
  z-index: 101;
}
.spot {
  margin-top: -5.9%;
}
button,
.spot span,
.done {
  display: flex;
  align-items: center;
  gap: 5px;
  border-radius: 22px;
  padding: 8px 12px;
  font: 800 14px system-ui;
  box-shadow: 0 3px 6px #44507855;
  border: 3px solid white;
  background: #527584;
  color: white;
  cursor: pointer;
  position: relative;
  z-index: 102;
  pointer-events: auto;
  min-height: 44px;
}
.spot span,
.done {
  padding: 6px;
  min-height: 0;
  background: #726f8e;
  pointer-events: none;
}
.done {
  background: #58bf78;
  box-sizing: content-box;
  width: 13px;
  height: 13px;
}
.task {
  background: #327967;
  box-shadow:
    0 3px 0 #235449,
    0 6px 10px #335d4833;
  border-color: #fff4ae;
}
.task svg {
  color: #ffe499;
  width: 21px;
}
.income {
  background: #a75432;
}
.flowers {
  left: 50%;
  top: 78%;
  color: #ec4891;
  text-shadow: 1px 2px white;
  font-size: 32px;
}
i {
  position: absolute;
  left: 50%;
  top: 69%;
  z-index: 70;
  outline: 3px solid white;
  width: 12px;
  height: 17px;
  border-radius: 8px;
  animation: stroll 10s linear infinite alternate;
  pointer-events: none;
}
i:before {
  content: "";
  position: absolute;
  width: 13px;
  height: 12px;
  top: -9px;
  background: #ffd8b3;
  border-radius: 50%;
  border-top: 5px solid #844c38;
}
@keyframes stroll {
  0% {
    translate: -139px 60px;
  }
  50% {
    translate: 0 0;
  }
  100% {
    translate: 135px 55px;
  }
}
.sign {
  position: absolute;
  top: calc(50% + max(188px, 17.9dvh));
  left: 50%;
  translate: -50% -50%;
  white-space: nowrap;
  font-size: 16px;
  letter-spacing: 1px;
  background: #fff4d9;
  color: #395c50;
  border: 3px solid white;
  padding: 4px 16px;
  border-radius: 12px;
  box-shadow:
    0 3px #ac8861,
    inset 0 0 0 1px #dec8a1;
}
.north {
  width: 100%;
  position: absolute;
  bottom: 100%;
  pointer-events: none;
}
.crest {
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: max(78px, 7.4dvh);
  transform: translateY(-16px);
  filter: drop-shadow(0 3px 1px #72412533);
}
.branded button,
.branded span,
.branded .done {
  transform: translateY(-82px);
}
.branded .sign {
  top: calc(50% + max(201px, 19dvh));
}
@media (max-height: 660px) {
  .gate {
    scale: 0.77;
  }
  .branded .crest {
    width: 52px;
    transform: translateY(9px);
  }
  .branded button {
    font-size: 13px;
    padding: 3px 6px;
  }
  .branded .sign {
    font-size: 14px;
  }
  .branded button,
  .branded span {
    transform: translate(89px, -8px);
  }
  .branded .sign {
    top: calc(50% + 176px);
  }
}
.sign {
  display: flex;
  align-items: center;
  padding: 3px 9px 3px 4px;
  gap: 5px;
}
@property --fill {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}
.ring {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  font: 800 13px system-ui;
  background:
    radial-gradient(circle, #fffaf0 52%, transparent 54%),
    conic-gradient(var(--ink) var(--fill), #d9d8cd 0);
}
.playing .ring {
  transition: --fill 0.45s ease;
}
.constructing {
  pointer-events: none;
}
.constructing .spot {
  opacity: 0;
}
.works {
  position: absolute;
  aspect-ratio: 1;
  translate: -50% -60%;
  z-index: 110;
}
.works img {
  position: absolute;
  inset: 0;
  width: 100%;
  animation: assemble var(--duration) both;
}
.works .old {
  animation-name: crumble;
}
.slice1 {
  clip-path: inset(65% 0 0);
  --dx: -25%;
  --fall: 0px;
}
.slice2 {
  clip-path: inset(32% 0 34.7%);
  --dx: 18%;
  --fall: -60px;
}
.slice3 {
  clip-path: inset(0 0 67.7%);
  --dx: -15%;
  --fall: -130px;
}
.works b {
  position: absolute;
  left: 49%;
  top: 48%;
  height: 5%;
  width: 2.6%;
  animation: celebrate var(--duration) both;
}
@keyframes crumble {
  0%,
  15% {
    opacity: 1;
    transform: none;
  }
  35%,
  100% {
    opacity: 0;
    transform: translate(var(--dx), 30%) rotate(22deg);
  }
}
@keyframes assemble {
  0%,
  32% {
    opacity: 0;
    transform: translateY(calc(var(--fall) - 40px));
  }
  45% {
    opacity: 1;
    transform: translateY(var(--fall));
  }
  60% {
    transform: translateY(min(0px, calc(var(--fall) + 60px)));
  }
  74% {
    transform: none;
    filter: brightness(0.94);
  }
  84% {
    filter: brightness(1.45) drop-shadow(0 0 5px gold);
  }
  100% {
    filter: none;
  }
}
@keyframes celebrate {
  0%,
  74% {
    opacity: 0;
  }
  78% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-1600%) rotate(250deg);
  }
}

.construction {
  position: absolute;
  inset: 0;
  animation: site var(--duration) both;
}
.construction span {
  position: absolute;
  bottom: 12%;
  left: 12%;
  width: 76%;
  height: 9%;
  background: repeating-linear-gradient(
    120deg,
    #fbc85b 0 14px,
    #75583e 14px 26px
  );
  border: 4px solid white;
  border-radius: 7px;
}
.construction svg {
  position: absolute;
  right: 12%;
  top: 6%;
  width: 32%;
  height: 32%;
  fill: #fab250;
  color: #694338;
  filter: drop-shadow(2px 2px white);
  transform-origin: 10% 90%;
  animation: hammer calc(var(--duration) * 0.125) infinite;
}
.construction i {
  position: absolute;
  width: 30%;
  height: 25%;
  border-radius: 50%;
  background: #fff8e8;
  bottom: 12%;
  left: calc(var(--n) * 14% - 12%);
  box-shadow:
    -17px 4px #f6e6ce,
    10px -9px #fff8e8;
  animation: dust calc(var(--duration) * 0.31)
    calc(var(--duration) * 0.045 * var(--n)) infinite both;
}
@keyframes dust {
  0% {
    opacity: 0;
    transform: scale(0.2);
  }
  35% {
    opacity: 0.95;
  }
  100% {
    opacity: 0;
    transform: translateY(-180%) scale(1.25);
  }
}
@keyframes hammer {
  50% {
    transform: rotate(-65deg);
  }
}
@keyframes site {
  0%,
  14%,
  78%,
  100% {
    opacity: 0;
  }
  25%,
  67% {
    opacity: 1;
  }
}
</style>
