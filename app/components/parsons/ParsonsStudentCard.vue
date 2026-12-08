<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string;
    /** Attempts used, e.g. "з 1-ї спроби" or "3 спроби". */
    attemptsLabel: string;
    hint?: string;
  }>(),
  { hint: "Покажи цей екран учителю" },
);

const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join(""),
);
</script>

<template>
  <div class="parsons-student-card">
    <span class="parsons-student-card__avatar" aria-hidden="true">{{ initials }}</span>
    <span class="parsons-student-card__info">
      <strong class="parsons-student-card__name">{{ props.name }}</strong>
      <span class="parsons-student-card__hint">{{ props.hint }}</span>
    </span>
    <AppBadge tone="success" class="parsons-student-card__attempts">
      {{ props.attemptsLabel }}
    </AppBadge>
  </div>
</template>

<style lang="scss" scoped>
.parsons-student-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);

  &__avatar {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-weight: 700;
  }

  &__info {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-width: 0;
  }

  &__name {
    font-size: var(--text-md);
  }

  &__hint {
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }

  &__attempts {
    flex: none;
    align-self: center;
    padding-block: 4px;
  }
}
</style>
