<script setup lang="ts">
const props = defineProps<{ n: number; mood?: string }>();
const id = "crop" + useId().replace(/[^a-zA-Z0-9]/g, "");
const fill = (key: string) => "url(#" + id + key + ")";
const colors = [
  ["#d7ff58", "#51b41c", "#218235"],
  ["#ffe16a", "#ff8c23", "#e84318"],
  ["#ffe6ac", "#ca7b39", "#894022"],
  ["#ffffff", "#fff9ed", "#f3caba"],
];
</script>
<template>
  <svg
    viewBox="0 0 100 100"
    aria-hidden="true"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <defs>
      <radialGradient
        v-for="(c, i) in colors"
        :key="i"
        :id="id + i"
        cx="34%"
        cy="22%"
        r="85%"
      >
        <stop stop-color="white" offset="0" :style="{ stopColor: c[0] }" />
        <stop offset=".68" :stop-color="c[1]" />
        <stop offset="1" :stop-color="c[2]" />
      </radialGradient>
      <path
        :id="id + 'leaf'"
        d="M0 0 Q-24 -18 -8 -34 Q8 -49 12 -29 Q16 -14 0 0Z"
        :fill="fill('0')"
        stroke="#478422"
        stroke-width="2"
      />
    </defs>
    <ellipse cx="50" cy="87" rx="32" ry="7" fill="#714123" opacity=".19" />
    <g v-if="n === 10" stroke="#864732" stroke-width="2.4" :fill="fill('3')">
      <path d="M31 52C-8 -8 29 -10 42 39L56 39C62 -10 101 -7 69 51" />
      <path
        d="M34 40Q19 12 25 14Q31 16 38 40M62 40Q73 8 77 15Q78 22 67 41"
        fill="#ff9c96"
        stroke="none"
      />
      <rect x="10" y="33" width="80" height="60" rx="30" />
      <path d="M22 39L13 29L25 21L37 34L44 20L55 29L46 42Z" fill="#ff6959" />
      <circle cx="34" cy="34" r="6" fill="#ffc943" />
      <path d="M23 72h6m42 0h6" stroke="#ffae9d" stroke-width="7" />
      <ellipse cx="24" cy="90" rx="11" ry="7" />
      <ellipse cx="76" cy="90" rx="11" ry="7" />
    </g>
    <g v-if="n <= 4">
      <path
        v-if="n === 4"
        d="M12 85Q7 70 26 69Q43 52 61 66Q89 61 89 84Q60 96 12 85"
        :fill="fill('2')"
        stroke="#864421"
        stroke-width="3"
      />
      <circle
        v-else
        cx="50"
        :cy="n === 1 ? 54 : 66"
        :r="n === 1 ? 29 : 22"
        :fill="fill('2')"
        stroke="#93542b"
        stroke-width="2"
      />
      <path
        v-if="n === 1"
        d="M30 49Q32 39 42 36"
        stroke="#fff1bf"
        stroke-width="6"
        fill="none"
      />
      <path
        v-if="n >= 3"
        d="M50 60Q55 42 50 31"
        stroke="#427518"
        stroke-width="8"
      />
    </g>
    <g v-if="n === 8" stroke="#9a4b22" stroke-width="3">
      <path d="M21 58C13 -4 87 -4 79 58" fill="none" stroke-width="10" />
      <path
        d="M21 58C13 -4 87 -4 79 58"
        fill="none"
        stroke="#ffd67c"
        stroke-width="5"
      />
      <path d="M10 45H90L80 85Q50 96 20 85Z" :fill="fill('2')" />
      <path
        d="M18 63H82M21 76H79M32 52L37 86M68 52L63 86"
        stroke="#ffce69"
        stroke-width="5"
      />
      <rect x="7" y="43" width="86" height="13" rx="6" fill="#ffbb52" />
      <path d="M49 82Q27 53 50 56Q73 53 49 82" fill="#ff7621" />
    </g>
    <g
      v-if="n >= 2 && n <= 8"
      :transform="
        n === 2
          ? 'translate(48 53) rotate(32)'
          : n === 3
            ? 'translate(50 37)'
            : n === 4
              ? 'translate(50 55) scale(1.15)'
              : n === 8
                ? 'translate(50 47) scale(.65)'
                : n === 5
                  ? 'translate(50 47)'
                  : 'translate(49 34) scale(.8)'
      "
    >
      <use v-if="n !== 3" :href="'#' + id + 'leaf'" />
      <template v-if="n >= 3">
        <use
          v-for="r in [-57, 57]"
          :key="r"
          :href="'#' + id + 'leaf'"
          :transform="'rotate(' + r + ')'"
        />
      </template>
    </g>
    <g
      v-if="n >= 5 && n <= 7"
      :transform="
        n === 5
          ? 'translate(12 23) scale(.76)'
          : n === 6
            ? 'rotate(23 50 54)'
            : 'translate(-8 0) scale(1.16 1)'
      "
    >
      <path
        d="M26 49C23 22 76 21 75 47Q74 76 51 94Q33 86 26 49Z"
        :fill="fill('1')"
        stroke="#c45015"
        stroke-width="2.5"
      />
      <path d="M29 52h9M61 68h7M41 81h6" stroke="#db5313" stroke-width="3" />
      <path d="M35 43l5 -4" stroke="#fff1ae" stroke-width="5" />
      <path
        v-if="n === 7"
        d="M27 61L18 52M72 61L82 51"
        stroke="#ed6416"
        stroke-width="7"
      />
    </g>
    <g
      v-if="n === 10 || n === 7"
      :transform="n === 7 ? 'translate(20 15) scale(.6)' : ''"
      stroke="#522f29"
      fill="#522f29"
    >
      <path
        v-if="mood === 'happy'"
        d="M29 64q5 -10 10 0M61 64q5 -10 10 0"
        stroke-width="4"
        fill="none"
      />
      <template v-else>
        <ellipse v-for="x in [34, 66]" :key="x" :cx="x" cy="61" rx="3" ry="5" />
      </template>
      <circle v-if="mood === 'wow'" cx="50" cy="70" r="4" />
      <path v-else d="M44 68q6 9 12 0" stroke-width="3" fill="none" />
    </g>
  </svg>
</template>
