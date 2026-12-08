<script setup lang="ts">
// Gives teacher pages the single root element page transitions need.
// Keep the template free of comments: in dev they count as extra root nodes.
</script>

<template>
  <div class="teacher-page">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
.teacher-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  @include media-down($md) {
    gap: var(--space-5);
  }
}
</style>
