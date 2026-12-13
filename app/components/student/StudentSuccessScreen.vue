<script setup lang="ts">
import { pluralizeUk } from "~/utils/parsly/plural";
import type { DecodedTask } from "~/utils/parsly/task-codec";

const props = defineProps<{
  task: DecodedTask;
  studentName: string;
  tries: number;
  order: number[];
}>();

const emit = defineEmits<{
  save: [];
  scanNext: [];
}>();

const attemptsLabel = computed(() =>
  props.tries <= 1
    ? "з 1-ї спроби"
    : `${props.tries} ${pluralizeUk(props.tries, "спроба", "спроби", "спроб")}`,
);

const solution = computed(() =>
  props.order.map((blockIndex) => props.task.blocks[blockIndex]).join("\n"),
);
</script>

<template>
  <StudentScreen centered>
    <div class="student-success__badge" aria-hidden="true">
      <span class="student-success__check">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
    </div>
    <h1>Чудово! Усе правильно</h1>
    <p class="student-success__text">
      «{{ props.task.title }}» розв’язано{{ props.tries <= 1 ? " з першої спроби!" : "." }}
    </p>
    <ParsonsStudentCard
      class="student-success__card"
      :name="props.studentName"
      :attempts-label="attemptsLabel"
    />
    <pre class="student-success__solution">{{ solution }}</pre>

    <template #actions>
      <AppButton size="kid" block @click="emit('save')">Зберегти результат</AppButton>
      <AppButton variant="secondary" size="kid" block @click="emit('scanNext')">
        Сканувати наступну задачу
      </AppButton>
    </template>
  </StudentScreen>
</template>

<style lang="scss" scoped>
.student-success {
  &__badge {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 112px;
    height: 112px;
    border-radius: 50%;
    background: var(--color-success-soft);
  }

  &__check {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: var(--color-success);
    color: var(--color-on-dark);
  }

  &__text {
    color: var(--color-text-muted);
  }

  &__card,
  &__solution {
    align-self: stretch;
    text-align: left;
  }

  &__solution {
    padding: var(--space-4);
    overflow-x: auto;
    border-radius: var(--radius-lg);
    background: var(--color-text);
    color: var(--color-code-text);
    font-size: 13px;
    line-height: var(--leading-code);
  }
}
</style>
