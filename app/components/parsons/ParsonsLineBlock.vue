<script setup lang="ts">
export type ParsonsLineBlockState =
  | "default"
  | "selected"
  | "dragging"
  | "dropped"
  | "correct"
  | "wrong";

const props = withDefaults(
  defineProps<{
    code: string;
    /** Nesting level; each level shifts the code by one indent step. */
    indent?: number;
    state?: ParsonsLineBlockState;
    /**
     * `teacher`: compact block with a remove button.
     * `student`: 52px touch block without remove; tapping selects it.
     */
    variant?: "teacher" | "student";
    /** Original position of a line that was moved, e.g. "#6". */
    movedLabel?: string;
    removeLabel?: string;
  }>(),
  {
    indent: 0,
    state: "default",
    variant: "teacher",
    movedLabel: undefined,
    removeLabel: "Видалити рядок",
  },
);

const emit = defineEmits<{
  remove: [];
  select: [];
}>();

const isStudent = computed(() => props.variant === "student");
const indentStyle = computed(() => ({
  width: `calc(var(${isStudent.value ? "--indent-step-kid" : "--indent-step"}) * ${props.indent})`,
}));
</script>

<template>
  <component
    :is="isStudent ? 'button' : 'div'"
    :type="isStudent ? 'button' : undefined"
    :tabindex="isStudent ? undefined : 0"
    :aria-pressed="isStudent ? props.state === 'selected' : undefined"
    :class="[
      'parsons-line-block',
      `parsons-line-block--${props.variant}`,
      `parsons-line-block--${props.state}`,
    ]"
    @click="isStudent && emit('select')"
  >
    <svg
      class="parsons-line-block__handle"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle cx="8" cy="6" r="2" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="8" cy="12" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="8" cy="18" r="2" />
      <circle cx="16" cy="18" r="2" />
    </svg>
    <span class="parsons-line-block__indent" :style="indentStyle" aria-hidden="true"></span>
    <code class="parsons-line-block__code">{{ props.code }}</code>
    <span v-if="props.movedLabel" class="parsons-line-block__moved">{{ props.movedLabel }}</span>
    <svg
      v-if="isStudent && (props.state === 'correct' || props.state === 'wrong')"
      :class="['parsons-line-block__mark', `parsons-line-block__mark--${props.state}`]"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path v-if="props.state === 'correct'" d="M5 12.5l4.5 4.5L19 7.5" />
      <path v-else d="M7 7l10 10M17 7L7 17" />
    </svg>
    <AppIconButton
      v-if="!isStudent"
      class="parsons-line-block__remove"
      :label="props.removeLabel"
      @click.stop="emit('remove')"
    />
  </component>
</template>

<style lang="scss" scoped>
.parsons-line-block {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-height: 42px;
  padding: var(--space-1) var(--space-1) var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
  color: var(--color-text);
  text-align: left;
  cursor: grab;

  // Pointer events drive drag-and-drop; the browser must not scroll or select text instead.
  touch-action: none;
  user-select: none;
  transition:
    background-color var(--duration-base),
    border-color var(--duration-base),
    box-shadow var(--duration-fast),
    transform var(--duration-fast) var(--ease-out);

  &--default:hover {
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-md);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  &__handle {
    flex: none;
    fill: var(--color-border-strong);
  }

  // Negative margin cancels the flex gap so indent 0 adds no space.
  &__indent {
    flex: none;
    align-self: stretch;
    margin-right: calc(var(--space-2) * -1);
  }

  &__code {
    flex: 1 1 auto;
    min-width: 0;
    padding: 5px 0;
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    line-height: var(--leading-code);
    tab-size: 4;
    white-space: pre;
  }

  &__mark {
    flex: none;

    &--correct {
      color: var(--color-success);
    }

    &--wrong {
      color: var(--color-danger);
    }
  }

  &__moved {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    font-weight: 600;
    color: var(--color-accent);
  }

  &--student {
    min-height: var(--touch-kid);
    padding-right: var(--space-3);
    border-radius: var(--radius-lg);
    font: inherit;

    .parsons-line-block__handle {
      display: none;
    }

    .parsons-line-block__code {
      overflow: hidden;
      font-size: 15px;
      font-weight: 500;
      text-overflow: ellipsis;
    }

    &:active {
      border-color: var(--color-border-strong);
      background: var(--color-surface-2);
      transform: scale(0.99);
    }
  }

  &--selected {
    border: 2px solid var(--color-primary);
    background: var(--color-primary-soft);
    box-shadow: var(--shadow-md);
  }

  &--dragging {
    border-color: var(--color-primary);
    box-shadow: var(--shadow-lg);
    transform: rotate(-0.6deg);
    cursor: grabbing;
  }

  &--student.parsons-line-block--dragging {
    border-width: 2px;
    transform: scale(1.03) rotate(-0.8deg);
  }

  &--dropped {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  &--correct {
    border-color: var(--color-success);
    background: var(--color-success-soft);
    box-shadow: none;
  }

  &--wrong {
    border-color: var(--color-danger);
    background: var(--color-danger-soft);
    box-shadow: none;
  }

  &--correct &__remove {
    color: var(--color-success);
  }

  &--wrong &__remove {
    color: var(--color-danger);
  }
}
</style>
