<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'
import { parseOperationsJsonFile } from '@/utils/importOperationsJson'

const imageStore = useImageEditorStore()
const { hasImage, fileName, fileSizeLabel, isCropping } = storeToRefs(imageStore)

const jsonInputRef = ref<HTMLInputElement | null>(null)
const importJsonError = ref<string | null>(null)

const jsonImportDisabled = computed(() => !hasImage.value || isCropping.value)

watch(hasImage, (loaded) => {
  if (!loaded) {
    importJsonError.value = null
  }
})

function openJsonPicker() {
  if (jsonImportDisabled.value) {
    return
  }

  importJsonError.value = null
  jsonInputRef.value?.click()
}

async function onJsonSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null

  const result = await parseOperationsJsonFile(file)
  input.value = ''

  if (!result.valid) {
    importJsonError.value = result.error
    return
  }

  importJsonError.value = null
  await imageStore.importOperationsFromJson(result.document)
}
</script>

<template>
  <div v-if="!hasImage" class="image-controls__header">
    <h2 class="image-controls__title">Editor Controls</h2>
    <p class="image-controls__subtitle">Upload an image to start editing</p>
  </div>

  <div v-else class="image-controls__header">
    <div class="image-controls__header-top">
      <div class="d-flex align-center ga-2">
        <v-icon icon="mdi-file-image-outline" size="20" color="primary" />
        <span class="image-controls__title">Image Controls</span>
      </div>

      <div class="image-controls__json-import">
        <v-btn
          variant="outlined"
          size="small"
          class="image-controls__json-import-btn"
          :disabled="jsonImportDisabled"
          @click="openJsonPicker"
        >
          <v-icon icon="mdi-file-upload-outline" start />
          Import JSON
        </v-btn>

        <p v-if="importJsonError" class="image-controls__json-import-error">
          {{ importJsonError }}
        </p>

        <input
          ref="jsonInputRef"
          type="file"
          accept="application/json,.json"
          hidden
          @change="onJsonSelected"
        />
      </div>
    </div>

    <p class="image-controls__section-label">Source Image</p>

    <div class="source-image-card">
      <div class="source-image-card__row">
        <span class="source-image-card__label">Name</span>
        <span class="source-image-card__value" :title="fileName">{{ fileName }}</span>
      </div>
      <div class="source-image-card__row">
        <span class="source-image-card__label">Size</span>
        <span class="source-image-card__value">{{ fileSizeLabel }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.image-controls__header {
  padding: 20px 20px 16px;
}

.image-controls__header-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.image-controls__json-import {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
}

.image-controls__json-import-btn {
  text-transform: none;
  letter-spacing: normal;
  font-weight: 600;
}

.image-controls__json-import-error {
  margin-top: 6px;
  max-width: 220px;
  font-size: 0.75rem;
  line-height: 1.4;
  text-align: right;
  color: rgb(var(--v-theme-error));
}

.image-controls__title {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--app-text-primary);
}

.image-controls__subtitle {
  margin-top: 4px;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.image-controls__section-label {
  margin-top: 20px;
  margin-bottom: 10px;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.source-image-card {
  padding: 4px 16px;
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  background-color: var(--app-surface);
}

.source-image-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
}

.source-image-card__row:not(:last-child) {
  border-bottom: 1px solid var(--app-border-subtle);
}

.source-image-card__label {
  flex-shrink: 0;
  font-size: 0.875rem;
  color: var(--app-text-secondary);
}

.source-image-card__value {
  min-width: 0;
  font-size: 0.875rem;
  font-weight: 500;
  text-align: right;
  color: var(--app-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
