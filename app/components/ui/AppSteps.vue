<script setup lang="ts">
const props = defineProps<{
  steps: string[];
  /** Zero-based index of the current step. Earlier steps show as done. */
  current: number;
  label: string;
}>();

function getStepState(index: number): "done" | "current" | "upcoming" {
  if (index < props.current) {
    return "done";
  }
  if (index === props.current) {
    return "current";
  }
  return "upcoming";
}
</script>

<template>
  <ol :aria-label="props.label" class="app-steps">
    <li
      v-for="(step, index) in props.steps"
      :key="step"
      :class="['app-steps__item', `app-steps__item--${getStepState(index)}`]"
      :aria-current="index === props.current ? 'step' : undefined"
    >
      <span class="app-steps__number" aria-hidden="true">{{ index + 1 }}</span>
      <span class="app-steps__label">{{ step }}</span>
      <span
        v-if="index < props.steps.length - 1"
        class="app-steps__separator"
        aria-hidden="true"
      ></span>
    </li>
  </ol>
</template>

<style lang="scss" scoped>
.app-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  list-style: none;

  &__item {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--text-sm);
    font-weight: 600;
  }

  &__number {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: 1px solid transparent;
    border-radius: var(--radius-pill);
    font-weight: 600;
  }

  &__item--done &__number {
    background: var(--color-primary);
    color: var(--color-on-primary);
  }

  &__item--current &__number {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &__item--upcoming {
    color: var(--color-text-muted);
    font-weight: 500;
  }

  &__separator {
    width: 40px;
    height: 1px;
    margin-left: var(--space-2);
    background: var(--color-border-strong);
  }

  &__item--upcoming &__number {
    border-color: var(--color-border);
    background: var(--color-surface);
    color: var(--color-text-muted);
  }

  // On phones only the current step keeps its label.
  @include media-down($md) {
    &__item:not(.app-steps__item--current) &__label {
      @include visually-hidden;
    }

    &__separator {
      width: 16px;
    }
  }
}
</style>
