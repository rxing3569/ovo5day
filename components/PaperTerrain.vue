<template>
  <svg viewBox="0 -1200 1000 2200" class="terrain" aria-hidden="true">
    <defs>
      <pattern
        id="meadow"
        width="112"
        height="94"
        patternUnits="userSpaceOnUse"
      >
        <rect width="112" height="94" fill="#d9eab8" />
        <path d="M6 30q11-9 25-1q-12 4-25 1M72 71q8-5 16 0Z" fill="#c3dfa3" />
        <path
          d="M19 29l-5-6 6 3 4-8-1 11M84 36l-3-6 5 3 4-6-3 9"
          fill="#96c189"
        />
        <circle cx="55" cy="62" r="3.8" fill="#fffdf2" />
        <circle cx="55" cy="62" r="1.8" fill="#f7b54d" />
        <circle cx="62" cy="57" r="2" fill="#fffdf2" />
      </pattern>
      <pattern id="paving" width="34" height="22" patternUnits="userSpaceOnUse">
        <rect width="34" height="22" fill="#f3d6a8" />
        <path
          d="M0 0H34M0 11H34M17 0V11M0 11V22"
          fill="none"
          stroke="#ffe8c9"
          stroke-width="1.6"
        />
      </pattern>
      <path
        id="walks"
        d="M495 946Q540 864 500 815C450 750 315 780 315 650S460 483 487 490C620 528 730 736 500 815M486 491Q622 360 552 245C512 134 344 100 384 8Q432 -96 245 -103C51 -114 54 -331 168 -311S314 -182 512 -239S686 -75 766 -105C957 -174 892 -490 720 -467S571 -340 354 -397S21 -485 107 -660Q200 -787 297 -642T528 -538C663 -687 866 -522 870 -815Q881 -1039 676 -990T435 -1040C235 -1173 28 -976 180 -817Q271 -713 357 -856T560 -798Q709 -692 802 -747M130 -556Q203 -419 357 -856M535 -558Q389 -786 547 -802M179 -817L145 -993M395 52C236 20 49 198 167 285Q340 392 487 490M552 245Q787 78 850 220C961 493 767 454 721 600Q679 685 631 667M486 490Q305 425 315 650"
      />
      <g id="bed">
        <ellipse
          rx="48"
          ry="22"
          fill="#99c47d"
          stroke="#fff5dc"
          stroke-width="5"
        />
        <circle
          v-for="n in 9"
          :key="n"
          :cx="34 * Math.cos(n * 0.7)"
          :cy="12 * Math.sin(n * 0.7)"
          r="5"
          :fill="['#fff3bc', '#ef9486', '#fff'][n % 3]"
        />
      </g>
      <g id="pond">
        <path
          d="M-95 10C-141 -120 81 -92 98 -23S28 86 -49 63Q-101 49 -95 10"
          fill="#91d5d9"
          stroke="#f8e9b8"
          stroke-width="13"
        />
        <path
          d="M-42 0q10 6 22 0t22 0M8 29q17 6 40 0M20 -38q12 6 30 0"
          fill="none"
          stroke="#efffff"
          stroke-width="4"
          stroke-linecap="round"
        />
        <circle cx="-54" cy="32" r="12" fill="#69af93" />
        <circle cx="-59" cy="29" r="5" fill="#ffdbdd" />
      </g>
    </defs>
    <rect y="-1200" width="1000" height="2200" fill="#a3deeb" />
    <path
      d="M34 -872C-26 -1198 410 -1143 672 -1138S1036 -852 930 -616Q892 -535 952 -335C1045 5 738 -78 910 140Q1043 308 887 577C798 704 835 888 488 915S146 774 76 546Q-48 240 139 95C320 -77 -91 -145 79 -371Q-13 -630 34 -872"
      fill="url(#meadow)"
      stroke="#f8e4b1"
      stroke-width="18"
    />
    <use
      v-for="([x, y], n) in [
        [475, 666],
        [305, 250],
        [750, 364],
        [501, -85],
        [719, -310],
        [165, -681],
        [610, -920],
      ]"
      :key="'p' + n"
      href="#pond"
      :x="x"
      :y="y"
    />
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <use href="#walks" stroke="#adc78a" stroke-width="53" y="4" />
      <use href="#walks" stroke="#fff7d9" stroke-width="52" />
      <use href="#walks" stroke="url(#paving)" stroke-width="40" />
      <ellipse
        cx="500"
        cy="821"
        rx="109"
        ry="72"
        fill="url(#paving)"
        stroke="#fff7d9"
        stroke-width="6"
      />
      <ellipse
        cx="500"
        cy="821"
        rx="98"
        ry="62"
        stroke="#dfad79"
        stroke-dasharray="6 7"
        stroke-width="3"
      />
      <circle
        cx="489"
        cy="486"
        r="87"
        fill="url(#paving)"
        stroke="#fff7d9"
        stroke-width="6"
      />
      <path d="M512 907L470 993" stroke="#be8459" stroke-width="48" />
      <path
        d="M512 907L470 993"
        stroke="#f3c692"
        stroke-dasharray="9 3"
        stroke-width="42"
      />
    </g>
    <use
      v-for="([x, y], n) in [
        [392, 849],
        [610, 849],
        [455, 750],
        [561, 742],
        [373, 511],
        [647, 535],
        [217, 190],
        [480, -160],
        [262, -346],
        [624, -690],
        [354, -955],
        [768, -870],
      ]"
      :key="n"
      href="#bed"
      :x="x"
      :y="y"
    />
  </svg>
</template>
<style scoped>
.terrain {
  position: absolute;
  top: -120%;
  width: 100%;
  pointer-events: none;
}
</style>
