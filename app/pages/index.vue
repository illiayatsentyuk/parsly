<script setup lang="ts">
import { ICON_PATHS } from "~/utils/parsly/icons";

definePageMeta({ layout: "home" });
useSeoMeta({
  title: "Parsly — задачі Парсонса за один QR-код",
  description:
    "Учитель вставляє розв’язок і показує QR-код. Учень сканує його, складає перемішані рядки й одразу бачить результат.",
});

const steps = [
  {
    title: "Вставити розв’язок",
    text: "Код розбивається на рядки-блоки з урахуванням відступів.",
  },
  {
    title: "Згенерувати QR-код",
    text: "У коді — умова, перемішані рядки й зашифрована відповідь. Показуєте його на екрані.",
  },
  {
    title: "Учень розв’язує",
    text: "Переставляє рядки, перевіряє і бачить, що виправити.",
  },
];
</script>

<template>
  <div class="home-page">
    <div class="home-page__hero">
      <h1 class="home-page__title">Задачі Парсонса за один QR-код</h1>
      <p class="home-page__lead">
        Учитель вставляє розв’язок і показує QR-код на екрані. Учень сканує його камерою в Parsly,
        складає перемішані рядки й одразу бачить результат. Без реєстрації і без сервера.
      </p>
    </div>

    <div class="home-page__roles">
      <HomeRoleCard
        to="/teacher"
        tone="primary"
        :icon="ICON_PATHS.monitor"
        title="Я вчитель"
        description="Вставте код, розбийте на рядки, налаштуйте перевірку й згенеруйте QR-код із зашифрованою відповіддю."
        action="Створити задачу"
      />
      <HomeRoleCard
        to="/s"
        tone="accent"
        :icon="ICON_PATHS.phone"
        title="Я учень"
        description="Увімкни камеру, відскануй QR-код учителя — і склади рядки в правильному порядку."
        action="Сканувати QR-код"
      />
    </div>

    <ol class="home-page__steps">
      <li v-for="(step, index) in steps" :key="step.title" class="home-page__step">
        <span class="home-page__step-number">{{ String(index + 1).padStart(2, "0") }}</span>
        <span class="home-page__step-title">{{ step.title }}</span>
        <span class="home-page__step-text">{{ step.text }}</span>
      </li>
    </ol>
  </div>
</template>

<style lang="scss" scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);

  @include media-down($md) {
    gap: var(--space-6);
  }

  &__hero {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    max-width: 760px;
  }

  &__title {
    font-size: 56px;
    line-height: 1.05;
    letter-spacing: -0.03em;

    @include media-down($md) {
      font-size: 34px;
    }
  }

  &__lead {
    color: var(--color-text-muted);
    font-size: var(--text-lg);

    @include media-down($md) {
      font-size: var(--text-md);
    }
  }

  &__roles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
  }

  &__steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: var(--space-4);
    list-style: none;
  }

  &__step {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__step-number {
    color: var(--color-primary);
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    font-weight: 500;
  }

  &__step-title {
    font-weight: 600;
  }

  &__step-text {
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }
}
</style>
