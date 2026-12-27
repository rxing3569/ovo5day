<script setup lang="ts">
import { ends } from "~/utils/star";
import Panzoom from "@panzoom/panzoom";
import { LockKeyhole, Hammer, Ticket, Check } from "lucide-vue-next";
import { portrait, building } from "~/utils/facility";
const props = defineProps<{
  stage: number;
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
onBeforeUnmount(() => {
  observer.disconnect();
  view.value?.removeEventListener("wheel", camera.zoomWithWheel);
  camera.destroy();
});
</script>
<template>
  <div class="viewport" ref="view">
    <div
      class="atlas"
      :class="{ playing: motion }"
      @pointerdown.capture="record"
      @click.capture="guard"
      ref="atlas"
    >
      <div class="island">
        <PaperTerrain />
        <img
          v-for="p in layers"
          :key="p.art + '-' + p.x + '-' + p.y"
          class="paper"
          :class="{ gate: p.art === 'welcome-gate' }"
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
</style>
