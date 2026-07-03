<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'

const imageStore = useImageEditorStore()
const { previewMode, canTogglePreview } = storeToRefs(imageStore)
</script>

<template>
  <footer class="image-preview__footer">
    <v-btn-toggle
      :model-value="previewMode"
      mandatory
      variant="flat"
      class="editor-btn-toggle preview-toggle"
      :disabled="!canTogglePreview"
      @update:model-value="imageStore.setPreviewMode($event as 'edited' | 'original')"
    >
      <v-btn value="edited" class="preview-toggle__btn">Edited</v-btn>
      <v-btn value="original" class="preview-toggle__btn">Original</v-btn>
    </v-btn-toggle>
  </footer>
</template>

<style scoped>
.image-preview__footer {
  display: flex;
  flex-shrink: 0;
  justify-content: center;
  padding: 20px 32px 24px;
  background-color: var(--app-surface-muted);
}

.preview-toggle {
  max-width: 100%;
}

.preview-toggle__btn {
  min-width: 112px;
}
</style>
