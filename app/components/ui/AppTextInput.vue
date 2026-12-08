<script setup lang="ts">
const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    label: string;
    /** Keeps the label for screen readers only. */
    hideLabel?: boolean;
    placeholder?: string;
    error?: string;
    /** Marks the field invalid when the message is shown elsewhere (e.g. a shared note). */
    invalid?: boolean;
    type?: "text" | "url" | "search" | "email";
    /** `kid` is the 52px touch size used on student screens. */
    size?: "md" | "kid";
    /** Monospace text, used for links and codes. */
    mono?: boolean;
    readonly?: boolean;
    disabled?: boolean;
    autocomplete?: string;
  }>(),
  {
    hideLabel: false,
    placeholder: undefined,
    error: undefined,
    invalid: false,
    type: "text",
    size: "md",
    mono: false,
    readonly: false,
    disabled: false,
    autocomplete: undefined,
  },
);

const inputId = useId();
const errorId = `${inputId}-error`;
const isInvalid = computed(() => props.invalid || Boolean(props.error));
</script>

<template>
  <div class="app-text-input">
    <label
      :for="inputId"
      :class="['app-text-input__label', { 'visually-hidden': props.hideLabel }]"
    >
      {{ props.label }}
    </label>
    <input
      :id="inputId"
      v-model="model"
      :type="props.type"
      :placeholder="props.placeholder"
      :readonly="props.readonly"
      :disabled="props.disabled"
      :autocomplete="props.autocomplete"
      :aria-invalid="isInvalid || undefined"
      :aria-describedby="props.error ? errorId : undefined"
      :class="[
        'app-text-input__field',
        `app-text-input__field--size-${props.size}`,
        {
          'app-text-input__field--error': isInvalid,
          'app-text-input__field--mono': props.mono,
          'app-text-input__field--readonly': props.readonly,
        },
      ]"
    />
    <span v-if="props.error" :id="errorId" role="alert" class="app-text-input__error">{{
      props.error
    }}</span>
  </div>
</template>

<style lang="scss" scoped>
.app-text-input {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__label {
    font-size: var(--text-sm);
    font-weight: 600;
  }

  &__field {
    width: 100%;
    height: var(--control-height);
    padding: 0 var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    color: var(--color-text);
    font: 400 var(--text-md) var(--font-body);
    transition:
      border-color var(--duration-fast),
      box-shadow var(--duration-fast),
      background-color var(--duration-fast);

    &::placeholder {
      color: var(--color-text-muted);
    }

    &:hover:not(:disabled, :focus) {
      border-color: var(--color-border-strong);
    }

    &:focus,
    &:focus-visible {
      outline: none;
      border-color: var(--color-primary);
      background: var(--color-surface);
      box-shadow: var(--focus-ring);
    }

    &:disabled {
      opacity: var(--opacity-disabled);
    }

    &--size-kid {
      height: var(--touch-kid);
      border-radius: var(--radius-lg);
    }

    &--mono {
      font-family: var(--font-mono);
      font-size: var(--text-sm);
    }

    &--readonly {
      color: var(--color-text-muted);
    }

    &--error,
    &--error:hover:not(:disabled, :focus) {
      border-color: var(--color-danger);
      box-shadow: var(--error-ring);
    }
  }

  &__error {
    font-size: var(--text-xs);
    color: var(--color-danger);
  }
}
</style>
