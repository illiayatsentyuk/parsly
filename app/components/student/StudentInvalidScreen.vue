<script setup lang="ts">
const emit = defineEmits<{
  retry: [];
}>();
</script>

<template>
  <StudentScreen centered>
    <AppStatusIcon tone="danger" class="student-invalid__icon">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <path d="M15 15l5 5M20 15l-5 5" />
      </svg>
    </AppStatusIcon>
    <h1>Це не задача Parsly</h1>
    <p class="student-invalid__text">
      QR-код прочитано, але в ньому немає задачі або він пошкоджений. Попроси вчителя показати код
      ще раз.
    </p>

    <template #actions>
      <AppButton size="kid" block @click="emit('retry')">Сканувати ще раз</AppButton>
    </template>
  </StudentScreen>
</template>

<style lang="scss" scoped>
.student-invalid {
  &__icon {
    width: 96px;
    height: 96px;

    :deep(svg) {
      width: 48px;
      height: 48px;
    }
  }

  &__text {
    color: var(--color-text-muted);
  }
}
</style>
