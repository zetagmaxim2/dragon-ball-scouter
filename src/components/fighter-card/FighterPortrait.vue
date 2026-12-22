<script setup lang="ts">
// The lit box with the fighter's picture standing in it. Every card has one, and so do the squad's
// slots, the fighter's page and the transformations. It goes inside an element with the class fc.
// Its styles are in fighter-card.css, like the card's, so they also work in the widget.
import type { CSSProperties } from 'vue'

defineProps<{
  /** The picture's address. Without one, the box is empty. */
  image?: string
  /** Where the picture goes in the box: see framing.ts. */
  framing?: CSSProperties
  /** 'lazy' waits until the box is about to be on screen. */
  loading?: 'eager' | 'lazy'
  /** 'high' for the main picture of a page. */
  fetchpriority?: 'high'
}>()
</script>

<template>
  <span class="fc-panel"></span>
  <span class="fc-stage">
    <!-- alt="": the fighter's name is always written next to it. -->
    <img
      v-if="image"
      class="fc-portrait"
      :style="framing"
      :src="image"
      alt=""
      :loading
      :fetchpriority
      decoding="async"
      width="400"
      height="500"
    />
  </span>
</template>
