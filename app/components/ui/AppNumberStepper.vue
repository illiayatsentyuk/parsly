<script setup lang="ts">
const model = defineModel<number>({ required: true });

const props = withDefaults(
  defineProps<{
    label: string;
    min?: number;
    max?: number;
    /** Shows "∞" and locks the control, e.g. when attempts are unlimited. */
    unlimited?: boolean;
    disabled?: boolean;
    decrementLabel?: string;
    incrementLabel?: string;
  }>(),
  {
    min: 1,
    max: 20,
    unlimited: false,
    disabled: false,
    decrementLabel: "Зменшити",
    incrementLabel: "Збільшити",
  },
);

const isLocked = computed(() => props.disabled || props.unlimited);
const canDecrement = computed(() => !isLocked.value && model.value > props.min);
const canIncrement = computed(() => !isLocked.value && model.value < props.max);

function clamp(value: number): number {
  return Math.min(props.max, Math.max(props.min, value));
}

function handleInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const parsed = Number.parseInt(input.value, 10);
  if (Number.isNaN(parsed)) {
    input.value = String(model.value);
    return;
  }
  model.value = clamp(parsed);
  input.value = String(model.value);
}
</script>

<template>
  <div :class="['app-number-stepper', { 'app-number-stepper--locked': isLocked }]">
    <button
      type="button"
      class="app-number-stepper__button"
      :aria-label="props.decrementLabel"
      :disabled="!canDecrement"
      @click="model = clamp(model - 1)"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M5 12h14" />
      </svg>
    </button>
    <span v-if="props.unlimited" class="app-number-stepper__value" :aria-label="props.label"
      >∞</span
    >
    <input
      v-else
      class="app-number-stepper__value"
      type="text"
      inputmode="numeric"
      :aria-label="props.label"
      :value="model"
      :disabled="props.disabled"
      @change="handleInput"
    />
    <button
      type="button"
      class="app-number-stepper__button"
      :aria-label="props.incrementLabel"
      :disabled="!canIncrement"
      @click="model = clamp(model + 1)"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.app-number-stepper {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition:
    border-color var(--duration-fast),
    box-shadow var(--duration-fast);

  &:focus-within {
    border-color: var(--color-primary);
    box-shadow: var(--focus-ring);
  }

  &--locked {
    opacity: var(--opacity-disabled);
  }

  // The whole control is already faded; do not fade the buttons twice.
  &--locked &__button:disabled {
    opacity: 1;
  }

  &__button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border: 0;
    background: transparent;
    color: var(--color-text);
    cursor: pointer;

    &:hover:not(:disabled) {
      background: var(--color-surface-2);
    }

    // The group shows the focus ring via :focus-within.
    &:focus-visible {
      box-shadow: none;
      background: var(--color-surface-2);
    }

    &:disabled {
      opacity: var(--opacity-disabled);
    }
  }

  &__value {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 40px;
    border: 0;
    border-inline: 1px solid var(--color-border);
    background: transparent;
    color: var(--color-text);
    font-weight: 600;
    text-align: center;

    &:focus-visible {
      box-shadow: none;
    }
  }
}
</style>
