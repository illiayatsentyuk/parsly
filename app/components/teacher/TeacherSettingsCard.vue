<script setup lang="ts">
import { MAX_ATTEMPTS, MIN_ATTEMPTS } from "~/composables/useTeacherTask";
import { ICON_PATHS } from "~/utils/parsly/icons";
import { isValidEmail } from "~/utils/parsly/task-codec";

const emit = defineEmits<{
  back: [];
  generate: [];
}>();

const { state, setAttempts, setUnlimitedAttempts } = useTeacherTask();

const title = computed({
  get: () => state.value.title,
  set: (value: string) => (state.value.title = value),
});
const description = computed({
  get: () => state.value.description,
  set: (value: string) => (state.value.description = value),
});
const teacherEmail = computed({
  get: () => state.value.teacherEmail,
  set: (value: string) => (state.value.teacherEmail = value),
});
const teacherEmailError = computed(() => {
  const value = state.value.teacherEmail.trim();
  return value && !isValidEmail(value)
    ? "Перевірте адресу — з помилкою її не буде додано до задачі."
    : undefined;
});
const showWrongLines = computed({
  get: () => state.value.showWrongLines,
  set: (value: boolean) => (state.value.showWrongLines = value),
});
const isUnlimited = computed({
  get: () => state.value.attempts === 0,
  set: setUnlimitedAttempts,
});
const attempts = computed({
  get: () => (state.value.attempts === 0 ? state.value.lastLimitedAttempts : state.value.attempts),
  set: setAttempts,
});
</script>

<template>
  <AppCard as="section" aria-label="Параметри задачі" class="teacher-settings-card">
    <AppTextInput v-model="title" label="Назва задачі" placeholder="Наприклад: Знайти максимум" />
    <AppTextarea
      v-model="description"
      label="Умова для учня"
      :mono="false"
      :rows="3"
      placeholder="Що має вийти, коли рядки стоятимуть правильно?"
    />

    <AppTextInput
      v-model="teacherEmail"
      type="email"
      label="Ваша пошта для результатів (необов’язково)"
      placeholder="teacher@school.ua"
      autocomplete="email"
      :error="teacherEmailError"
    />
    <p class="teacher-settings-card__hint">
      Учні зможуть надіслати вам результат листом — навіть пізніше, з дому.
    </p>

    <fieldset class="teacher-settings-card__checks">
      <legend class="teacher-settings-card__legend">Перевірка</legend>
      <AppCheckbox v-model="showWrongLines">
        Показувати, які саме рядки неправильні
        <span class="teacher-settings-card__note">
          Вимкніть, і в коді буде лише хеш відповіді: учень дізнається тільки «правильно / ні».
        </span>
      </AppCheckbox>
      <div class="teacher-settings-card__attempts">
        <span class="teacher-settings-card__attempts-label" aria-hidden="true"
          >Кількість спроб</span
        >
        <AppNumberStepper
          v-model="attempts"
          label="Кількість спроб"
          :min="MIN_ATTEMPTS"
          :max="MAX_ATTEMPTS"
          :unlimited="isUnlimited"
          decrement-label="Менше спроб"
          increment-label="Більше спроб"
        />
        <AppCheckbox v-model="isUnlimited" label="Без обмежень" />
      </div>
    </fieldset>

    <AppActions divided>
      <AppButton variant="ghost" @click="emit('back')">
        <template #icon>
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
            <path :d="ICON_PATHS.arrowLeft" />
          </svg>
        </template>
        Назад до рядків
      </AppButton>
      <template #end>
        <AppButton @click="emit('generate')">
          <template #icon>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 14h3v3M21 14v.01M14 21h7v-4" />
            </svg>
          </template>
          Згенерувати QR-код
        </AppButton>
      </template>
    </AppActions>
  </AppCard>
</template>

<style lang="scss" scoped>
.teacher-settings-card {
  gap: var(--space-5);

  &__checks {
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

  &__hint {
    margin-top: calc(var(--space-5) * -1 + var(--space-2));
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  &__note {
    display: block;
    color: var(--color-text-muted);
  }

  &__attempts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin-top: var(--space-2);
  }

  &__attempts-label {
    font-size: var(--text-sm);
  }
}
</style>
