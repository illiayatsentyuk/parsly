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
  }>(),
  {
    hideLabel: false,
    placeholder: undefined,
    error: undefined,
    rows: 8,
    readonly: false,
    disabled: false,
  },
);

const textareaId = useId();
const errorId = `${textareaId}-error`;
</script>

<template>
  <div class="app-textarea">
    <label
      :for="textareaId"
      :class="['app-textarea__label', { 'visually-hidden': props.hideLabel }]"
    >
      {{ props.label }}
    </label>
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
      :class="['app-textarea__field', { 'app-textarea__field--error': props.error }]"
    ></textarea>
    <span v-if="props.error" :id="errorId" class="app-textarea__error">{{ props.error }}</span>
  </div>
</template>

<style lang="scss" scoped>
.app-textarea {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__label {
    font-size: var(--text-sm);
    font-weight: 600;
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
