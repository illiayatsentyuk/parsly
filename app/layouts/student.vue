<template>
  <div class="student-layout">
    <main class="student-layout__app">
      <slot />
    </main>
  </div>
</template>

<style lang="scss" scoped>
// The student app is a phone-width column; on tablets and desktops it stays centered.
.student-layout {
  display: flex;
  justify-content: center;
  height: 100vh;
  height: 100dvh;
  min-height: 560px;
  background: var(--color-surface-2);

  &__app {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 600px;
    height: 100%;
    overflow: hidden;
    background: var(--color-bg);
    box-shadow: 0 0 0 1px var(--color-border);
  }
}
</style>
