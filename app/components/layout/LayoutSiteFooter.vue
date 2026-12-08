<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <span>Parsly — задачі Парсонса для викладачів програмування</span>
      <span>Задача зберігається лише в QR-коді та посиланні</span>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.site-footer {
  border-top: 1px solid var(--color-border);
  background: var(--color-surface);

  &__inner {
    @include container;

    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-3);
    padding-block: var(--space-5);
    color: var(--color-text-muted);
    font-size: var(--text-xs);
  }
}
</style>
