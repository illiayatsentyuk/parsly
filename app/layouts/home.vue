<template>
  <div class="home-layout">
    <header class="home-layout__header">
      <AppLogo size="lg" />
    </header>
    <main class="home-layout__main">
      <slot />
    </main>
  </div>
</template>

<style lang="scss" scoped>
.home-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  &__header {
    @include container;

    display: flex;
    align-items: center;
    padding-block: var(--space-5);
  }

  &__main {
    @include container;

    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--space-7);
    padding-block: var(--space-7) var(--space-8);

    @include media-down($md) {
      gap: var(--space-6);
      padding-block: var(--space-5) var(--space-7);
    }
  }
}
</style>
