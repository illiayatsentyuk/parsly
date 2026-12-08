<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

const props = defineProps<{
  to: RouteLocationRaw;
}>();
</script>

<template>
  <NuxtLink :to="props.to" class="app-nav-link">
    <slot />
  </NuxtLink>
</template>

<style lang="scss" scoped>
.app-nav-link {
  align-self: flex-start;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 500;
  text-decoration: none;
  transition:
    background-color var(--duration-fast),
    color var(--duration-fast);

  &:hover:not([aria-current="page"]) {
    background: var(--color-surface-2);
    color: var(--color-text);
  }

  &[aria-current="page"] {
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-weight: 600;
  }
}
</style>
