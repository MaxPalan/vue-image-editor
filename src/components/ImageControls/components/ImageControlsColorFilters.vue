<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'
import type { ColorFilter } from '@/types/imageEditor'

defineProps<{
  open: boolean
  disabled: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const imageStore = useImageEditorStore()
const { hasImage, isCropping, colorFilter, hasActiveFilter } = storeToRefs(imageStore)

const filtersDisabled = computed(() => !hasImage.value || isCropping.value)

const colorFilterOptions: { label: string; value: ColorFilter }[] = [
  { label: 'None', value: 'none' },
  { label: 'Grayscale', value: 'grayscale' },
  { label: 'Sepia', value: 'sepia' },
  { label: 'Vivid', value: 'vivid' },
  { label: 'Cool', value: 'cool' },
]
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
        <v-icon icon="mdi-palette-outline" size="16" />
        <span>Color Filters</span>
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
            :model-value="colorFilter"
            variant="flat"
            mandatory
            class="editor-btn-toggle color-filter-toggle"
            :disabled="filtersDisabled"
            @update:model-value="imageStore.setColorFilter($event as ColorFilter)"
          >
            <v-btn
              v-for="option in colorFilterOptions"
              :key="option.value"
              :value="option.value"
              class="color-filter-toggle__btn"
            >
              {{ option.label }}
            </v-btn>
          </v-btn-toggle>

          <v-btn
            variant="outlined"
            class="editor-btn editor-btn--block"
            :disabled="!hasActiveFilter || isCropping"
            @click="imageStore.resetColorFilter()"
          >
            Reset filters
          </v-btn>
        </div>
      </div>
    </v-expand-transition>
  </section>
</template>

<style scoped>
@import '../image-controls-section.css';

.color-filter-toggle {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  height: auto;
}

.color-filter-toggle__btn {
  flex: 1 1 calc(50% - (var(--editor-btn-gap) / 2));
  min-width: 96px;
}
</style>
