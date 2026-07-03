<script setup lang="ts">
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'
import ImageControlsHeader from './components/ImageControlsHeader.vue'
import ImageControlsTransform from './components/ImageControlsTransform.vue'
import ImageControlsAdjustments from './components/ImageControlsAdjustments.vue'
import ImageControlsColorFilters from './components/ImageControlsColorFilters.vue'
import ImageControlsFooter from './components/ImageControlsFooter.vue'

const imageStore = useImageEditorStore()
const { hasImage } = storeToRefs(imageStore)

type ControlSection = 'transform' | 'adjustments' | 'filters'

const openSection = ref<ControlSection | null>(null)

function toggleSection(section: ControlSection) {
  if (!hasImage.value) {
    return
  }

  openSection.value = openSection.value === section ? null : section
}

function isSectionOpen(section: ControlSection) {
  return openSection.value === section
}

watch(hasImage, (loaded) => {
  if (!loaded) {
    openSection.value = null
  }
})
</script>

<template>
  <div class="image-controls-shell">
    <v-card flat class="image-controls">
      <ImageControlsHeader />

      <v-divider class="image-controls__divider" />

      <div class="image-controls__body">
        <ImageControlsTransform
          :open="isSectionOpen('transform')"
          :disabled="!hasImage"
          @toggle="toggleSection('transform')"
        />

        <ImageControlsAdjustments
          :open="isSectionOpen('adjustments')"
          :disabled="!hasImage"
          @toggle="toggleSection('adjustments')"
        />

        <ImageControlsColorFilters
          :open="isSectionOpen('filters')"
          :disabled="!hasImage"
          @toggle="toggleSection('filters')"
        />
      </div>

      <ImageControlsFooter />
    </v-card>

    <p v-if="!hasImage" class="image-controls__awaiting-label">Awaiting image source...</p>
  </div>
</template>

<style scoped>
.image-controls-shell {
  width: 100%;
}

.image-controls__awaiting-label {
  margin-top: 10px;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.image-controls {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  overflow: hidden;
  background-color: var(--app-surface);
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease;
}

.image-controls__divider {
  opacity: 1;
  color: var(--app-border-color);
}

.image-controls__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
}
</style>
