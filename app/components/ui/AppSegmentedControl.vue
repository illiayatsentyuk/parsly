<script setup lang="ts" generic="TValue extends string | number">
export interface AppSegmentedOption<T> {
  value: T;
  label: string;
}

const model = defineModel<TValue>({ required: true });

const props = withDefaults(
  defineProps<{
    options: AppSegmentedOption<TValue>[];
    /** Accessible name of the group, e.g. "Indent width". */
    label: string;
    disabled?: boolean;
  }>(),
  { disabled: false },
);
</script>

<template>
  <div role="group" :aria-label="props.label" class="app-segmented-control">
    <button
      v-for="option in props.options"
      :key="option.value"
      type="button"
      class="app-segmented-control__option"
      :aria-pressed="model === option.value"
      :disabled="props.disabled"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style lang="scss" scoped>
.app-segmented-control {
  display: inline-flex;
  align-self: flex-start;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);

  &__option {
    height: 32px;
    padding: 0 var(--space-3);
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-muted);
    font: 500 var(--text-sm) var(--font-body);
    cursor: pointer;
    transition:
      background-color var(--duration-fast),
      color var(--duration-fast),
      box-shadow var(--duration-fast);

    &:hover:not(:disabled, [aria-pressed="true"]) {
      background: var(--color-surface-pressed);
      color: var(--color-text);
    }

    &[aria-pressed="true"] {
      background: var(--color-surface);
      color: var(--color-text);
      box-shadow: var(--shadow-sm);
    }

    &:focus-visible {
      background: var(--color-surface);
      color: var(--color-text);
    }

    &:disabled {
      opacity: var(--opacity-disabled);
    }
  }
}
</style>
