<script setup lang="ts">
import { pluralizeUk } from "~/utils/parsly/plural";
import { createQrCodeSvg } from "~/utils/parsly/qr-code";
import { buildShareLink } from "~/utils/parsly/task-codec";

definePageMeta({ middleware: "teacher-task-ready" });
useSeoMeta({ title: "Parsly — QR-код задачі" });

const {
  state,
  orderedLines,
  shownTitle,
  encodedTask,
  prepareStudentOrder,
  generate,
  startNewTask,
} = useTeacherTask();

// Opening this page directly (e.g. after a reload of settings) still needs a salt.
prepareStudentOrder();
if (!state.value.salt) {
  generate();
}

const origin = useRequestURL().origin;
const isFullscreen = ref(false);

const qr = computed(() => (encodedTask.value ? createQrCodeSvg(encodedTask.value.qrText) : null));
const shareLink = computed(() =>
  encodedTask.value ? buildShareLink(encodedTask.value.qrText, origin) : "",
);

const lineCount = computed(() => orderedLines.value.length);
const caption = computed(
  () =>
    `${lineCount.value} ${pluralizeUk(lineCount.value, "блок", "блоки", "блоків")} · відкрийте Parsly → «Я учень» → сканувати`,
);

const payloadRows = computed(() => {
  const count = lineCount.value;
  const linesLabel = pluralizeUk(count, "рядок", "рядки", "рядків");
  return [
    { term: "QR", value: "Текст PARSLY:1: + JSON" },
    { term: "Посилання", value: "…/s#t=… — та сама задача, зашифрована" },
    { term: "Задача", value: shownTitle.value },
    {
      term: "Рядки",
      value: `${count} ${linesLabel} у перемішаному порядку`,
    },
    {
      term: "Відповідь",
      value: state.value.showWrongLines
        ? "Зашифрована (XOR із сіллю), перевірка кожного рядка"
        : "Лише хеш — тільки «правильно / ні»",
    },
    { term: "Відступи", value: "Залишаються в рядках, як у вихідному тексті" },
    {
      term: "Спроби",
      value: state.value.attempts === 0 ? "Без обмежень" : String(state.value.attempts),
    },
  ];
});

async function handleNewTask() {
  startNewTask();
  await navigateTo("/teacher");
}
</script>

<template>
  <TeacherPage>
    <TeacherSteps :current="3" />
    <PageIntro
      title="QR-код готовий"
      lead="Покажіть код на екрані або через проєктор. Учні сканують його камерою прямо в Parsly — застосунок сам розшифрує задачу й перемішає рядки."
    />
    <div v-if="encodedTask" class="teacher-qr">
      <TeacherQrCard
        class="teacher-qr__code"
        :title="shownTitle"
        :qr="qr"
        :caption="caption"
        :share-link="shareLink"
        @fullscreen="isFullscreen = true"
      />
      <TeacherPayloadCard
        class="teacher-qr__payload"
        :encoded="encodedTask"
        :qr="qr"
        :rows="payloadRows"
        @edit="navigateTo('/teacher/settings')"
        @new-task="handleNewTask"
      />
    </div>
    <TeacherQrFullscreen v-if="qr" v-model:open="isFullscreen" :title="shownTitle" :qr="qr" />
  </TeacherPage>
</template>

<style lang="scss" scoped>
.teacher-qr {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-5);

  &__code {
    flex: 1 1 420px;
  }

  &__payload {
    flex: 1 1 440px;
  }
}
</style>
