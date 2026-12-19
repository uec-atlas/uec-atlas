<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  name: string;
}>();

const spriteUrl = computed(() => `/_astro/icons-sprite.svg#${props.name}`);
</script>

<template>
  <span>
    <svg aria-hidden="true">
      <use :href="spriteUrl" />
    </svg>
  </span>
</template>

<style scoped>
@layer {
  span {
    width: 1em;
    height: 1em;
  }
}
span {
  display: inline-flex;
  align-self: center;
}
svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}
</style>
