<script setup lang="ts">
const props = defineProps<{
  /** Zero-based index of the current step. */
  current: number;
}>();

const STEP_NAMES = ["Вихідний текст", "Рядки-блоки", "Налаштування", "QR-код"];
</script>

<template>
  <AppSteps label="Кроки створення задачі" :steps="STEP_NAMES" :current="props.current" />
</template>
