<script setup lang="ts">
export type AppStatusTone = "info" | "warning" | "danger" | "success";

const props = withDefaults(defineProps<{ tone?: AppStatusTone }>(), { tone: "info" });
</script>

<template>
  <span :class="['app-status-icon', `app-status-icon--${props.tone}`]" aria-hidden="true">
    <slot />
  </span>
</template>

<style lang="scss" scoped>
// Large icon in a circle above the heading of student status screens.
.app-status-icon {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;

  :deep(svg) {
    width: 32px;
    height: 32px;
  }

  &--info {
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &--warning {
    background: var(--color-accent-soft);
    color: var(--color-accent);
  }

  &--danger {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }

  &--success {
    background: var(--color-success);
    color: var(--color-on-dark);
  }
}
</style>
