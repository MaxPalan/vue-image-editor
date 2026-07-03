<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import ImageCropper from './ImageCropper.vue'
import { useImageEditorStore } from '@/stores/imageEditor'
import { getFileFromDropEvent, validateImageFile } from '@/utils/validateImageFile'
import type { CropperHandle } from '@/types/imageEditor'

const imageStore = useImageEditorStore()
const {
  hasImage,
  fileName,
  originalUrl,
  editedPreviewUrl,
  previewMode,
  canTogglePreview,
  cropMode,
  appliedCrop,
  isCropping,
  cropSourceUrl,
  cropAspectRatio,
  previewFilterStyle,
} = storeToRefs(imageStore)

const displayUrl = computed(() => {
  if (!originalUrl.value) {
    return ''
  }

  if (previewMode.value === 'original' && canTogglePreview.value) {
    return originalUrl.value
  }

  return editedPreviewUrl.value ?? originalUrl.value
})

const showPreviewFilters = computed(
  () => !(previewMode.value === 'original' && canTogglePreview.value),
)

const previewImageStyle = computed(() =>
  showPreviewFilters.value ? previewFilterStyle.value : undefined,
)

const fileInputRef = ref<HTMLInputElement | null>(null)
const validationError = ref<string | null>(null)

function onCropperReady(handle: CropperHandle) {
  imageStore.registerCropper(handle)
}

watch(isCropping, (active) => {
  if (!active) {
    imageStore.registerCropper(null)
  }
})

onBeforeUnmount(() => {
  imageStore.registerCropper(null)
})

function openFilePicker() {
  fileInputRef.value?.click()
}

function handleFile(file: File | null) {
  const result = validateImageFile(file)

  if (!result.valid) {
    validationError.value = result.error
    return
  }

  validationError.value = null
  imageStore.loadOriginal(result.file)
}

function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null

  handleFile(file)
  input.value = ''
}

function onDrop(event: DragEvent) {
  handleFile(getFileFromDropEvent(event))
}
</script>

<template>
  <div v-if="!hasImage" class="upload-zone" @dragover.prevent @drop.prevent="onDrop">
    <div class="upload-zone__icon">
      <v-icon icon="mdi-upload" size="28" color="primary" />
    </div>

    <p class="upload-zone__title">Drop image here</p>

    <p class="upload-zone__hint">
      Support for professional formats including
      <strong>TIFF, PNG, and JPEG.</strong>
      Max file size 50MB.
    </p>

    <div v-if="validationError" class="upload-zone__error" role="alert">
      <v-icon icon="mdi-alert-circle" size="22" class="upload-zone__error-icon" />
      <span class="upload-zone__error-text">{{ validationError }}</span>
    </div>

    <v-btn color="primary" prepend-icon="mdi-plus" @click="openFilePicker">
      Select from computer
    </v-btn>

    <input
      ref="fileInputRef"
      type="file"
      accept="image/png,image/jpeg,image/tiff,image/webp,.png,.jpg,.jpeg,.tif,.tiff,.webp"
      hidden
      @change="onFileSelected"
    />
  </div>

  <div v-else class="preview-content">
    <ImageCropper
      v-if="isCropping && cropSourceUrl"
      :key="cropMode ?? 'crop'"
      class="preview-content__cropper"
      :src="cropSourceUrl"
      :alt="fileName"
      :aspect-ratio="cropAspectRatio"
      :initial-data="appliedCrop"
      @ready="onCropperReady"
    />

    <div v-else-if="isCropping" class="preview-content__loading">
      <v-progress-circular indeterminate color="primary" />
    </div>

    <img
      v-else
      :src="displayUrl"
      :alt="fileName"
      :style="previewImageStyle"
      class="preview-content__image"
    />
  </div>
</template>

<style scoped>
.upload-zone {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px 24px;
  text-align: center;
  border: 2px dashed var(--app-border-color);
  border-radius: 12px;
}

.upload-zone__icon {
  display: flex;
  width: 64px;
  height: 64px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: rgba(var(--v-theme-primary), 0.12);
}

.upload-zone__title {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--app-text-primary);
}

.upload-zone__hint {
  max-width: 420px;
  margin-bottom: 4px;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.upload-zone__hint strong {
  font-weight: 700;
  color: var(--app-text-emphasis);
}

.upload-zone__error {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 420px;
  padding: 10px 14px;
  border-radius: 8px;
  text-align: start;
  background-color: rgba(var(--v-theme-error), 0.12);
  color: rgb(var(--v-theme-error));
}

.upload-zone__error-icon {
  flex-shrink: 0;
  color: rgb(var(--v-theme-error));
}

.upload-zone__error-text {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 0.875rem;
  line-height: 1.4;
}

.preview-content {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  align-items: stretch;
  justify-content: center;
  padding: 16px;
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  background-color: var(--app-surface-muted);
}

.preview-content__image {
  align-self: center;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.preview-content__loading {
  display: flex;
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
  align-items: center;
  justify-content: center;
}

.preview-content__cropper {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
}
</style>
