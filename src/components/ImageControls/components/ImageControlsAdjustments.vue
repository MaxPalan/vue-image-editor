<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'

defineProps<{
  open: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const imageStore = useImageEditorStore()
const { hasImage, isCropping, adjustments, hasAdjustments } = storeToRefs(imageStore)

const adjustmentsDisabled = computed(() => !hasImage.value || isCropping.value)

function formatAdjustmentValue(value: number) {
  return `${value > 0 ? '+' : ''}${value}%`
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
        <v-icon icon="mdi-tune-vertical" size="16" />
        <span>Adjustments</span>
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

        <div class="adjustment-list">
          <div class="adjustment-item">
            <div class="adjustment-item__header">
              <span class="adjustment-item__label">Brightness</span>
              <span class="adjustment-item__value">
                {{ formatAdjustmentValue(adjustments.brightness) }}
              </span>
            </div>
            <v-slider
              v-model="adjustments.brightness"
              :disabled="adjustmentsDisabled"
              min="-100"
              max="100"
              step="1"
              color="primary"
              track-color="primary"
              track-fill-color="primary"
              hide-details
            />
          </div>

          <div class="adjustment-item">
            <div class="adjustment-item__header">
              <span class="adjustment-item__label">Contrast</span>
              <span class="adjustment-item__value">
                {{ formatAdjustmentValue(adjustments.contrast) }}
              </span>
            </div>
            <v-slider
              v-model="adjustments.contrast"
              :disabled="adjustmentsDisabled"
              min="-100"
              max="100"
              step="1"
              color="primary"
              track-color="primary"
              track-fill-color="primary"
              hide-details
            />
          </div>

          <div class="adjustment-item">
            <div class="adjustment-item__header">
              <span class="adjustment-item__label">Saturation</span>
              <span class="adjustment-item__value">
                {{ formatAdjustmentValue(adjustments.saturation) }}
              </span>
            </div>
            <v-slider
              v-model="adjustments.saturation"
              :disabled="adjustmentsDisabled"
              min="-100"
              max="100"
              step="1"
              color="primary"
              track-color="primary"
              track-fill-color="primary"
              hide-details
            />
          </div>
        </div>

        <v-btn
          variant="outlined"
          class="editor-btn editor-btn--block"
          :disabled="!hasAdjustments"
          @click="imageStore.resetAdjustments()"
        >
          Reset adjustments
        </v-btn>
      </div>
    </v-expand-transition>
  </section>
</template>

<style scoped>
@import '../image-controls-section.css';

.adjustment-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: var(--editor-btn-gap);
}

.adjustment-item__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.adjustment-item__label {
  font-size: 0.875rem;
  color: var(--app-text-secondary);
}

.adjustment-item__value {
  font-size: 0.875rem;
  color: var(--app-text-muted);
}

.adjustment-item :deep(.v-slider.v-input--disabled) {
  opacity: 0.55;
}
</style>
