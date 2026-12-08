<script setup lang="ts">
const model = defineModel<string>({ default: "" });

const props = withDefaults(
  defineProps<{
    label: string;
    hideLabel?: boolean;
    placeholder?: string;
    error?: string;
    rows?: number;
    readonly?: boolean;
    disabled?: boolean;
    /** Monospace font for code; `false` for plain prose. */
    mono?: boolean;
    /** Keeps long lines unwrapped, as code editors do. */
    noWrap?: boolean;
    /** Larger display-font label, used as a card heading. */
    prominentLabel?: boolean;
  }>(),
  {
    hideLabel: false,
    placeholder: undefined,
    error: undefined,
    rows: 8,
    readonly: false,
    disabled: false,
    mono: true,
    noWrap: false,
    prominentLabel: false,
  },
);

const textareaId = useId();
const errorId = `${textareaId}-error`;
</script>

<template>
  <div class="app-textarea">
    <div class="app-textarea__header">
      <label
        :for="textareaId"
        :class="[
          'app-textarea__label',
          {
            'visually-hidden': props.hideLabel,
            'app-textarea__label--prominent': props.prominentLabel,
          },
        ]"
      >
        {{ props.label }}
      </label>
      <slot name="label-aside" />
    </div>
    <textarea
      :id="textareaId"
      v-model="model"
      spellcheck="false"
      :rows="props.rows"
      :placeholder="props.placeholder"
      :readonly="props.readonly"
      :disabled="props.disabled"
      :aria-invalid="Boolean(props.error) || undefined"
      :aria-describedby="props.error ? errorId : undefined"
      :class="[
        'app-textarea__field',
        {
          'app-textarea__field--error': props.error,
          'app-textarea__field--prose': !props.mono,
          'app-textarea__field--no-wrap': props.noWrap,
        },
      ]"
    ></textarea>
    <p v-if="props.error" :id="errorId" role="alert" class="app-textarea__error">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 16.5v.5" />
      </svg>
      {{ props.error }}
    </p>
  </div>
</template>

<style lang="scss" scoped>
.app-textarea {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2);
  }

  &__label {
    font-size: var(--text-sm);
    font-weight: 600;

    &--prominent {
      font-family: var(--font-display);
      font-size: var(--text-lg);
    }
  }

  &__field {
    width: 100%;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    color: var(--color-text);
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    line-height: var(--leading-code);
    tab-size: 4;
    resize: vertical;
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

    &--prose {
      font-family: var(--font-body);
      font-size: var(--text-md);
      line-height: var(--leading-normal);
    }

    &--no-wrap {
      overflow-x: auto;
      white-space: pre;
    }

    &--error,
    &--error:hover:not(:disabled, :focus) {
      border-color: var(--color-danger);
      box-shadow: var(--error-ring);
    }
  }

  &__error {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--text-sm);
    color: var(--color-danger);
  }
}
</style>
