<template>
  <div class="default-layout">
    <LayoutSiteHeader />
    <main class="default-layout__main">
      <slot />
    </main>
    <LayoutSiteFooter />
  </div>
</template>

<style lang="scss" scoped>
.default-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  overflow-x: clip;

  &__main {
    @include container;

    flex: 1 1 auto;
    padding-block: var(--space-7);

    @include media-down($md) {
      padding-block: var(--space-5) 40px;
    }
  }
}
</style>
