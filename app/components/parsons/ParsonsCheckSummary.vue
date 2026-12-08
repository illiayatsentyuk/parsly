<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Big value on the left, e.g. "5/8" or "✗" in hash-only mode. */
    score: string;
    studentName: string;
    /** `danger` when no attempts are left. */
    tone?: "warning" | "danger";
  }>(),
  { tone: "warning" },
);
</script>

<template>
  <div role="status" :class="['parsons-check-summary', `parsons-check-summary--${props.tone}`]">
    <span class="parsons-check-summary__score">{{ props.score }}</span>
    <span class="parsons-check-summary__text">
      <strong class="parsons-check-summary__name">{{ props.studentName }}</strong>
      <slot />
    </span>
  </div>
</template>

<style lang="scss" scoped>
.parsons-check-summary {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  border-radius: var(--radius-lg);

  &--warning {
    background: var(--color-accent-soft);
    color: var(--color-warning-text);
  }

  &--danger {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }

  &__score {
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: 700;
    line-height: 1;
  }

  &__text {
    font-size: 13px;
    line-height: 1.4;
  }

  &__name {
    display: block;
  }
}
</style>
