<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Centers the content horizontally and the text. */
    centered?: boolean;
  }>(),
  { centered: false },
);
</script>

<template>
  <div :class="['student-screen', { 'student-screen--centered': props.centered }]">
    <slot name="top" />
    <div class="student-screen__body">
      <slot />
    </div>
    <div v-if="$slots.actions" class="student-screen__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
// Full-height student screen: content in the middle, main actions at the bottom (thumb zone).
.student-screen {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: var(--space-5);
  min-height: 0;
  padding: var(--space-5);
  overflow-y: auto;

  &__body {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-4);
  }

  &__actions {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--space-2);
  }

  &--centered &__body {
    align-items: center;
    text-align: center;
  }

  :deep(h1) {
    font-size: var(--text-xl);
  }
}
</style>
