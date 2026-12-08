<script setup lang="ts">
import type { CameraErrorKind } from "~/composables/useQrScanner";

const props = defineProps<{
  kind: CameraErrorKind;
}>();

const emit = defineEmits<{
  retry: [];
  openDemo: [];
}>();

const isUnavailable = computed(() => props.kind === "unavailable");
</script>

<template>
  <StudentScreen>
    <AppStatusIcon tone="warning" class="student-denied__icon">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path
          d="M1 1l22 22M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3M9 3h6l2 3h4a2 2 0 0 1 2 2v9.3M15 13a3 3 0 0 0-4.2-2.7"
        />
      </svg>
    </AppStatusIcon>
    <h1>{{ isUnavailable ? "Камеру не знайдено" : "Немає доступу до камери" }}</h1>
    <p class="student-denied__text">
      {{
        isUnavailable
          ? "Схоже, на цьому пристрої немає камери або браузер її не підтримує. Спробуй з телефона чи планшета."
          : "Без камери не вийде прочитати QR-код. Дозволь доступ у налаштуваннях браузера:"
      }}
    </p>
    <ol v-if="!isUnavailable" class="student-denied__steps">
      <li>Торкнись значка замка біля адреси сайту.</li>
      <li>Відкрий «Дозволи» → «Камера».</li>
      <li>Вибери «Дозволити» й повернись сюди.</li>
    </ol>

    <template #actions>
      <AppButton size="kid" block @click="emit('retry')">Спробувати ще раз</AppButton>
      <AppButton variant="text" @click="emit('openDemo')">Відкрити демо-задачу</AppButton>
    </template>
  </StudentScreen>
</template>

<style lang="scss" scoped>
.student-denied {
  &__icon {
    width: 96px;
    height: 96px;

    :deep(svg) {
      width: 44px;
      height: 44px;
    }
  }

  &__text {
    color: var(--color-text-muted);
  }

  &__steps {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-4) var(--space-4) var(--space-4) 40px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    font-size: var(--text-sm);
    line-height: 1.45;
  }
}
</style>
