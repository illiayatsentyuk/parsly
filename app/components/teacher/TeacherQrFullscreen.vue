<script setup lang="ts">
import type { QrCodeSvg } from "~/utils/parsly/qr-code";

const isOpen = defineModel<boolean>("open", { required: true });

const props = defineProps<{
  title: string;
  qr: QrCodeSvg;
}>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");

// A modal <dialog> traps focus, closes on Escape and hides the page from screen readers.
watch(
  isOpen,
  (shouldOpen) => {
    const element = dialog.value;
    if (!element) {
      return;
    }
    if (shouldOpen && !element.open) {
      element.showModal();
    }
    if (!shouldOpen && element.open) {
      element.close();
    }
  },
  { flush: "post" },
);

onMounted(() => {
  if (isOpen.value) {
    dialog.value?.showModal();
  }
});
</script>

<template>
  <dialog
    ref="dialog"
    class="teacher-qr-fullscreen"
    aria-labelledby="fullscreen-title"
    @close="isOpen = false"
  >
    <h2 id="fullscreen-title" class="teacher-qr-fullscreen__title">{{ props.title }}</h2>
    <div class="teacher-qr-fullscreen__code">
      <ParsonsQrCode :qr="props.qr" />
    </div>
    <p class="teacher-qr-fullscreen__hint">Parsly → «Я учень» → наведіть камеру на код</p>
    <AppButton variant="on-dark" class="teacher-qr-fullscreen__close" @click="isOpen = false">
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
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </template>
      Закрити
    </AppButton>
  </dialog>
</template>

<style lang="scss" scoped>
.teacher-qr-fullscreen {
  width: 100vw;
  max-width: none;
  height: 100vh;
  height: 100dvh;
  max-height: none;
  padding: var(--space-5);
  border: 0;
  background: var(--color-dark-bg);
  text-align: center;

  &[open] {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-5);
  }

  &::backdrop {
    background: var(--color-dark-bg);
  }

  &__title {
    color: var(--color-on-dark);
    font-size: clamp(24px, 4vw, 44px);
  }

  &__code {
    width: min(68vh, 82vw);
    padding: clamp(12px, 2vw, 24px);
    border-radius: 24px;
    background: var(--color-qr-bg);
  }

  &__hint {
    color: var(--color-on-dark-muted);
    font-size: clamp(16px, 2vw, 22px);
  }

  &__close {
    position: absolute;
    top: var(--space-4);
    right: var(--space-4);
  }
}
</style>
