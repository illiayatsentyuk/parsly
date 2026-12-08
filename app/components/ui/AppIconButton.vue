<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Accessible name; icon-only buttons have no visible text. */
    label: string;
    disabled?: boolean;
  }>(),
  { disabled: false },
);
</script>

<template>
  <button
    type="button"
    class="app-icon-button"
    :aria-label="props.label"
    :title="props.label"
    :disabled="props.disabled"
  >
    <slot>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </slot>
  </button>
</template>

<style lang="scss" scoped>
.app-icon-button {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  transition:
    background-color var(--duration-fast),
    color var(--duration-fast);

  &:hover:not(:disabled) {
    background: var(--color-surface-2);
    color: var(--color-text);
  }

  &:active:not(:disabled) {
    background: var(--color-surface-pressed);
    color: var(--color-text);
  }

  &:focus-visible {
    color: var(--color-text);
  }

  &:disabled {
    opacity: var(--opacity-disabled);
  }
}
</style>
