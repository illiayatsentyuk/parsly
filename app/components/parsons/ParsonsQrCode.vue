<script setup lang="ts">
import type { QrCodeSvg } from "~/utils/parsly/qr-code";

const props = withDefaults(
  defineProps<{
    qr: QrCodeSvg;
    label?: string;
  }>(),
  { label: "QR-код задачі" },
);
</script>

<template>
  <svg
    class="parsons-qr-code"
    :viewBox="props.qr.viewBox"
    role="img"
    :aria-label="props.label"
    shape-rendering="crispEdges"
  >
    <rect class="parsons-qr-code__background" width="100%" height="100%" />
    <path class="parsons-qr-code__modules" :d="props.qr.path" />
  </svg>
</template>

<style lang="scss" scoped>
// Size it from the parent; the quiet zone is part of the drawing.
.parsons-qr-code {
  display: block;
  width: 100%;
  height: auto;

  &__background {
    fill: var(--color-qr-bg);
  }

  &__modules {
    fill: var(--color-text);
  }
}
</style>
