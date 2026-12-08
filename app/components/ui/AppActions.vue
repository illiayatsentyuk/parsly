<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Adds a top border that separates the actions from the content above. */
    divided?: boolean;
  }>(),
  { divided: false },
);
</script>

<template>
  <div :class="['app-actions', { 'app-actions--divided': props.divided }]">
    <slot />
    <div v-if="$slots.end" class="app-actions__end">
      <slot name="end" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
// Row of buttons. On phones every button stretches so the row reads as a toolbar.
.app-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);

  &--divided {
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
  }

  &__end {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-left: auto;
  }

  @include media-down($md) {
    &__end {
      flex: 1 1 100%;
      margin-left: 0;
    }

    :slotted(*) {
      flex: 1 1 auto;
    }
  }
}
</style>
