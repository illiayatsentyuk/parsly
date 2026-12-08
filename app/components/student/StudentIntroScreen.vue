<script setup lang="ts">
import type { TaskSource } from "~/composables/useStudentSession";
import { pluralizeUk } from "~/utils/parsly/plural";
import type { DecodedTask } from "~/utils/parsly/task-codec";

const firstName = defineModel<string>("firstName", { required: true });
const lastName = defineModel<string>("lastName", { required: true });

const props = defineProps<{
  task: DecodedTask;
  source: TaskSource;
  hasNameError: boolean;
}>();

const emit = defineEmits<{
  start: [];
}>();

const facts = computed(() => {
  const { blocks, attempts } = props.task;
  const count = blocks.length;
  return [
    {
      badge: String(count),
      text: `${pluralizeUk(count, "рядок", "рядки", "рядків")} коду, вони перемішані`,
    },
    {
      badge: "✓",
      text: "відступи вже на місці — треба лише порядок",
    },
    {
      badge: attempts === 0 ? "∞" : String(attempts),
      text:
        attempts === 0
          ? "спроб без обмежень"
          : `${pluralizeUk(attempts, "спроба", "спроби", "спроб")} на перевірку`,
    },
  ];
});

const isFirstNameMissing = computed(() => props.hasNameError && !firstName.value.trim());
const isLastNameMissing = computed(() => props.hasNameError && !lastName.value.trim());

const nameError = computed(() => {
  if (!props.hasNameError) {
    return undefined;
  }
  if (isFirstNameMissing.value && isLastNameMissing.value) {
    return "Введи ім’я та прізвище — так учитель побачить, чий це результат.";
  }
  return isFirstNameMissing.value
    ? "Введи ім’я — так учитель побачить, чий це результат."
    : "Введи прізвище — так учитель побачить, чий це результат.";
});
</script>

<template>
  <StudentScreen>
    <AppBadge tone="success" class="student-intro__source">
      {{
        props.source === "link" ? "Задачу відкрито за посиланням" : "Задачу розшифровано з QR-коду"
      }}
    </AppBadge>
    <h1>{{ props.task.title }}</h1>
    <p class="student-intro__description">
      {{ props.task.description || "Розташуй рядки в правильному порядку." }}
    </p>
    <ul class="student-intro__facts">
      <li v-for="fact in facts" :key="fact.text" class="student-intro__fact">
        <span class="student-intro__fact-badge" aria-hidden="true">{{ fact.badge }}</span>
        {{ fact.text }}
      </li>
    </ul>

    <form id="student-name" class="student-intro__name" novalidate @submit.prevent="emit('start')">
      <fieldset class="student-intro__fieldset">
        <legend class="student-intro__legend">Як тебе звати?</legend>
        <AppTextInput
          v-model="firstName"
          label="Ім’я"
          size="kid"
          placeholder="Марія"
          autocomplete="given-name"
          :invalid="isFirstNameMissing"
        />
        <AppTextInput
          v-model="lastName"
          label="Прізвище"
          size="kid"
          placeholder="Коваленко"
          autocomplete="family-name"
          :invalid="isLastNameMissing"
        />
        <p v-if="nameError" role="alert" class="student-intro__note student-intro__note--error">
          {{ nameError }}
        </p>
        <p v-else class="student-intro__note">
          Ім’я побачить лише вчитель на екрані результату. Воно збережеться тільки на цьому
          пристрої.
        </p>
      </fieldset>
    </form>

    <template #actions>
      <AppButton type="submit" form="student-name" size="kid" block>Почати</AppButton>
    </template>
  </StudentScreen>
</template>

<style lang="scss" scoped>
.student-intro {
  &__source {
    padding-block: 4px;
  }

  &__description {
    color: var(--color-text-muted);
  }

  &__facts {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    font-size: var(--text-sm);
    list-style: none;
  }

  &__fact {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__fact-badge {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-primary);
    font-weight: 700;
  }

  &__fieldset {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    margin-top: var(--space-2);
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  &__legend {
    padding: 0 var(--space-1);
    font-family: var(--font-display);
    font-weight: 600;
  }

  &__note {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    line-height: 1.4;

    &--error {
      color: var(--color-danger);
    }
  }
}
</style>
