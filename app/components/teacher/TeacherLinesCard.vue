<script setup lang="ts">
import { ICON_PATHS } from "~/utils/parsly/icons";
import { pluralizeUk } from "~/utils/parsly/plural";

const emit = defineEmits<{
  next: [];
}>();

const { orderedLines, hasLines, removeLine, moveLine } = useTeacherTask();

const orderIds = computed(() => orderedLines.value.map((line) => line.id));
const { drag, droppedId, bindDragHandlers, getRowStyle } = useSortableDrag<number>({
  getOrder: () => orderIds.value,
  onDrop: ({ from, to }) => moveLine(from, to),
});

const count = computed(() => orderedLines.value.length);
const countLabel = computed(
  () => `${count.value} ${pluralizeUk(count.value, "блок", "блоки", "блоків")}`,
);

function getLineState(lineId: number) {
  if (drag.value?.id === lineId) {
    return "dragging";
  }
  return droppedId.value === lineId ? "dropped" : "default";
}

/** Alt + arrow keys reorder the focused line without a pointer. */
function handleKeydown(event: KeyboardEvent, index: number) {
  if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) {
    return;
  }
  const target = event.key === "ArrowUp" ? index - 1 : index + 1;
  if (target < 0 || target >= count.value) {
    return;
  }
  event.preventDefault();
  const row = event.currentTarget as HTMLElement;
  moveLine(index, target);
  nextTick(() => {
    const rows = row.closest("ol")?.querySelectorAll<HTMLElement>(".parsons-line-block");
    rows?.[target]?.focus();
  });
}
</script>

<template>
  <AppCard as="section" aria-labelledby="lines-title" class="teacher-lines-card">
    <div class="teacher-lines-card__header">
      <h2 id="lines-title" class="teacher-lines-card__title">Рядки-блоки</h2>
      <AppBadge :tone="hasLines ? 'info' : 'neutral'" aria-live="polite">{{ countLabel }}</AppBadge>
    </div>

    <div v-if="!hasLines" class="teacher-lines-card__empty">
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="14" height="4" rx="1.5" />
        <rect x="7" y="10" width="14" height="4" rx="1.5" />
        <rect x="3" y="16" width="10" height="4" rx="1.5" />
      </svg>
      <p class="teacher-lines-card__empty-title">Тут з’являться рядки</p>
      <p class="teacher-lines-card__empty-text">Вставте текст і натисніть «Розбити на рядки».</p>
    </div>

    <template v-else>
      <ol class="teacher-lines-card__list">
        <li
          v-for="(line, index) in orderedLines"
          :key="line.id"
          class="teacher-lines-card__row"
          :style="getRowStyle(index)"
        >
          <span class="teacher-lines-card__number" aria-hidden="true">{{ index + 1 }}</span>
          <ParsonsLineBlock
            :code="line.text || ' '"
            :state="getLineState(line.id)"
            :remove-label="`Видалити рядок ${index + 1}`"
            v-bind="bindDragHandlers(line.id)"
            @keydown="handleKeydown($event, index)"
            @remove="removeLine(line.id)"
          />
        </li>
      </ol>
      <p class="teacher-lines-card__hint">
        Порядок і відступи вище — це правильна відповідь. Кожен учень отримає рядки у своєму
        випадковому порядку. Щоб виправити порядок, перетягніть рядок або натисніть Alt + ↑/↓.
      </p>
    </template>

    <AppActions divided>
      <template #end>
        <AppButton :disabled="!hasLines" @click="emit('next')">
          Далі: налаштувати задачу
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
            <path :d="ICON_PATHS.arrowRight" />
          </svg>
        </AppButton>
      </template>
    </AppActions>
  </AppCard>
</template>

<style lang="scss" scoped>
.teacher-lines-card {
  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  &__title {
    font-size: var(--text-lg);
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    min-height: 300px;
    padding: var(--space-6);
    border: 1px dashed var(--color-border-strong);
    border-radius: var(--radius-md);
    color: var(--color-text-muted);
    text-align: center;
  }

  &__empty-title {
    color: var(--color-text);
    font-weight: 600;
  }

  &__empty-text {
    max-width: 320px;
    font-size: var(--text-sm);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    list-style: none;
  }

  &__row {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    transition: transform var(--duration-fast) var(--ease-out);
  }

  &__number {
    flex: none;
    width: 20px;
    color: var(--color-text-muted);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
    text-align: right;
  }

  &__hint {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }
}
</style>
