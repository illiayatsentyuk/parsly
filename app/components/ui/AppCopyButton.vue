<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Text written to the clipboard. */
    value: string;
    label?: string;
    copiedLabel?: string;
  }>(),
  { label: "Копіювати", copiedLabel: "Скопійовано" },
);

const emit = defineEmits<{
  copied: [];
  error: [];
}>();

const { isCopied, copy } = useClipboardCopy();

async function handleClick() {
  const isSuccess = await copy(props.value);
  if (!isSuccess) {
    emit("error");
    return;
  }
  emit("copied");
}
</script>

<template>
  <AppButton
    variant="secondary"
    :class="['app-copy-button', { 'app-copy-button--copied': isCopied }]"
    @click="handleClick"
  >
    <span aria-live="polite">{{ isCopied ? props.copiedLabel : props.label }}</span>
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
