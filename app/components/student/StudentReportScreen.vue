<script setup lang="ts">
import type { SavedResult } from "~/composables/useSavedResults";
import { createQrCodeSvg } from "~/utils/parsly/qr-code";
import {
  buildResultMailto,
  buildResultSubject,
  buildResultText,
} from "~/utils/parsly/result-report";

const props = defineProps<{
  saved: SavedResult;
}>();

const emit = defineEmits<{
  scanNext: [];
  showAll: [];
}>();

const resultText = computed(() => buildResultText(props.saved.result));
const qr = computed(() => createQrCodeSvg(resultText.value));

const sendNote = computed(() =>
  props.saved.teacherEmail
    ? `Відкриється пошта з готовим листом на ${props.saved.teacherEmail}. Залишиться натиснути «Надіслати».`
    : "Учитель не вказав пошту — обери, куди надіслати: пошта, месенджер чи класний чат.",
);

function openMailDraft() {
  window.location.href = buildResultMailto(props.saved.result, props.saved.teacherEmail);
}

async function sendToTeacher() {
  if (props.saved.teacherEmail || !navigator.share) {
    openMailDraft();
    return;
  }
  try {
    await navigator.share({
      title: buildResultSubject(props.saved.result),
      text: resultText.value,
    });
  } catch (error) {
    // Closing the share sheet rejects with AbortError; that is not a failure.
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.error("Sharing the result failed.", error);
      openMailDraft();
    }
  }
}
</script>

<template>
  <StudentScreen centered>
    <h1>Результат збережено</h1>
    <p class="student-report__text">
      Покажи цей QR-код учителю: він відсканує його камерою телефона й побачить результат. Не встиг?
      Результат лишився на цьому телефоні — надішли його пізніше, навіть із дому.
    </p>

    <div class="student-report__code">
      <ParsonsQrCode v-if="qr" :qr="qr" label="QR-код з результатом" />
      <AppAlert v-else tone="error"
        >Не вдалося створити QR-код. Покажи учителю текст нижче.</AppAlert
      >
    </div>

    <pre class="student-report__summary">{{ resultText }}</pre>

    <template #actions>
      <AppButton size="kid" block @click="sendToTeacher">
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
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" />
          </svg>
        </template>
        Надіслати вчителю
      </AppButton>
      <p class="student-report__note">{{ sendNote }}</p>
      <AppButton variant="secondary" size="kid" block @click="emit('scanNext')">
        Сканувати наступну задачу
      </AppButton>
      <AppButton variant="text" @click="emit('showAll')">Усі мої результати</AppButton>
    </template>
  </StudentScreen>
</template>

<style lang="scss" scoped>
.student-report {
  &__text {
    color: var(--color-text-muted);
  }

  &__note {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    text-align: center;
  }

  &__code {
    width: 260px;
    max-width: 100%;
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-qr-bg);
  }

  &__summary {
    align-self: stretch;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    font: 400 var(--text-sm) / 1.5 var(--font-body);
    text-align: left;
    white-space: pre-wrap;
  }
}
</style>
