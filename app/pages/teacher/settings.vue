<script setup lang="ts">
definePageMeta({ middleware: "teacher-task-ready" });
useSeoMeta({ title: "Parsly — налаштування задачі" });

const { prepareStudentOrder, generate } = useTeacherTask();
prepareStudentOrder();

async function handleGenerate() {
  generate();
  await navigateTo("/teacher/qr");
}
</script>

<template>
  <TeacherPage>
    <TeacherSteps :current="2" />
    <PageIntro
      title="Налаштуйте задачу для учнів"
      lead="Назва й умова з’являться в учня одразу після сканування. Рядки він отримає в перемішаному порядку."
    />
    <div class="teacher-settings">
      <TeacherSettingsCard
        class="teacher-settings__form"
        @back="navigateTo('/teacher')"
        @generate="handleGenerate"
      />
      <TeacherStudentPreview class="teacher-settings__preview" />
    </div>
  </TeacherPage>
</template>

<style lang="scss" scoped>
.teacher-settings {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-5);

  &__form {
    flex: 1 1 520px;
  }

  &__preview {
    flex: 1 1 340px;
  }
}
</style>
