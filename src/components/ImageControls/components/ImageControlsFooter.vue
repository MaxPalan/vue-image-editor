<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useImageEditorStore } from '@/stores/imageEditor'

const imageStore = useImageEditorStore()
const { hasImage, hasEdits, isCropping } = storeToRefs(imageStore)

const footerActionsDisabled = computed(
  () => !hasImage.value || !hasEdits.value || isCropping.value,
)
</script>

<template>
  <footer class="image-controls__footer">
    <v-divider class="image-controls__footer-divider" />

    <div class="image-controls__footer-actions">
      <div class="image-controls__footer-export-row">
        <v-btn
          color="primary"
          rounded="lg"
          class="image-controls__footer-btn"
          :disabled="footerActionsDisabled"
          @click="imageStore.exportPreparedImage()"
        >
          <v-icon icon="mdi-tray-arrow-down" start />
          Export Prepared Image
        </v-btn>

        <v-btn
          color="primary"
          rounded="lg"
          class="image-controls__footer-btn"
          :disabled="footerActionsDisabled"
          @click="imageStore.exportOperationsJson()"
        >
          <v-icon icon="mdi-code-json" start />
          Export JSON
        </v-btn>
      </div>

      <v-btn
        variant="outlined"
        block
        rounded="lg"
        class="image-controls__footer-btn"
        :disabled="footerActionsDisabled"
        @click="imageStore.resetAllAdjustments()"
      >
        <v-icon icon="mdi-restore" start />
        Reset All Adjustments
      </v-btn>
    </div>
  </footer>
</template>

<style scoped>
.image-controls__footer {
  margin-top: auto;
}

.image-controls__footer-divider {
  opacity: 1;
  color: var(--app-border-color);
}

.image-controls__footer-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}

.image-controls__footer-export-row {
  display: flex;
  gap: 12px;
  width: 100%;
}

.image-controls__footer-export-row .image-controls__footer-btn {
  flex: 1 1 0;
  min-width: 0;
}

.image-controls__footer-btn {
  text-transform: none;
  letter-spacing: normal;
  font-weight: 600;
}
</style>
