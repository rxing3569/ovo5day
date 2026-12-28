<script setup lang="ts">
import { cfg, chains, item, code, nameOf } from "~/utils/star";
const props = defineProps<{ known: string[]; claimed: string[] }>();
defineEmits<{
  collect: [source: EventTarget | null, key?: string];
  achievements: [];
  story: [];
}>();
const gem = useRuntimeConfig().app.baseURL + "paper/ui-gem.svg";
const tab = ref(0);
const tabs = ["素材", "獎勵"];
function group(title: string, c: number, n: number, p = false, rare = false) {
  return {
    title,
    pieces: Array.from({ length: n }, (_, j) => item(c, j + 1, p, 0, rare)),
  };
}
const sections = [
  chains.slice(0, 12).map((c, i) => ({
    title: c.name,
    groups: [
      group("生成器", i, 9, true),
      group("一般素材", i, 15),
      group("稀有素材", i, 5, false, true),
    ],
  })),
  ["金錢寶箱", "雞腿寶箱"].map((title, i) => ({
    title,
    groups: [
      group("生成器", 40 + i, i ? 1 : 5, true),
      group(i ? "雞腿" : "金幣", 42 + i, 5),
    ],
  })),
];
const known = computed(() => new Set(props.known));
const fresh = computed(
  () =>
    new Set(props.known.filter((id) => !props.claimed.includes("book:" + id))),
);
</script>
<template>
  <div class="album">
    <div class="heading">
      <strong>樂園圖鑑</strong>
      <button @click="$emit('story')">回憶</button>
      <button @click="$emit('achievements')">成就</button>
      <button
        class="take"
        :disabled="!fresh.size"
        @click="$emit('collect', $event.currentTarget)"
      >
        一鍵領取 <img :src="gem" alt="寶石" />
        {{ fresh.size * cfg.achievements.book }}
      </button>
    </div>
    <div class="sheets" :key="tab">
      <article v-for="s in sections[tab]" :key="s.title">
        <h3>
          {{ s.title }}
          <span
            >{{
              s.groups
                .flatMap((g) => g.pieces)
                .filter((a) => known.has(code(a))).length
            }}
            / {{ s.groups.reduce((n, g) => n + g.pieces.length, 0) }}</span
          >
        </h3>
        <div v-for="group in s.groups" :key="group.title">
          <h4>{{ group.title }}</h4>
          <div class="tiles">
            <button
              v-for="a in group.pieces"
              :key="code(a)"
              :disabled="!fresh.has(code(a))"
              :class="{ unknown: !known.has(code(a)) }"
              :aria-label="
                !known.has(code(a))
                  ? '尚未收集'
                  : nameOf(a) +
                    (fresh.has(code(a)) ? '，領取一顆寶石' : '，已領取')
              "
              @click="$emit('collect', $event.currentTarget, 'book:' + code(a))"
            >
              <ParkIcon :piece="a" /><img
                v-if="fresh.has(code(a))"
                class="prize"
                :src="gem"
                alt=""
              />
            </button>
          </div>
        </div>
      </article>
    </div>
    <div class="tabs">
      <button
        v-for="(t, i) in tabs"
        :key="t"
        :aria-pressed="tab === i"
        @click="tab = i"
      >
        <ParkIcon :piece="sections[i][0].groups[0].pieces[3]" />{{ t
        }}<i
          v-if="
            sections[i].some((s) =>
              s.groups.some((g) => g.pieces.some((a) => fresh.has(code(a)))),
            )
          "
        />
      </button>
    </div>
  </div>
</template>
<style scoped>
.album button {
  font: inherit;
  color: inherit;
  cursor: pointer;
  border: 0;
  border-radius: 12px;
  box-shadow: 0 3px 0 #97622b33;
}
.heading button {
  background: #fce6bb;
  padding: 9px;
}
.heading small {
  display: flex;
  align-items: center;
  white-space: nowrap;
  font-size: 13px;
}
.album .tabs button {
  font-size: 13px;
}
.album .heading button {
  font-size: 14px;
}
.tiles button:disabled {
  cursor: default;
}
.album {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  color: #825839;
  padding: 0 9px;
}
.heading,
.tabs,
h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.heading {
  padding: 4px 0;
  font-size: 18px;
}
.heading img {
  width: 21px;
  vertical-align: middle;
}
.heading button {
  font-size: 14px;
}
.sheets {
  flex: 1;
  overflow: auto;
  overscroll-behavior: contain;
  background: #f8debf;
  border-radius: 20px;
  padding: 9px;
  box-shadow: inset 0 3px 5px #9a633834;
}
article {
  padding: 10px;
  border-radius: 14px;
  background: #fff7e9;
  margin-bottom: 10px;
  box-shadow: 0 3px #e0b793;
}
h3 {
  margin: 0 0 10px;
  padding-left: 9px;
  background: #fbe5ca;
  font-size: 16px;
  border-radius: 7px;
}
h3 span {
  padding: 5px 13px;
  background: #ffd166;
  border-radius: 8px;
  font-size: 14px;
}
.tiles {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 7px;
}
.tiles button,
.tabs button {
  position: relative;
  min-width: 0;
  padding: 3px;
}
.tiles button {
  aspect-ratio: 1;
  background: #f6ddbd;
  border-radius: 11px;
  box-shadow: inset 0 2px 3px #97622b20;
  opacity: 1;
}
.tiles .sticker {
  width: 100%;
}
.unknown .sticker {
  filter: brightness(0);
  opacity: 0.12;
}
.prize {
  position: absolute;
  right: -5px;
  bottom: -4px;
  width: 46%;
  filter: drop-shadow(0 2px 2px #82414660);
}
.tabs {
  align-self: center;
  width: calc(100% - 142px);
  gap: 4px;
  margin: 10px 0 -72px;
  z-index: 5;
}
.tabs button {
  flex: 1;
  font-size: 13px;
  white-space: nowrap;
  background: #d3e9ed;
  padding: 5px 0;
}
.tabs .sticker {
  width: 32px;
}
.tabs [aria-pressed="true"] {
  background: #ffda79;
  transform: translateY(-4px);
}
.tabs i {
  position: absolute;
  right: 0;
  top: 0;
  background: coral;
  border: 2px solid white;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
h4 {
  font-size: 14px;
  margin: 12px 0 6px;
  color: #956841;
}
.album .heading button {
  min-height: 42px;
  padding: 4px 7px;
}
.album .take {
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  background: #437f64;
  color: white;
  font-weight: bold;
}
.album .take:disabled {
  background: #dfdbcc;
  color: #796c5f;
}
@media (max-width: 355px) {
  .heading {
    font-size: 16px;
  }
  .album .heading button {
    padding-inline: 4px;
  }
}
</style>
