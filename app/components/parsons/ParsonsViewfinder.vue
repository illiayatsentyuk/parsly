<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** `scanning` shows the moving scan line, `found` turns the frame green with a check. */
    state?: "scanning" | "found";
    size?: number;
  }>(),
  { state: "scanning", size: 120 },
);
</script>

<template>
  <div
    :class="['parsons-viewfinder', `parsons-viewfinder--${props.state}`]"
    :style="{ width: `${props.size}px`, height: `${props.size}px` }"
    aria-hidden="true"
  >
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--top-left"></span>
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--top-right"></span>
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--bottom-left"></span>
    <span class="parsons-viewfinder__corner parsons-viewfinder__corner--bottom-right"></span>
    <span v-if="props.state === 'scanning'" class="parsons-viewfinder__line"></span>
    <span v-else class="parsons-viewfinder__found">
      <svg
        width="24"
        height="24"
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

  position: relative;

  &--found {
    --viewfinder-color: var(--color-scan-found);
  }

  &__corner {
    position: absolute;
    width: 28px;
    height: 28px;
    border: 0 solid var(--viewfinder-color);
    transition: border-color var(--duration-base);

    &--top-left {
      top: 0;
      left: 0;
      border-width: 4px 0 0 4px;
      border-top-left-radius: 14px;
    }

    &--top-right {
      top: 0;
      right: 0;
      border-width: 4px 4px 0 0;
      border-top-right-radius: 14px;
    }

    &--bottom-left {
      bottom: 0;
      left: 0;
      border-width: 0 0 4px 4px;
      border-bottom-left-radius: 14px;
    }

    &--bottom-right {
      right: 0;
      bottom: 0;
      border-width: 0 4px 4px 0;
      border-bottom-right-radius: 14px;
    }
  }

  &__line {
    position: absolute;
    top: 50%;
    right: 12px;
    left: 12px;
    height: 2px;
    background: var(--color-scan);
    box-shadow: 0 0 12px 2px var(--color-scan);
    animation: parsons-viewfinder-scan 2s ease-in-out infinite alternate;
  }

  &__found {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    svg {
      box-sizing: content-box;
      padding: 12px;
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
