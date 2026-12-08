<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

export interface AppModeSwitchItem {
  label: string;
  to: RouteLocationRaw;
}

const props = defineProps<{
  items: AppModeSwitchItem[];
  /** Accessible name of the navigation, e.g. "Mode". */
  label: string;
}>();
</script>

<template>
  <nav :aria-label="props.label" class="app-mode-switch">
    <NuxtLink
      v-for="item in props.items"
      :key="item.label"
      :to="item.to"
      class="app-mode-switch__item"
    >
      {{ item.label }}
    </NuxtLink>
  </nav>
</template>

<style lang="scss" scoped>
.app-mode-switch {
  align-self: flex-start;
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-pill);
  background: var(--color-surface-2);

  &__item {
    display: flex;
    align-items: center;
    height: 34px;
    padding: 0 var(--space-4);
    border-radius: var(--radius-pill);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    font-weight: 500;
    text-decoration: none;
    transition:
      background-color var(--duration-fast),
      color var(--duration-fast),
      box-shadow var(--duration-fast);

    &:hover:not([aria-current="page"]) {
      background: var(--color-surface-pressed);
      color: var(--color-text);
    }

    // NuxtLink sets aria-current="page" on the exact active route.
    &[aria-current="page"] {
      background: var(--color-surface);
      color: var(--color-text);
      box-shadow: var(--shadow-sm);
      font-weight: 600;
    }
  }
}
</style>
