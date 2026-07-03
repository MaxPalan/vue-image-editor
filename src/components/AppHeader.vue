<script setup lang="ts">
import { useAppTheme } from '@/composables/useAppTheme'

const { themeName } = useAppTheme()
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner px-4">
      <div class="app-header__brand d-flex align-center ga-3">
        <v-avatar color="primary" size="36">
          <v-icon icon="mdi-image-edit-outline" color="white" size="20" />
        </v-avatar>

        <span class="text-h6 font-weight-bold">Image Editor</span>

        <v-divider vertical thickness="2" class="header-divider" />

        <span class="text-body-2 text-medium-emphasis">Professional Print Prep</span>
      </div>

      <v-btn-toggle
        v-model="themeName"
        mandatory
        class="theme-switch"
        aria-label="Theme"
      >
        <v-btn value="light" aria-label="Light theme">
          <v-icon icon="mdi-weather-sunny" size="20" />
        </v-btn>
        <v-btn value="dark" aria-label="Dark theme">
          <v-icon icon="mdi-weather-night" size="20" />
        </v-btn>
      </v-btn-toggle>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  flex-shrink: 0;
  padding-block: 12px;
  background-color: var(--app-bg);
  border-bottom: 1px solid var(--app-border-color);
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease;
}

.app-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.app-header__brand {
  min-width: 0;
}

.header-divider {
  align-self: stretch;
  height: auto;
  margin-block: 4px;
  opacity: 1;
  color: var(--app-divider-color);
}

.theme-switch.v-btn-toggle {
  flex-shrink: 0;
  height: 36px;
  border: 1px solid var(--app-border-color);
  border-radius: 8px;
  overflow: hidden;
  background-color: var(--app-surface-muted);
  box-shadow: none;
}

.theme-switch.v-btn-toggle .v-btn {
  min-width: 44px;
  height: 34px;
  padding-inline: 12px;
  border: none !important;
  border-radius: 0 !important;
  color: var(--app-text-secondary);
  background-color: transparent;
  opacity: 1;
}

.theme-switch.v-btn-toggle .v-btn + .v-btn {
  border-inline-start: 1px solid var(--app-border-color) !important;
}

.theme-switch.v-btn-toggle .v-btn.v-btn--active {
  color: rgb(var(--v-theme-primary));
  background-color: rgba(var(--v-theme-primary), 0.12);
}

.theme-switch.v-btn-toggle .v-btn:hover:not(.v-btn--disabled):not(.v-btn--active) {
  background-color: var(--app-hover-overlay);
}
</style>
