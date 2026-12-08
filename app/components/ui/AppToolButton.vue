<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string;
    disabled?: boolean;
  }>(),
  { disabled: false },
);
</script>

<template>
  <button type="button" class="app-tool-button" :disabled="props.disabled">
    <slot name="icon" />
    <span>{{ props.label }}</span>
  </button>
</template>

<style lang="scss" scoped>
// Icon button with a caption, used in the student toolbar (up, down, indent − / +).
.app-tool-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  width: 84px;
  height: var(--touch-kid);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font: 500 11px var(--font-body);
  cursor: pointer;
  transition:
    background-color var(--duration-fast),
    border-color var(--duration-fast),
    box-shadow var(--duration-fast);

  :deep(svg) {
    width: 20px;
    height: 20px;
  }

  &:hover:not(:disabled) {
    border-color: var(--color-border-strong);
    background: var(--color-surface-2);
  }

  &:active:not(:disabled) {
    border-color: var(--color-border-strong);
    background: var(--color-surface-pressed);
  }

  &:disabled {
    opacity: var(--opacity-disabled);
  }
}
</style>
