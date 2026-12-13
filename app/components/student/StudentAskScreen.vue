<script setup lang="ts">
import type { SavedResult } from "~/composables/useSavedResults";

const props = defineProps<{
  savedResults: SavedResult[];
}>();

const hasLinkError = defineModel<boolean>("linkError", { required: true });

const emit = defineEmits<{
  startCamera: [];
  openLink: [link: string];
  openResult: [saved: SavedResult];
}>();

const isLinkFormOpen = ref(false);
const link = ref("");

watch(link, () => {
  hasLinkError.value = false;
});
</script>

<template>
  <StudentScreen centered>
    <template #top>
      <AppLogo size="sm" />
    </template>

    <div class="student-ask__illustration" aria-hidden="true">
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path
          d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"
        />
        <rect x="7" y="7" width="4" height="4" rx=".5" />
        <rect x="13" y="7" width="4" height="4" rx=".5" />
        <rect x="7" y="13" width="4" height="4" rx=".5" />
        <path d="M13 13h4v4h-4z" />
      </svg>
    </div>
    <h1>Отримай задачу від учителя</h1>
    <p class="student-ask__lead">
      Увімкни камеру й наведи її на QR-код на екрані чи дошці. Задача відкриється сама.
    </p>
    <StudentSavedResults
      v-if="props.savedResults.length > 0"
      :results="props.savedResults"
      @open="emit('openResult', $event)"
    />

    <template #actions>
      <AppButton size="kid" block @click="emit('startCamera')">
        <template #icon>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
            />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </template>
        Увімкнути камеру
      </AppButton>
      <p class="student-ask__note">Браузер попросить дозвіл. Відео нікуди не надсилається.</p>

      <AppButton v-if="!isLinkFormOpen" variant="text" @click="isLinkFormOpen = true">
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
            <path
              d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"
            />
          </svg>
        </template>
        У мене є посилання від учителя
      </AppButton>
      <form v-else class="student-ask__link-form" @submit.prevent="emit('openLink', link)">
        <AppTextInput
          v-model="link"
          type="url"
          size="kid"
          label="Встав посилання від учителя"
          placeholder="https://…/s#t=…"
          :error="
            hasLinkError
              ? 'Це посилання не схоже на задачу Parsly. Перевір, чи скопійовано його повністю.'
              : undefined
          "
        />
        <AppButton type="submit" variant="dark" size="kid" block>Відкрити задачу</AppButton>
      </form>
    </template>
  </StudentScreen>
</template>

<style lang="scss" scoped>
.student-ask {
  &__illustration {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 132px;
    height: 132px;
    border-radius: 36px;
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }

  &__lead {
    max-width: 340px;
    color: var(--color-text-muted);
  }

  &__note {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    text-align: center;
  }

  &__link-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }
}
</style>
