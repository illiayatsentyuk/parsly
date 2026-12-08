<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Rendered element, e.g. `section` with `aria-labelledby`. */
    as?: string;
  }>(),
  { as: "div" },
);
</script>

<template>
  <component :is="props.as" class="app-card">
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.app-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);

  @include media-down($md) {
    padding: var(--space-4);
  }
}
</style>
