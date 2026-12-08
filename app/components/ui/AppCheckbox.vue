<script setup lang="ts">
const model = defineModel<boolean>({ default: false });

const props = withDefaults(
  defineProps<{
    label?: string;
    disabled?: boolean;
  }>(),
  { label: undefined, disabled: false },
);
</script>

<template>
  <label :class="['app-checkbox', { 'app-checkbox--disabled': props.disabled }]">
    <input
      v-model="model"
      type="checkbox"
      class="app-checkbox__input visually-hidden"
      :disabled="props.disabled"
    />
    <span class="app-checkbox__box" aria-hidden="true">
      <svg
        class="app-checkbox__check"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
    <span class="app-checkbox__label">
      <slot>{{ props.label }}</slot>
    </span>
  </label>
</template>

<style lang="scss" scoped>
.app-checkbox {
  display: inline-flex;
  align-items: flex-start;
  line-height: 1.4;
  gap: var(--space-3);
  font-size: var(--text-sm);
  cursor: pointer;

  &--disabled {
    opacity: var(--opacity-disabled);
    cursor: not-allowed;
  }

  &__box {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;

    // Centers the box on the first text line (14px × 1.4 ≈ 20px).
    margin-top: 1px;
    border: 1.5px solid var(--color-border-strong);
    border-radius: 4px;
    background: var(--color-surface);
    color: var(--color-on-primary);
    transition:
      border-color var(--duration-fast),
      background-color var(--duration-fast),
      box-shadow var(--duration-fast);
  }

  &__check {
    opacity: 0;
  }

  &:hover:not(.app-checkbox--disabled) &__box {
    border-color: var(--color-primary);
  }

  &__input:checked + &__box {
    border-color: var(--color-primary);
    background: var(--color-primary);
  }

  &__input:checked + &__box &__check {
    opacity: 1;
  }

  &__input:focus-visible + &__box {
    box-shadow: var(--focus-ring);
  }
}
</style>
