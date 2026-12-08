<script setup lang="ts">
export type AppButtonVariant = "primary" | "secondary" | "ghost" | "text" | "dark" | "on-dark";
export type AppButtonSize = "md" | "kid";

const props = withDefaults(
  defineProps<{
    variant?: AppButtonVariant;
    /** `kid` is the 52px touch size used on student screens. */
    size?: AppButtonSize;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    loading?: boolean;
    /** Stretches the button to the full width of its container. */
    block?: boolean;
  }>(),
  {
    variant: "primary",
    size: "md",
    type: "button",
    disabled: false,
    loading: false,
    block: false,
  },
);
</script>

<template>
  <button
    :type="props.type"
    :disabled="props.disabled || props.loading"
    :aria-busy="props.loading || undefined"
    :class="[
      'app-button',
      `app-button--${props.variant}`,
      `app-button--size-${props.size}`,
      { 'app-button--block': props.block, 'app-button--loading': props.loading },
    ]"
  >
    <svg
      v-if="props.loading"
      class="app-button__spinner"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
    <slot v-else name="icon" />
    <slot />
  </button>
</template>

<style lang="scss" scoped>
.app-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  height: var(--control-height);
  padding: 0 var(--space-4);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  font: 500 var(--text-sm) / 1 var(--font-body);
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--duration-fast),
    border-color var(--duration-fast),
    color var(--duration-fast),
    box-shadow var(--duration-fast);

  &:disabled {
    opacity: var(--opacity-disabled);
    cursor: not-allowed;
  }

  &--primary {
    padding: 0 var(--space-5);
    background: var(--color-primary);
    color: var(--color-on-primary);
    font-weight: 600;

    &:hover:not(:disabled) {
      background: var(--color-primary-hover);
    }

    &:active:not(:disabled) {
      background: var(--color-primary-pressed);
    }
  }

  &--secondary {
    border-color: var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);

    &:hover:not(:disabled) {
      border-color: var(--color-border-strong);
      background: var(--color-surface-2);
    }

    &:active:not(:disabled) {
      border-color: var(--color-border-strong);
      background: var(--color-surface-pressed);
    }
  }

  &--ghost {
    color: var(--color-text-muted);

    &:hover:not(:disabled) {
      background: var(--color-surface-2);
      color: var(--color-text);
    }

    &:active:not(:disabled) {
      background: var(--color-surface-pressed);
      color: var(--color-text);
    }
  }

  &--text {
    padding: 0 var(--space-3);
    color: var(--color-primary);
    font-weight: 600;

    &:hover:not(:disabled) {
      background: var(--color-primary-soft);
      color: var(--color-primary-hover);
    }

    &:active:not(:disabled) {
      background: var(--color-surface-pressed);
      color: var(--color-primary-pressed);
    }
  }

  &--dark {
    padding: 0 var(--space-5);
    background: var(--color-text);
    color: var(--color-on-primary);
    font-weight: 600;
  }

  &--on-dark {
    border-color: var(--color-dark-border);
    color: var(--color-on-dark);

    &:hover:not(:disabled) {
      background: var(--color-dark-control);
    }

    &:focus-visible {
      border-color: var(--color-on-dark);
    }
  }

  &--size-kid {
    height: var(--touch-kid);
    border-radius: var(--radius-lg);
  }

  &--block {
    width: 100%;
  }

  // Loading keeps full opacity: the spinner already signals that the button is busy.
  &--loading:disabled {
    opacity: 1;
    cursor: progress;
  }

  &--primary.app-button--loading {
    background: var(--color-primary-hover);
  }

  &__spinner {
    flex: none;
    animation: app-button-spin 0.8s linear infinite;
  }
}

@keyframes app-button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
