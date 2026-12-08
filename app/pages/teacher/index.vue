<script setup lang="ts">
useSeoMeta({ title: "Parsly — редактор вчителя" });

const { hasLines, prepareStudentOrder } = useTeacherTask();

async function goToSettings() {
  prepareStudentOrder();
  await navigateTo("/teacher/settings");
}
</script>

<template>
  <TeacherPage>
    <TeacherSteps :current="hasLines ? 1 : 0" />
    <PageIntro
      title="Перетворіть розв’язок на задачу Парсонса"
      lead="Вставте правильний код або будь-який текст. Ми розіб’ємо його на рядки-блоки, які учень потім складатиме у правильному порядку й з правильними відступами."
    />
    <div class="teacher-editor">
      <TeacherSourceCard class="teacher-editor__card" />
      <TeacherLinesCard class="teacher-editor__card" @next="goToSettings" />
    </div>
  </TeacherPage>
</template>

<style lang="scss" scoped>
.teacher-editor {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-5);

  &__card {
    flex: 1 1 440px;
  }
}
</style>
