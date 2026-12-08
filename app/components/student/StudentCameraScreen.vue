<script setup lang="ts">
import { CameraError, type CameraErrorKind } from "~/composables/useQrScanner";

const props = defineProps<{
  /** `found` shows the green frame while the task is being opened. */
  state: "scanning" | "found";
}>();

const emit = defineEmits<{
  detected: [text: string];
  error: [kind: CameraErrorKind];
  close: [];
}>();

const video = useTemplateRef<HTMLVideoElement>("video");
const scanner = useQrScanner((text) => emit("detected", text));

onMounted(async () => {
  if (!video.value) {
    return;
  }
  try {
    await scanner.start(video.value);
  } catch (error) {
    if (error instanceof CameraError) {
      emit("error", error.kind);
      return;
    }
    console.error("The camera could not be started.", error);
    emit("error", "unavailable");
  }
});

function close() {
  scanner.stop();
  emit("close");
}
</script>

<template>
  <div class="student-camera">
    <video ref="video" class="student-camera__video" autoplay muted playsinline></video>
    <div class="student-camera__overlay">
      <div class="student-camera__bar">
        <span class="student-camera__title">Сканування</span>
        <button
          type="button"
          class="student-camera__close"
          aria-label="Вимкнути камеру"
          @click="close"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div class="student-camera__frame">
        <ParsonsViewfinder :state="props.state" size="min(72vw, 280px)" large />
      </div>
      <div role="status" aria-live="polite" class="student-camera__status">
        <span class="student-camera__status-title">
          {{ props.state === "found" ? "Код знайдено" : "Шукаю QR-код…" }}
        </span>
        <span class="student-camera__status-text">
          {{
            props.state === "found"
              ? "Розшифровую задачу й перемішую рядки."
              : "Наведи камеру на код учителя. Тримай телефон рівно, щоб код повністю влазив у рамку."
          }}
        </span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.student-camera {
  position: relative;
  flex: 1 1 auto;
  overflow: hidden;
  background: var(--color-dark-bg);
  color: var(--color-on-dark);

  &__video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  // Darkens the top and bottom so the white text stays readable over any picture.
  &__overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: linear-gradient(
      to bottom,
      rgb(14 17 22 / 75%) 0%,
      rgb(14 17 22 / 0%) 22%,
      rgb(14 17 22 / 0%) 72%,
      rgb(14 17 22 / 80%) 100%
    );
  }

  &__bar {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-3) var(--space-3) var(--space-5);
  }

  &__title {
    flex: 1 1 auto;
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 700;
  }

  &__close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--control-height);
    height: var(--control-height);
    border: 0;
    border-radius: var(--radius-pill);
    background: var(--color-dark-control);
    color: var(--color-on-dark);
    cursor: pointer;
  }

  &__frame {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
  }

  &__status {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-5) var(--space-5) var(--space-6);
    text-align: center;
  }

  &__status-title {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 600;
  }

  &__status-text {
    max-width: 320px;
    color: var(--color-on-dark-muted);
    font-size: var(--text-sm);
    line-height: 1.45;
  }
}
</style>
