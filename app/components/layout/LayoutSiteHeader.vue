<script setup lang="ts">
import { ICON_PATHS } from "~/utils/parsly/icons";

const modeItems = [
  { label: "Вчитель", to: "/teacher", icon: ICON_PATHS.monitor },
  { label: "Учень", to: "/s", icon: ICON_PATHS.phone },
];
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <NuxtLink to="/" class="site-header__home" aria-label="Parsly — на головну">
        <AppLogo />
      </NuxtLink>
      <nav aria-label="Основна навігація" class="site-header__nav">
        <AppNavLink to="/teacher">Створити</AppNavLink>
      </nav>
      <AppModeSwitch label="Режим" :items="modeItems" />
    </div>
  </header>
</template>

<style lang="scss" scoped>
.site-header {
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);

  &__inner {
    @include container;

    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-5);
    padding-block: var(--space-3);

    @include media-down($md) {
      gap: var(--space-3);
      padding-block: 10px;
    }
  }

  &__home {
    border-radius: var(--radius-sm);
    text-decoration: none;
  }

  &__nav {
    display: flex;
    flex: 1 1 auto;
    gap: var(--space-1);

    // On phones the mode switch is the only navigation that fits.
    @include media-down($md) {
      display: none;
    }
  }

  @include media-down($md) {
    &__inner {
      justify-content: space-between;
    }
  }
}
</style>
