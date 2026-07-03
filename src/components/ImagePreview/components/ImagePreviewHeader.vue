<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'

const imageStore = useImageEditorStore()
const { hasImage, fileName, hasEdits } = storeToRefs(imageStore)

const deleteDialogOpen = ref(false)

function requestRemoveImage() {
  if (!hasImage.value) {
    return
  }

  if (hasEdits.value) {
    deleteDialogOpen.value = true
    return
  }

  imageStore.clearOriginal()
}

function confirmRemoveImage() {
  deleteDialogOpen.value = false
  imageStore.clearOriginal()
}

function cancelRemoveImage() {
  deleteDialogOpen.value = false
}
</script>

<template>
  <div class="image-preview__header">
    <div class="d-flex align-center ga-2">
      <v-icon icon="mdi-image-outline" size="20" color="grey-darken-2" />
      <span class="text-subtitle-1 font-weight-bold">Image Preview</span>
    </div>

    <div class="image-preview__header-actions">
      <v-btn
        v-if="hasImage"
        icon
        variant="text"
        density="comfortable"
        color="error"
        class="image-preview__delete-btn"
        aria-label="Remove image"
        @click="requestRemoveImage"
      >
        <v-icon icon="mdi-delete-outline" size="20" />
      </v-btn>

      <v-chip variant="outlined" size="small" class="status-chip">
        {{ hasImage ? fileName : 'No image selected' }}
      </v-chip>
    </div>
  </div>

  <v-dialog v-model="deleteDialogOpen" max-width="440">
    <v-card rounded="lg">
      <v-card-title class="delete-dialog__title">Remove edited image?</v-card-title>

      <v-card-text class="delete-dialog__text">
        This image has unsaved edits. Removing it will discard all crop, adjustments, and
        filter changes.
      </v-card-text>

      <v-card-actions class="delete-dialog__actions">
        <v-btn variant="text" @click="cancelRemoveImage">Cancel</v-btn>
        <v-btn color="error" variant="flat" @click="confirmRemoveImage">Remove image</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.image-preview__header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
}

.image-preview__header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.image-preview__delete-btn {
  flex-shrink: 0;
}

.status-chip {
  color: var(--app-text-secondary);
  border-color: var(--app-border-color);
}

.delete-dialog__title {
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.4;
}

.delete-dialog__text {
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.delete-dialog__actions {
  padding: 8px 16px 16px;
}
</style>
