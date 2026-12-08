<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** `sm` for the student app, `md` for the site header, `lg` for the home page. */
    size?: "sm" | "md" | "lg";
  }>(),
  { size: "md" },
);
</script>

<template>
  <span :class="['app-logo', `app-logo--${props.size}`]">
    <svg class="app-logo__mark" viewBox="0 0 28 28" aria-hidden="true">
      <rect class="app-logo__bar app-logo__bar--primary" x="2" y="3" width="16" height="6" rx="2" />
      <rect class="app-logo__bar app-logo__bar--accent" x="8" y="11" width="18" height="6" rx="2" />
      <rect class="app-logo__bar app-logo__bar--text" x="2" y="19" width="12" height="6" rx="2" />
    </svg>
    <span class="app-logo__name">Parsly</span>
  </span>
</template>

<style lang="scss" scoped>
.app-logo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);

  &__name {
    font-family: var(--font-display);
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  &__bar {
    &--primary {
      fill: var(--color-primary);
    }

    &--accent {
      fill: var(--color-accent);
    }

    &--text {
      fill: var(--color-text);
    }
  }

  &--sm &__mark {
    width: 26px;
    height: 26px;
  }

  &--sm &__name,
  &--md &__name {
    font-size: var(--text-lg);
  }

  &--md &__mark {
    width: 28px;
    height: 28px;
  }

  &--lg &__mark {
    width: 32px;
    height: 32px;
  }

  &--lg &__name {
    font-size: var(--text-xl);
  }
}
</style>
