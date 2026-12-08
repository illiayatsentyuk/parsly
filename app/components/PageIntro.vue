<script setup lang="ts">
const props = defineProps<{
  title: string;
  lead: string;
}>();
</script>

<template>
  <div class="page-intro">
    <h1 class="page-intro__title">{{ props.title }}</h1>
    <p class="page-intro__lead">{{ props.lead }}</p>
  </div>
</template>

<style lang="scss" scoped>
.page-intro {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-width: 760px;

  &__lead {
    color: var(--color-text-muted);
    font-size: var(--text-md);
  }

  @include media-down($md) {
    &__title {
      font-size: var(--text-xl);
    }

    &__lead {
      font-size: 15px;
    }
  }
}
</style>
