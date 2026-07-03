<script setup lang="ts">
import ImagePreviewHeader from './components/ImagePreviewHeader.vue'
import ImagePreviewContent from './components/ImagePreviewContent.vue'
import ImagePreviewFooter from './components/ImagePreviewFooter.vue'
</script>

<template>
  <v-card flat class="image-preview">
    <ImagePreviewHeader />

    <v-divider class="image-preview__divider" />

    <div class="image-preview__body">
      <ImagePreviewContent />
    </div>

    <v-divider class="image-preview__divider" />

    <ImagePreviewFooter />
  </v-card>
</template>

<style scoped>
.image-preview {
  display: flex;
  flex-direction: column;
  height: var(--app-preview-height);
  max-height: var(--app-preview-height);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  overflow: hidden;
  background-color: var(--app-surface);
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease;
}

.image-preview__divider {
  opacity: 1;
  color: var(--app-border-color);
}

.image-preview__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  padding: 32px;
}
</style>
