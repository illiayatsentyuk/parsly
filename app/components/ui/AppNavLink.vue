<script setup lang="ts">
const props = defineProps<{
  /** Route path; the link is active on it and on every route below it. */
  to: string;
}>();

const isRouteActive = useIsRouteActive();
const isActive = computed(() => isRouteActive(props.to));
</script>

<template>
  <NuxtLink
    :to="props.to"
    :class="['app-nav-link', { 'app-nav-link--active': isActive }]"
    :aria-current="isActive ? 'page' : undefined"
    active-class=""
    exact-active-class=""
  >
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

  &:hover:not(.app-nav-link--active) {
    background: var(--color-surface-2);
    color: var(--color-text);
  }

  // Active on the link's route and every nested route.
  &--active {
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-weight: 600;
  }
}
</style>
