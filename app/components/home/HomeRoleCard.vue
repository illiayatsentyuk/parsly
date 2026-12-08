<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

const props = defineProps<{
  to: RouteLocationRaw;
  title: string;
  description: string;
  action: string;
  /** SVG path data of the 24×24 stroke icon. */
  icon: string;
  tone: "primary" | "accent";
}>();
</script>

<template>
  <NuxtLink :to="props.to" :class="['home-role-card', `home-role-card--${props.tone}`]">
    <span class="home-role-card__icon" aria-hidden="true">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path :d="props.icon" />
      </svg>
    </span>
    <span class="home-role-card__title">{{ props.title }}</span>
    <span class="home-role-card__description">{{ props.description }}</span>
    <span class="home-role-card__action">{{ props.action }} →</span>
  </NuxtLink>
</template>

<style lang="scss" scoped>
.home-role-card {
  display: flex;
  flex: 1 1 420px;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  border-radius: 24px;
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
  color: var(--color-text);
  text-decoration: none;
  transition:
    border-color var(--duration-fast),
    box-shadow var(--duration-fast);

  &:hover {
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-md);
    color: var(--color-text);
  }

  @include media-down($md) {
    padding: 20px;
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: var(--radius-lg);
  }

  &__title {
    font-family: var(--font-display);
    font-size: var(--text-xl);
    font-weight: 600;
  }

  &__description {
    color: var(--color-text-muted);
  }

  &__action {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    height: var(--control-height);
    margin-top: var(--space-2);
    padding: 0 var(--space-5);
    border-radius: var(--radius-md);
    color: var(--color-on-primary);
    font-size: var(--text-sm);
    font-weight: 600;
    transition: background-color var(--duration-fast);
  }

  &--primary &__icon {
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &--primary &__action {
    background: var(--color-primary);
  }

  &--primary:hover &__action {
    background: var(--color-primary-hover);
  }

  &--accent &__icon {
    background: var(--color-accent-soft);
    color: var(--color-accent);
  }

  &--accent &__action {
    background: var(--color-text);
  }
}
</style>
