<script setup lang="ts">
export interface AppModeSwitchItem {
  label: string;
  /** Route path; the item is active on it and on every route below it. */
  to: string;
  /** SVG path data of a 24×24 stroke icon shown before the label. */
  icon?: string;
}

const props = defineProps<{
  items: AppModeSwitchItem[];
  /** Accessible name of the navigation, e.g. "Mode". */
  label: string;
}>();

const isRouteActive = useIsRouteActive();
</script>

<template>
  <nav :aria-label="props.label" class="app-mode-switch">
    <NuxtLink
      v-for="item in props.items"
      :key="item.label"
      :to="item.to"
      :class="[
        'app-mode-switch__item',
        { 'app-mode-switch__item--active': isRouteActive(item.to) },
      ]"
      :aria-current="isRouteActive(item.to) ? 'page' : undefined"
      active-class=""
      exact-active-class=""
    >
      <svg
        v-if="item.icon"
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
        <path :d="item.icon" />
      </svg>
      {{ item.label }}
    </NuxtLink>
  </nav>
</template>

<style lang="scss" scoped>
.app-mode-switch {
  display: inline-flex;
  align-self: flex-start;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface-2);

  &__item {
    display: flex;
    align-items: center;
    gap: 6px;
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

    &:hover:not(.app-mode-switch__item--active) {
      background: var(--color-surface-pressed);
      color: var(--color-text);
    }

    // Active on the mode's route and every nested route (e.g. /teacher/qr).
    &--active {
      background: var(--color-surface);
      color: var(--color-text);
      box-shadow: var(--shadow-sm);
      font-weight: 600;
    }
  }
}
</style>
