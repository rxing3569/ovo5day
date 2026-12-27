<script setup lang="ts">
import { code, nameOf, type Item } from "~/utils/star";
defineProps<{ piece?: Item; face?: number }>();
const base = useRuntimeConfig().app.baseURL;
</script>
<template>
  <span class="sticker"
    ><img
      draggable="false"
      :src="base + 'paper/' + (piece ? code(piece) : 'face' + face) + '.svg'"
      :alt="piece ? nameOf(piece) : ''"
  /></span>
</template>
<style scoped>
.sticker {
  display: block;
  aspect-ratio: 1;
  width: 46px;
  margin: auto;
  pointer-events: none;
  filter: drop-shadow(0 2px 1px #51484030);
}
img {
  width: 100%;
  height: 100%;
}
</style>
