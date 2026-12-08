<script setup lang="ts">
export type AppBadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

const props = withDefaults(defineProps<{ tone?: AppBadgeTone }>(), { tone: "neutral" });
</script>

<template>
  <span :class="['app-badge', `app-badge--${props.tone}`]">
    <slot />
  </span>
</template>

<style lang="scss" scoped>
.app-badge {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  padding: 2px var(--space-3);
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 600;
  white-space: nowrap;

  &--neutral {
    background: var(--color-surface-2);
    color: var(--color-text-muted);
  }

  &--info {
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &--success {
    background: var(--color-success-soft);
    color: var(--color-success);
  }

  &--warning {
    background: var(--color-accent-soft);
    color: var(--color-warning-text);
  }

  &--danger {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }
}
</style>
