<script setup lang="ts">
import type { QrCodeSvg } from "~/utils/parsly/qr-code";

const props = defineProps<{
  title: string;
  /** `null` when the task does not fit into one QR code. */
  qr: QrCodeSvg | null;
  caption: string;
  shareLink: string;
}>();

const emit = defineEmits<{
  fullscreen: [];
}>();

const { isCopied, copy } = useClipboardCopy();
const hasCopyFailed = ref(false);

const linkNote = computed(() => {
  if (hasCopyFailed.value) {
    return "Не вдалося скопіювати. Виділіть посилання в полі й скопіюйте вручну.";
  }
  if (isCopied.value) {
    return "Посилання скопійовано. Учень відкриє його в Parsly — задача розшифрується сама.";
  }
  return `Уся задача зашифрована прямо в посиланні (${props.shareLink.length} символів) — сервер не потрібен.`;
});

async function copyLink() {
  hasCopyFailed.value = !(await copy(props.shareLink));
}

async function shareLinkNatively() {
  if (!navigator.share) {
    await copyLink();
    return;
  }
  try {
    await navigator.share({
      title: `Parsly: ${props.title}`,
      text: `Задача від учителя: ${props.title}`,
      url: props.shareLink,
    });
  } catch (error) {
    // Closing the share sheet rejects with AbortError; that is not a failure.
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.error("Sharing the task link failed.", error);
      await copyLink();
    }
  }
}

function selectLink(event: FocusEvent) {
  (event.target as HTMLInputElement).select();
}
</script>

<template>
  <AppCard as="section" aria-labelledby="qr-title" class="teacher-qr-card">
    <h2 id="qr-title" class="teacher-qr-card__title">{{ props.title }}</h2>

    <div v-if="props.qr" class="teacher-qr-card__code">
      <ParsonsQrCode :qr="props.qr" />
    </div>
    <AppAlert v-else tone="error">
      Задача завелика для одного QR-коду. Скоротіть умову або кількість рядків.
    </AppAlert>

    <p class="teacher-qr-card__caption">{{ props.caption }}</p>
    <AppButton :disabled="!props.qr" @click="emit('fullscreen')">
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
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        </svg>
      </template>
      Показати на весь екран
    </AppButton>

    <div class="teacher-qr-card__share">
      <label for="share-link" class="teacher-qr-card__share-label">Або поділіться посиланням</label>
      <div class="teacher-qr-card__share-row">
        <input
          id="share-link"
          class="teacher-qr-card__link"
          type="text"
          readonly
          :value="props.shareLink"
          @focus="selectLink"
        />
        <AppCopyButton :copied="isCopied" @click="copyLink" />
      </div>
      <AppButton
        variant="secondary"
        class="teacher-qr-card__share-button"
        @click="shareLinkNatively"
      >
        <template #icon>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
          </svg>
        </template>
        Поділитися в месенджері чи класному чаті
      </AppButton>
      <span role="status" class="teacher-qr-card__note">{{ linkNote }}</span>
    </div>
  </AppCard>
</template>

<style lang="scss" scoped>
.teacher-qr-card {
  align-items: center;
  padding-block: var(--space-6);
  text-align: center;

  &__title {
    font-size: var(--text-xl);
  }

  &__code {
    width: 280px;
    max-width: 100%;
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-qr-bg);
  }

  &__caption {
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }

  &__share {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    width: 100%;
    max-width: 440px;
    margin-top: var(--space-2);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border);
    text-align: left;
  }

  &__share-label {
    font-size: var(--text-sm);
    font-weight: 600;
  }

  &__share-row {
    display: flex;
    gap: var(--space-2);
  }

  &__link {
    flex: 1 1 auto;
    min-width: 0;
    height: var(--control-height);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    color: var(--color-text-muted);
    font: 400 var(--text-sm) var(--font-mono);
    text-overflow: ellipsis;
  }

  // The long label wraps on phones instead of pushing the icon out of the button.
  .app-button.teacher-qr-card__share-button {
    height: auto;
    min-height: var(--control-height);
    padding-block: var(--space-2);
    line-height: 1.3;
    white-space: normal;
  }

  &__note {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
    line-height: 1.45;
  }
}
</style>
