<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import ImagePreview from '@/components/ImagePreview/ImagePreview.vue'
import ImageControls from '@/components/ImageControls/ImageControls.vue'
</script>

<template>
  <v-app class="app d-flex flex-column">
    <AppHeader />
    <main class="app-main">
      <v-row class="app-main__row">
        <v-col cols="12" md="8">
          <ImagePreview />
        </v-col>
        <v-col cols="12" md="4">
          <ImageControls />
        </v-col>
      </v-row>
    </main>
  </v-app>
</template>

<style scoped>
.app {
  --app-main-padding-block: 40px;
  --app-header-estimate: 61px;
  --app-preview-height: calc(
    100dvh - var(--app-header-estimate) - (var(--app-main-padding-block) * 2)
  );

  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background-color: var(--app-bg);
  transition: background-color 0.25s ease;
}

.app-main {
  flex: 1 0 auto;
  background-color: var(--app-bg);
  padding: var(--app-main-padding-block);
  transition: background-color 0.25s ease;
}

.app-main__row {
  align-items: flex-start;
}
</style>
