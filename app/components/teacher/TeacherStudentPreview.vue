<script setup lang="ts">
const { studentLines, shownTitle, shownDescription } = useTeacherTask();
</script>

<template>
  <aside aria-labelledby="preview-title" class="teacher-student-preview">
    <h2 id="preview-title" class="teacher-student-preview__title">Що побачить учень</h2>
    <div class="teacher-student-preview__phone">
      <span class="teacher-student-preview__task">{{ shownTitle }}</span>
      <span class="teacher-student-preview__description">{{ shownDescription }}</span>
      <div v-for="line in studentLines" :key="line.id" class="teacher-student-preview__line">
        <code class="teacher-student-preview__code">{{ line.text }}</code>
      </div>
      <span class="teacher-student-preview__button" aria-hidden="true">Перевірити</span>
    </div>
  </aside>
</template>

<style lang="scss" scoped>
.teacher-student-preview {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;

  &__title {
    color: var(--color-text-muted);
    font-family: var(--font-body);
    font-size: var(--text-sm);
  }

  &__phone {
    display: flex;
    flex-direction: column;
    align-self: center;
    gap: var(--space-3);
    width: 320px;
    max-width: 100%;
    padding: var(--space-5) var(--space-4);
    border: 8px solid var(--color-text);
    border-radius: 36px;
    background: var(--color-bg);
  }

  &__task {
    font-family: var(--font-display);
    font-size: var(--text-lg);
    font-weight: 600;
    line-height: var(--leading-tight);
  }

  &__description {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  &__line {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: 7px var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }

  &__code {
    overflow: hidden;
    font-size: var(--text-xs);
    tab-size: 4;
    white-space: pre;
    text-overflow: ellipsis;
  }

  &__button {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    border-radius: var(--radius-md);
    background: var(--color-primary);
    color: var(--color-on-primary);
    font-size: var(--text-sm);
    font-weight: 600;
  }
}
</style>
