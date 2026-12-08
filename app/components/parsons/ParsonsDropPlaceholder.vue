<script setup lang="ts">
const props = withDefaults(defineProps<{ label?: string }>(), { label: "Відпустіть тут" });
</script>

<template>
  <div class="parsons-drop-placeholder">{{ props.label }}</div>
</template>

<style lang="scss" scoped>
// Slot shown where a dragged line block will land.
.parsons-drop-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  border: 2px dashed var(--color-primary);
  border-radius: var(--radius-md);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: var(--text-xs);
  font-weight: 600;
}
</style>
