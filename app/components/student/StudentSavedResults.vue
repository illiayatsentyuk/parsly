<script setup lang="ts">
import type { SavedResult } from "~/composables/useSavedResults";

const props = defineProps<{
  results: SavedResult[];
}>();

const emit = defineEmits<{
  open: [saved: SavedResult];
}>();

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
</script>

<template>
  <section aria-labelledby="saved-results-title" class="student-saved-results">
    <h2 id="saved-results-title" class="student-saved-results__title">Мої збережені результати</h2>
    <ul class="student-saved-results__list">
      <li v-for="saved in props.results" :key="saved.id">
        <button type="button" class="student-saved-results__item" @click="emit('open', saved)">
          <span class="student-saved-results__info">
            <strong class="student-saved-results__task">{{ saved.result.taskTitle }}</strong>
            <span class="student-saved-results__meta">
              {{ saved.result.studentName }} · {{ dateFormat.format(saved.result.finishedAt) }}
            </span>
          </span>
          <AppBadge :tone="saved.result.isSolved ? 'success' : 'danger'">
            {{ saved.result.isSolved ? "Розв’язано" : "Не розв’язано" }}
          </AppBadge>
        </button>
      </li>
    </ul>
  </section>
</template>

<style lang="scss" scoped>
.student-saved-results {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  align-self: stretch;
  text-align: left;

  &__title {
    font-size: var(--text-sm);
    font-weight: 600;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    max-height: 220px;
    overflow-y: auto;
    list-style: none;
  }

  &__item {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:hover {
      background: var(--color-surface-2);
    }
  }

  &__info {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-width: 0;
  }

  &__task,
  &__meta {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  &__meta {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }
}
</style>
