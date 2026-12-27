<template>
  <svg viewBox="0 0 400 430" style="position: absolute; inset: 0; width: 100%">
    <defs>
      <radialGradient id="tree" cx=".3" cy=".2" r=".8">
        <stop stop-color="#b6ce74" />
        <stop offset="1" stop-color="#376e53" />
      </radialGradient>
      <g id="pine">
        <ellipse cy="18" rx="19" ry="6" fill="#365436" opacity=".3" />
        <path d="M0 18V0" stroke="#805338" stroke-width="6" />
        <ellipse cy="-7" rx="15" ry="24" fill="url(#tree)" />
      </g>
    </defs>
    <circle cx="100" cy="63" r="41" fill="#fff4bd" />
    <path d="M0 99Q76 37 180 96Q340 24 400 96V150H0Z" fill="#99a883" />
    <g opacity=".8">
      <path
        d="M293 142L336 62L368 142"
        stroke="#925346"
        stroke-width="7"
        fill="none"
      />
      <g v-for="i in 12" :key="i" :transform="'rotate(' + i * 30 + ' 336 62)'">
        <path
          d="M336 62V14L360 20"
          stroke="#ad6653"
          stroke-width="2"
          fill="none"
        />
        <rect
          x="329"
          y="9"
          width="14"
          height="12"
          rx="4"
          :fill="i % 2 ? '#ac3646' : '#fff1ca'"
        />
      </g>
      <rect x="40" y="62" width="33" height="72" fill="#e6b98b" />
      <path d="M30 63L56 12L83 63" fill="#934652" />
      <circle cx="56" cy="82" r="13" fill="#fff6da" />
      <path d="M56 73V82L63 86" stroke="#674646" stroke-width="3" fill="none" />
    </g>
    <ellipse cx="197" cy="257" rx="233" ry="154" fill="#648472" />
    <ellipse cx="197" cy="242" rx="228" ry="152" fill="#afc580" />
    <path
      d="M191 409V124M200 298C-79 298 59 153 184 153S438 298 191 298"
      stroke="#ddbd8b"
      stroke-width="37"
      fill="none"
    />
    <path
      d="M191 409V124M200 298C-79 298 59 153 184 153S438 298 191 298"
      stroke="#f3dbb4"
      stroke-width="29"
      fill="none"
    />
    <use
      v-for="n in 24"
      :key="n"
      href="#pine"
      :x="196 + 202 * Math.cos(n * 0.26)"
      :y="240 + 141 * Math.sin(n * 0.26)"
      :opacity="n === 6 ? 0 : 1"
    />
    <g
      v-for="n in 30"
      :key="n"
      :transform="
        'translate(' +
        (25 + ((n * 67) % 350)) +
        ' ' +
        (136 + ((n * 43) % 203)) +
        ')'
      "
    >
      <circle r="5" fill="#84a25c" />
      <circle cy="-3" r="3" :fill="n % 2 ? '#ffe4ae' : '#f8928e'" />
    </g>
    <path d="M0 4Q197 79 400 4" fill="none" stroke="#875045" stroke-width="2" />
    <circle
      v-for="i in 16"
      :key="i"
      :cx="i * 24"
      :cy="9 + 37 * Math.sin(((i * 24) / 400) * Math.PI)"
      r="4"
      :fill="stage >= 2 ? '#fffa9f' : '#eee0c6'"
    />
  </svg>
</template>
<script setup lang="ts">
defineProps<{ stage: number }>();
</script>
