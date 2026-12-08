<script setup lang="ts">
import type { SplitOptions } from "~/utils/parsly/lines";

const { state, setText, setSplitOption, split, insertSample, clear } = useTeacherTask();

const text = computed({
  get: () => state.value.text,
  set: setText,
});
const characterCount = computed(() => state.value.text.length);
const rawLineCount = computed(() =>
  state.value.text === "" ? 0 : state.value.text.split("\n").length,
);

function useSplitOption<TKey extends keyof SplitOptions>(key: TKey) {
  return computed({
    get: () => state.value.splitOptions[key],
    set: (value: SplitOptions[TKey]) => setSplitOption(key, value),
  });
}

const skipEmpty = useSplitOption("skipEmpty");
const trimEnd = useSplitOption("trimEnd");
</script>

<template>
  <AppCard class="teacher-source-card">
    <AppTextarea
      v-model="text"
      label="Вихідний текст"
      prominent-label
      no-wrap
      :rows="12"
      placeholder="Вставте сюди код або текст…"
      :error="
        state.hasEmptyTextError ? 'Введіть текст, який потрібно розбити на рядки.' : undefined
      "
    >
      <template #label-aside>
        <span class="teacher-source-card__counter">
          {{ characterCount }} символів · {{ rawLineCount }} рядків
        </span>
      </template>
    </AppTextarea>

    <fieldset class="teacher-source-card__options">
      <legend class="teacher-source-card__legend">Параметри розбиття</legend>
      <AppCheckbox v-model="skipEmpty" label="Пропускати порожні рядки" />
      <AppCheckbox v-model="trimEnd" label="Прибирати пробіли в кінці рядка" />
    </fieldset>

    <AppAlert v-if="state.isDirty" tone="warning">
      Текст або параметри змінено — натисніть «Розбити на рядки», щоб оновити блоки.
    </AppAlert>

    <AppActions>
      <AppButton @click="split">
        <template #icon>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h10M4 18h13" />
          </svg>
        </template>
        Розбити на рядки
      </AppButton>
      <AppButton variant="secondary" @click="insertSample">Вставити приклад</AppButton>
      <AppButton variant="ghost" :disabled="state.text === ''" @click="clear">Очистити</AppButton>
    </AppActions>
  </AppCard>
</template>

<style lang="scss" scoped>
.teacher-source-card {
  :deep(.app-textarea__field) {
    min-height: 300px;
    padding: var(--space-4);
  }

  &__counter {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  &__options {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    border: 0;
  }

  &__legend {
    margin-bottom: var(--space-3);
    font-size: var(--text-sm);
    font-weight: 600;
  }
}
</style>
