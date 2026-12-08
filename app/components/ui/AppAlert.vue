<script setup lang="ts">
export type AppAlertTone = "info" | "warning" | "error";

const props = withDefaults(defineProps<{ tone?: AppAlertTone }>(), { tone: "info" });

// Errors interrupt screen readers; hints and warnings are announced politely.
const role = computed(() => (props.tone === "error" ? "alert" : "status"));
</script>

<template>
  <p :role="role" :class="['app-alert', `app-alert--${props.tone}`]">
    <slot />
  </p>
</template>

<style lang="scss" scoped>
.app-alert {
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);

  &--info {
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &--warning {
    background: var(--color-accent-soft);
    color: var(--color-warning-text);
  }

  &--error {
    background: var(--color-danger-soft);
    color: var(--color-danger);
  }
}
</style>
