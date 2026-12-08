<script setup lang="ts">
// Presentational: the caller copies (see useClipboardCopy) and passes `copied`.
const props = withDefaults(
  defineProps<{
    copied?: boolean;
    label?: string;
    copiedLabel?: string;
  }>(),
  { copied: false, label: "Копіювати", copiedLabel: "Скопійовано" },
);
</script>

<template>
  <AppButton
    variant="secondary"
    :class="['app-copy-button', { 'app-copy-button--copied': props.copied }]"
  >
    <template #icon>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path v-if="props.copied" d="M5 12.5l4.5 4.5L19 7.5" />
        <template v-else>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
        </template>
      </svg>
    </template>
    <span aria-live="polite">{{ props.copied ? props.copiedLabel : props.label }}</span>
  </AppButton>
</template>

<style lang="scss" scoped>
// Doubled class outranks the secondary variant's hover rule from AppButton.
.app-copy-button.app-copy-button--copied,
.app-copy-button.app-copy-button--copied:hover:not(:disabled) {
  border-color: var(--color-success);
  background: var(--color-success-soft);
  color: var(--color-success);
}
</style>
