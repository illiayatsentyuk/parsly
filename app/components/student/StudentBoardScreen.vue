<script setup lang="ts">
import type { ParsonsLineBlockState } from "~/components/parsons/ParsonsLineBlock.vue";
import { ICON_PATHS } from "~/utils/parsly/icons";
import type { DecodedTask, LineMark } from "~/utils/parsly/task-codec";

const props = defineProps<{
  task: DecodedTask;
  studentName: string;
  order: number[];
  selectedBlock: number | null;
  /** Present after a failed check. */
  marks: LineMark[] | null;
  /** `null` = unlimited. */
  attemptsLeft: number | null;
}>();

const emit = defineEmits<{
  back: [];
  select: [blockIndex: number];
  place: [from: number, to: number];
  move: [step: -1 | 1];
  check: [];
  retry: [];
  save: [];
  scanOther: [];
}>();

const isResult = computed(() => props.marks !== null);
const showsLineMarks = computed(() => props.marks !== null && props.marks[0] !== null);
const correctCount = computed(() => props.marks?.filter((mark) => mark === true).length ?? 0);
const hasNoAttemptsLeft = computed(() => props.attemptsLeft === 0);

const { drag, droppedId, bindDragHandlers, getRowStyle, consumeDragClick } =
  useSortableDrag<number>({
    getOrder: () => props.order,
    isEnabled: () => !isResult.value,
    onDrop: ({ from, to }) => emit("place", from, to),
  });

function getState(blockIndex: number, position: number): ParsonsLineBlockState {
  if (showsLineMarks.value) {
    return props.marks?.[position] ? "correct" : "wrong";
  }
  if (drag.value?.id === blockIndex) {
    return "dragging";
  }
  if (droppedId.value === blockIndex) {
    return "dropped";
  }
  return props.selectedBlock === blockIndex ? "selected" : "default";
}

function getAriaLabel(blockIndex: number, position: number): string {
  const text = props.task.blocks[blockIndex]?.trim() ?? "";
  const mark = props.marks?.[position];
  const result = showsLineMarks.value ? (mark ? " — правильно" : " — неправильно") : "";
  return `Рядок ${position + 1}: ${text}${result}`;
}

function handleSelect(blockIndex: number) {
  if (consumeDragClick()) {
    return;
  }
  emit("select", blockIndex);
}

const hint = computed(() => {
  if (drag.value) {
    return "Тягни вгору-вниз і відпусти на потрібному місці.";
  }
  if (props.selectedBlock !== null) {
    return "Рядок вибрано. Торкнись його ще раз, щоб зняти вибір.";
  }
  return "Перетягни рядок на місце або торкнись його й користуйся стрілками.";
});

const tools = computed(() => {
  const position = props.selectedBlock === null ? -1 : props.order.indexOf(props.selectedBlock);
  return [
    {
      label: "Вгору",
      ariaLabel: "Перемістити вгору",
      icon: "M12 19V5M6 11l6-6 6 6",
      isDisabled: position <= 0,
      run: () => emit("move", -1),
    },
    {
      label: "Вниз",
      ariaLabel: "Перемістити вниз",
      icon: "M12 5v14M6 13l6 6 6-6",
      isDisabled: position < 0 || position >= props.order.length - 1,
      run: () => emit("move", 1),
    },
  ];
});

const attemptsLabel = computed(() =>
  props.attemptsLeft === null
    ? "Спроби: ∞"
    : `Спроби: ${props.attemptsLeft} з ${props.task.attempts}`,
);

const summary = computed(() => {
  let text = showsLineMarks.value
    ? "рядків на своєму місці. Червоні стоять не там, де треба."
    : "Ще не все на місці. Учитель вирішив не підказувати, які саме рядки неправильні.";
  if (hasNoAttemptsLeft.value) {
    text += " Спроби закінчились — збережи результат і покажи QR-код учителю.";
  } else if (props.attemptsLeft !== null) {
    text += ` Залишилось спроб: ${props.attemptsLeft}.`;
  }
  return text;
});
</script>

<template>
  <div class="student-board">
    <div class="student-board__bar">
      <button type="button" class="student-board__back" aria-label="Назад" @click="emit('back')">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path :d="ICON_PATHS.arrowLeft" />
        </svg>
      </button>
      <span class="student-board__heading">
        <span class="student-board__title">{{ props.task.title }}</span>
        <span class="student-board__name">{{ props.studentName }}</span>
      </span>
      <AppBadge :tone="hasNoAttemptsLeft ? 'danger' : 'info'" class="student-board__attempts">
        {{ attemptsLabel }}
      </AppBadge>
    </div>

    <ParsonsCheckSummary
      v-if="isResult"
      class="student-board__summary"
      :score="showsLineMarks ? `${correctCount}/${props.order.length}` : '✗'"
      :student-name="props.studentName"
      :tone="hasNoAttemptsLeft ? 'danger' : 'warning'"
    >
      {{ summary }}
    </ParsonsCheckSummary>
    <p v-else class="student-board__hint">{{ hint }}</p>

    <ol aria-label="Рядки коду" class="student-board__list">
      <li
        v-for="(blockIndex, position) in props.order"
        :key="blockIndex"
        class="student-board__row"
        :style="getRowStyle(position)"
      >
        <ParsonsLineBlock
          variant="student"
          :code="props.task.blocks[blockIndex] ?? ''"
          :state="getState(blockIndex, position)"
          :aria-label="getAriaLabel(blockIndex, position)"
          v-bind="bindDragHandlers(blockIndex)"
          @select="handleSelect(blockIndex)"
        />
      </li>
    </ol>

    <div class="student-board__footer">
      <div
        v-if="!isResult && props.selectedBlock !== null"
        role="toolbar"
        aria-label="Перемістити вибраний рядок"
        class="student-board__tools"
        :style="{ gridTemplateColumns: `repeat(${tools.length}, minmax(0, 1fr))` }"
      >
        <AppToolButton
          v-for="tool in tools"
          :key="tool.label"
          :label="tool.label"
          :aria-label="tool.ariaLabel"
          :disabled="tool.isDisabled"
          class="student-board__tool"
          @click="tool.run"
        >
          <template #icon>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path :d="tool.icon" />
            </svg>
          </template>
        </AppToolButton>
      </div>
      <AppButton v-if="!isResult" size="kid" block @click="emit('check')">Перевірити</AppButton>
      <AppButton v-else-if="!hasNoAttemptsLeft" size="kid" block @click="emit('retry')">
        Виправити й спробувати ще
      </AppButton>
      <template v-else>
        <AppButton size="kid" block @click="emit('save')">Зберегти результат</AppButton>
        <AppButton variant="secondary" size="kid" block @click="emit('scanOther')">
          Сканувати іншу задачу
        </AppButton>
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.student-board {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;

  &__bar {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-3) var(--space-3) var(--space-2);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  &__back {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: var(--control-height);
    height: var(--control-height);
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--color-text);
    cursor: pointer;

    &:hover {
      background: var(--color-surface-2);
    }
  }

  &__heading {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-width: 0;
  }

  &__title,
  &__name {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__title {
    font-family: var(--font-display);
    font-weight: 600;
  }

  &__name {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  &__attempts {
    flex: none;
    align-self: center;
    padding-block: 4px;
  }

  &__summary {
    flex: none;
    margin: var(--space-3) var(--space-3) 0;

    :deep(.parsons-check-summary__score) {
      font-size: 36px;
    }

    :deep(.parsons-check-summary__text) {
      font-size: var(--text-sm);
    }
  }

  &__hint {
    flex: none;
    margin: var(--space-3) var(--space-4) 0;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    line-height: 1.45;
  }

  &__list {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--space-2);
    min-height: 0;
    padding: var(--space-3);
    overflow-y: auto;
    list-style: none;
  }

  &__row {
    position: relative;
    transition: transform var(--duration-fast) var(--ease-out);
  }

  &__footer {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-3);
    border-top: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  &__tools {
    display: grid;
    gap: var(--space-2);
  }

  &__tool {
    width: 100%;
  }
}
</style>
