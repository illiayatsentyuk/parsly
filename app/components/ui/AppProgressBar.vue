<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    value: number;
    max: number;
    label: string;
    /** Human-readable value shown on the right, e.g. "484 of 2 331 bytes". */
    valueText?: string;
    /** `accent` warns that the value is close to the limit. */
    tone?: "primary" | "accent";
  }>(),
  { valueText: undefined, tone: "primary" },
);
</script>

<template>
  <div class="app-progress-bar">
    <div class="app-progress-bar__header">
      <span>{{ props.label }}</span>
      <span v-if="props.valueText">{{ props.valueText }}</span>
    </div>
    <progress
      :class="['app-progress-bar__track', `app-progress-bar__track--${props.tone}`]"
      :value="Math.min(props.value, props.max)"
      :max="props.max"
      :aria-label="props.label"
      :aria-valuetext="props.valueText"
    ></progress>
  </div>
</template>

<style lang="scss" scoped>
.app-progress-bar {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__header {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  &__track {
    --progress-color: var(--color-primary);

    width: 100%;
    height: 8px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--color-surface-2);
    appearance: none;

    &--accent {
      --progress-color: var(--color-accent);
    }

    &::-webkit-progress-bar {
      background: var(--color-surface-2);
    }

    &::-webkit-progress-value {
      border-radius: var(--radius-pill);
      background: var(--progress-color);
      transition: width var(--duration-base) var(--ease-out);
    }

    &::-moz-progress-bar {
      border-radius: var(--radius-pill);
      background: var(--progress-color);
    }
  }
}
</style>
