<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** `scanning` shows the scan line, `found` turns the frame green with a check. */
    state?: "scanning" | "found";
    /** Any CSS length, e.g. `120px` or `min(72vw, 280px)`. */
    size?: string;
    /** Thicker corners and a bigger check for the full-screen camera. */
    large?: boolean;
  }>(),
  { state: "scanning", size: "120px", large: false },
);
</script>

<template>
  <div
    :class="[
      'parsons-viewfinder',
      `parsons-viewfinder--${props.state}`,
      { 'parsons-viewfinder--large': props.large },
    ]"
    :style="{ width: props.size, height: props.size }"
    aria-hidden="true"
  >
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--top-left"></span>
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--top-right"></span>
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--bottom-left"></span>
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--bottom-right"></span>
    <span v-if="props.state === 'scanning'" class="parsons-viewfinder__line"></span>
    <span v-else class="parsons-viewfinder__found">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  </div>
</template>

<style lang="scss" scoped>
// Frame drawn over the camera picture on a dark background.
.parsons-viewfinder {
  --viewfinder-color: var(--color-on-dark);
  --viewfinder-corner: 28px;
  --viewfinder-stroke: 4px;
  --viewfinder-radius: 14px;
  --viewfinder-inset: 12px;
  --viewfinder-check: 48px;

  position: relative;

  &--large {
    --viewfinder-corner: 52px;
    --viewfinder-stroke: 5px;
    --viewfinder-radius: 24px;
    --viewfinder-inset: 24px;
    --viewfinder-check: 72px;
  }

  &--found {
    --viewfinder-color: var(--color-scan-found);
  }

  &__corner {
    position: absolute;
    width: var(--viewfinder-corner);
    height: var(--viewfinder-corner);
    border: 0 solid var(--viewfinder-color);
    transition: border-color var(--duration-base);

    &--top-left {
      top: 0;
      left: 0;
      border-top-width: var(--viewfinder-stroke);
      border-left-width: var(--viewfinder-stroke);
      border-top-left-radius: var(--viewfinder-radius);
    }

    &--top-right {
      top: 0;
      right: 0;
      border-top-width: var(--viewfinder-stroke);
      border-right-width: var(--viewfinder-stroke);
      border-top-right-radius: var(--viewfinder-radius);
    }

    &--bottom-left {
      bottom: 0;
      left: 0;
      border-bottom-width: var(--viewfinder-stroke);
      border-left-width: var(--viewfinder-stroke);
      border-bottom-left-radius: var(--viewfinder-radius);
    }

    &--bottom-right {
      right: 0;
      bottom: 0;
      border-right-width: var(--viewfinder-stroke);
      border-bottom-width: var(--viewfinder-stroke);
      border-bottom-right-radius: var(--viewfinder-radius);
    }
  }

  &__line {
    position: absolute;
    top: 50%;
    right: var(--viewfinder-inset);
    left: var(--viewfinder-inset);
    height: 2px;
    background: var(--color-scan);
    box-shadow: 0 0 16px 2px var(--color-scan);
    animation: parsons-viewfinder-scan 2s ease-in-out infinite alternate;
  }

  &__found {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    svg {
      width: var(--viewfinder-check);
      height: var(--viewfinder-check);
      padding: calc(var(--viewfinder-check) / 4);
      border-radius: 50%;
      background: var(--color-scan-found);
      color: var(--color-on-dark);
    }
  }
}

@keyframes parsons-viewfinder-scan {
  from {
    top: 12%;
  }

  to {
    top: 88%;
  }
}
</style>
