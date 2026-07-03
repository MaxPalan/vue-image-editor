<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useImageEditorStore, type CropMode } from '@/stores/imageEditor'
import type { CropAspectRatioPreset } from '@/types/imageEditor'
import { CROP_ASPECT_RATIO_PRESETS, getCropAspectRatioDisplayLabel } from '@/types/imageEditor'

defineProps<{
  open: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const imageStore = useImageEditorStore()
const {
  hasImage,
  cropMode,
  isCropping,
  cropAspectRatioPreset,
  cropAspectRatioRotated,
  appliedCrop,
} = storeToRefs(imageStore)

function onCropModeChange(value: CropMode | null) {
  void imageStore.setCropMode(value)
}
</script>

<template>
  <section class="controls-section">
    <button
      type="button"
      class="controls-section__toggle"
      :disabled="disabled"
      @click="emit('toggle')"
    >
      <span
        class="controls-section__label"
        :class="{ 'controls-section__label--disabled': disabled }"
      >
        <v-icon icon="mdi-crop" size="16" />
        <span>Transform</span>
      </span>
      <v-icon
        icon="mdi-chevron-down"
        size="18"
        class="controls-section__chevron"
        :class="{ 'controls-section__chevron--open': open }"
      />
    </button>

    <v-expand-transition>
      <div v-show="open" class="controls-section__content">
        <v-divider class="controls-section__divider" />

        <div class="editor-btn-stack">
          <v-btn-toggle
            :model-value="cropMode"
            variant="flat"
            class="editor-btn-toggle crop-mode-toggle"
            :disabled="!hasImage || isCropping"
            @update:model-value="onCropModeChange($event as CropMode | null)"
          >
            <v-btn value="free" class="crop-mode-toggle__btn">Free Crop</v-btn>
            <v-btn value="aspect-ratio" class="crop-mode-toggle__btn">Aspect Ratio</v-btn>
          </v-btn-toggle>

          <div v-if="isCropping && cropMode === 'aspect-ratio'" class="aspect-ratio-presets">
            <v-btn
              variant="outlined"
              size="small"
              density="compact"
              class="aspect-ratio-presets__rotate-btn editor-btn"
              :disabled="cropAspectRatioPreset === '1:1'"
              @click="imageStore.toggleCropAspectRatioRotation()"
            >
              <v-icon icon="mdi-rotate-right" size="16" />
              Rotate
            </v-btn>

            <v-chip-group
              :model-value="cropAspectRatioPreset"
              mandatory
              class="aspect-ratio-presets__group"
              @update:model-value="imageStore.setCropAspectRatioPreset($event as CropAspectRatioPreset)"
            >
              <v-chip
                v-for="preset in CROP_ASPECT_RATIO_PRESETS"
                :key="preset.label"
                :value="preset.label"
                variant="outlined"
                filter
                size="small"
                density="compact"
                class="aspect-ratio-presets__chip"
              >
                {{ getCropAspectRatioDisplayLabel(preset.label, cropAspectRatioRotated) }}
              </v-chip>
            </v-chip-group>
          </div>

          <div v-if="isCropping" class="editor-btn-group editor-btn-group--stack">
            <v-btn
              color="primary"
              class="editor-btn editor-btn--block"
              @click="imageStore.applyCrop()"
            >
              Apply crop
            </v-btn>
            <v-btn
              variant="outlined"
              class="editor-btn editor-btn--block"
              @click="imageStore.cancelCrop()"
            >
              Cancel
            </v-btn>
          </div>

          <v-btn
            variant="outlined"
            class="editor-btn editor-btn--block"
            :disabled="!appliedCrop || isCropping"
            @click="imageStore.resetCrop()"
          >
            Reset crop
          </v-btn>
        </div>
      </div>
    </v-expand-transition>
  </section>
</template>

<style scoped>
@import '../image-controls-section.css';

.crop-mode-toggle {
  width: 100%;
}

.crop-mode-toggle__btn {
  flex: 1;
}

.aspect-ratio-presets {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
}

.aspect-ratio-presets__rotate-btn {
  flex: 0 0 auto;
  min-width: 0;
  height: 32px;
  padding-inline: 8px !important;
  font-size: 0.75rem;
  letter-spacing: normal;
  text-transform: none;
}

.aspect-ratio-presets__group {
  flex: 1 1 0;
  min-width: 0;
  overflow: visible !important;
}

.aspect-ratio-presets__group :deep(.v-slide-group),
.aspect-ratio-presets__group :deep(.v-slide-group__container),
.aspect-ratio-presets__group :deep(.v-slide-group__content) {
  overflow: visible !important;
}

.aspect-ratio-presets__group :deep(.v-chip-group__content) {
  display: flex;
  flex-wrap: nowrap;
  gap: 6px;
  width: 100%;
  overflow: visible;
}

.aspect-ratio-presets__chip {
  flex: 1 1 0;
  justify-content: center;
  min-width: 0;
  max-width: none;
  border-color: var(--app-border-color);
  font-size: 0.75rem;
  font-weight: 600;
}

.aspect-ratio-presets__chip :deep(.v-chip__content) {
  padding-inline: 6px;
}
</style>
