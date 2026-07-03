import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type {
  ColorFilter,
  CropAspectRatioPreset,
  CropData,
  CropperHandle,
  ImageAdjustments,
  ImageEditExportDocument,
} from '@/types/imageEditor'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_COLOR_FILTER,
  DEFAULT_CROP_ASPECT_RATIO_PRESET,
  getCropAspectRatioValue,
} from '@/types/imageEditor'
import {
  buildPreviewFilter,
  downloadPreparedImage,
  renderAdjustedImageUrl,
  renderCroppedImageUrl,
  renderPreparedImageBlob,
} from '@/utils/renderAdjustedImage'
import {
  buildImageEditExportDocument,
  downloadOperationsJson,
} from '@/utils/exportOperationsJson'
import {
  clearEditorSession,
  loadEditorSession,
  saveEditorSession,
} from '@/utils/persistEditorSession'

const PERSIST_DEBOUNCE_MS = 400

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export type PreviewMode = 'edited' | 'original'
export type CropMode = 'free' | 'aspect-ratio'
export type { ColorFilter, CropAspectRatioPreset } from '@/types/imageEditor'

export const useImageEditorStore = defineStore('imageEditor', () => {
  const originalFile = ref<File | null>(null)
  const originalUrl = ref<string | null>(null)
  const editedPreviewUrl = ref<string | null>(null)
  const previewMode = ref<PreviewMode>('edited')
  const cropMode = ref<CropMode | null>(null)
  const appliedCrop = ref<CropData | null>(null)
  const cropperHandle = ref<CropperHandle | null>(null)
  const adjustments = ref<ImageAdjustments>({ ...DEFAULT_ADJUSTMENTS })
  const colorFilter = ref<ColorFilter>(DEFAULT_COLOR_FILTER)
  const cropSourceUrl = ref<string | null>(null)
  const cropAspectRatioPreset = ref<CropAspectRatioPreset>(DEFAULT_CROP_ASPECT_RATIO_PRESET)
  const cropAspectRatioRotated = ref(false)

  let persistEnabled = false
  let isRestoringSession = false
  let persistTimer: ReturnType<typeof setTimeout> | null = null

  const hasImage = computed(() => originalFile.value !== null)
  const fileName = computed(() => originalFile.value?.name ?? '')
  const fileSizeLabel = computed(() =>
    originalFile.value ? formatFileSize(originalFile.value.size) : '',
  )
  const isCropping = computed(() => cropMode.value !== null)
  const cropAspectRatio = computed(() => {
    if (cropMode.value !== 'aspect-ratio') {
      return undefined
    }

    return getCropAspectRatioValue(cropAspectRatioPreset.value, cropAspectRatioRotated.value)
  })
  const hasAdjustments = computed(
    () =>
      adjustments.value.brightness !== 0 ||
      adjustments.value.contrast !== 0 ||
      adjustments.value.saturation !== 0,
  )
  const hasActiveFilter = computed(() => colorFilter.value !== 'none')
  const hasEdits = computed(
    () => appliedCrop.value !== null || hasAdjustments.value || hasActiveFilter.value,
  )
  const canTogglePreview = computed(() => hasImage.value && hasEdits.value)
  const previewFilterStyle = computed(() => ({
    filter: buildPreviewFilter(adjustments.value, colorFilter.value),
  }))
  const hasPreviewEffects = computed(
    () => hasAdjustments.value || hasActiveFilter.value,
  )

  function getCropBaseUrl() {
    return originalUrl.value
  }

  function revokeCropSourceUrl() {
    if (!cropSourceUrl.value) {
      return
    }

    const isPersistentUrl =
      cropSourceUrl.value === originalUrl.value ||
      cropSourceUrl.value === editedPreviewUrl.value

    if (!isPersistentUrl) {
      URL.revokeObjectURL(cropSourceUrl.value)
    }

    cropSourceUrl.value = null
  }

  async function prepareCropSource() {
    revokeCropSourceUrl()

    const baseUrl = getCropBaseUrl()
    if (!baseUrl) {
      return
    }

    if (!hasPreviewEffects.value) {
      cropSourceUrl.value = baseUrl
      return
    }

    cropSourceUrl.value = await renderAdjustedImageUrl(
      baseUrl,
      adjustments.value,
      colorFilter.value,
    )
  }

  function revokeEditedPreviewUrl() {
    if (editedPreviewUrl.value) {
      URL.revokeObjectURL(editedPreviewUrl.value)
      editedPreviewUrl.value = null
    }
  }

  function resetEditorState() {
    previewMode.value = 'edited'
    cropMode.value = null
    appliedCrop.value = null
    cropperHandle.value = null
    adjustments.value = { ...DEFAULT_ADJUSTMENTS }
    colorFilter.value = DEFAULT_COLOR_FILTER
    cropAspectRatioPreset.value = DEFAULT_CROP_ASPECT_RATIO_PRESET
    cropAspectRatioRotated.value = false
    revokeCropSourceUrl()
    revokeEditedPreviewUrl()
  }

  function revokeOriginalUrl() {
    if (originalUrl.value) {
      URL.revokeObjectURL(originalUrl.value)
      originalUrl.value = null
    }
  }

  function schedulePersist() {
    if (!persistEnabled || isRestoringSession) {
      return
    }

    if (persistTimer) {
      clearTimeout(persistTimer)
    }

    persistTimer = setTimeout(() => {
      void flushPersist()
    }, PERSIST_DEBOUNCE_MS)
  }

  async function flushPersist() {
    if (isRestoringSession) {
      return
    }

    if (!originalFile.value) {
      await clearEditorSession()
      return
    }

    await saveEditorSession({
      version: 1,
      fileName: originalFile.value.name,
      fileType: originalFile.value.type,
      fileLastModified: originalFile.value.lastModified,
      imageBlob: originalFile.value,
      previewMode: previewMode.value,
      appliedCrop: appliedCrop.value ? { ...appliedCrop.value } : null,
      adjustments: { ...adjustments.value },
      colorFilter: colorFilter.value,
    })
  }

  async function restoreSession() {
    isRestoringSession = true

    try {
      const saved = await loadEditorSession()

      if (!saved?.imageBlob) {
        return
      }

      const file = new File([saved.imageBlob], saved.fileName, {
        type: saved.fileType,
        lastModified: saved.fileLastModified,
      })

      revokeOriginalUrl()
      revokeCropSourceUrl()
      revokeEditedPreviewUrl()

      originalFile.value = file
      originalUrl.value = URL.createObjectURL(file)
      previewMode.value = saved.previewMode
      cropMode.value = null
      cropperHandle.value = null
      appliedCrop.value = saved.appliedCrop ? { ...saved.appliedCrop } : null
      adjustments.value = { ...saved.adjustments }
      colorFilter.value = saved.colorFilter
      cropAspectRatioPreset.value = DEFAULT_CROP_ASPECT_RATIO_PRESET
      cropAspectRatioRotated.value = false

      if (appliedCrop.value && originalUrl.value) {
        editedPreviewUrl.value = await renderCroppedImageUrl(
          originalUrl.value,
          appliedCrop.value,
        )
      }
    } catch (error) {
      console.error('Failed to restore editor session', error)
      await clearEditorSession()
    } finally {
      isRestoringSession = false
      persistEnabled = true
    }
  }

  function loadOriginal(file: File) {
    revokeOriginalUrl()
    originalFile.value = file
    originalUrl.value = URL.createObjectURL(file)
    resetEditorState()
    void flushPersist()
  }

  function clearOriginal() {
    revokeOriginalUrl()
    originalFile.value = null
    resetEditorState()
    void flushPersist()
  }

  function setPreviewMode(mode: PreviewMode) {
    if (!canTogglePreview.value) {
      return
    }

    previewMode.value = mode
  }

  async function setCropMode(mode: CropMode | null) {
    if (!hasImage.value) {
      return
    }

    if (!mode) {
      cancelCrop()
      return
    }

    if (mode === 'aspect-ratio') {
      cropAspectRatioPreset.value = DEFAULT_CROP_ASPECT_RATIO_PRESET
      cropAspectRatioRotated.value = false
    }

    await prepareCropSource()
    cropMode.value = mode
  }

  function applyCurrentAspectRatioToCropper() {
    if (cropMode.value !== 'aspect-ratio') {
      return
    }

    cropperHandle.value?.setAspectRatio(
      getCropAspectRatioValue(cropAspectRatioPreset.value, cropAspectRatioRotated.value),
    )
  }

  function setCropAspectRatioPreset(preset: CropAspectRatioPreset) {
    if (cropMode.value !== 'aspect-ratio') {
      return
    }

    cropAspectRatioPreset.value = preset
    cropAspectRatioRotated.value = false
    applyCurrentAspectRatioToCropper()
  }

  function toggleCropAspectRatioRotation() {
    if (cropMode.value !== 'aspect-ratio' || cropAspectRatioPreset.value === '1:1') {
      return
    }

    cropAspectRatioRotated.value = !cropAspectRatioRotated.value
    applyCurrentAspectRatioToCropper()
  }

  function registerCropper(handle: CropperHandle | null) {
    cropperHandle.value = handle
  }

  async function applyCrop() {
    if (!cropperHandle.value || !originalUrl.value) {
      return
    }

    const cropData = cropperHandle.value.getData(true)

    appliedCrop.value = {
      x: cropData.x,
      y: cropData.y,
      width: cropData.width,
      height: cropData.height,
    }

    revokeEditedPreviewUrl()
    editedPreviewUrl.value = await renderCroppedImageUrl(originalUrl.value, appliedCrop.value)

    cropMode.value = null
    cropperHandle.value = null
    revokeCropSourceUrl()
    previewMode.value = 'edited'
  }

  function cancelCrop() {
    cropMode.value = null
    cropperHandle.value = null
    revokeCropSourceUrl()
  }

  function resetCrop() {
    appliedCrop.value = null
    revokeEditedPreviewUrl()
    previewMode.value = 'edited'
  }

  function setAdjustment(key: keyof ImageAdjustments, value: number) {
    adjustments.value[key] = value
  }

  function resetAdjustments() {
    adjustments.value = { ...DEFAULT_ADJUSTMENTS }
  }

  function setColorFilter(filter: ColorFilter) {
    if (!hasImage.value) {
      return
    }

    colorFilter.value = filter
  }

  function resetColorFilter() {
    colorFilter.value = DEFAULT_COLOR_FILTER
  }

  function resetAllAdjustments() {
    resetEditorState()
  }

  async function exportPreparedImage() {
    if (!hasEdits.value || !originalUrl.value || !originalFile.value) {
      return
    }

    const blob = await renderPreparedImageBlob(
      originalUrl.value,
      appliedCrop.value,
      adjustments.value,
      colorFilter.value,
    )

    downloadPreparedImage(blob, originalFile.value.name)
  }

  function exportOperationsJson() {
    if (!hasEdits.value || !originalFile.value) {
      return
    }

    const document = buildImageEditExportDocument(
      originalFile.value.name,
      appliedCrop.value,
      adjustments.value,
      colorFilter.value,
    )

    if (!document) {
      return
    }

    downloadOperationsJson(document, originalFile.value.name)
  }

  async function importOperationsFromJson(document: ImageEditExportDocument) {
    if (!hasImage.value || !originalUrl.value) {
      return
    }

    if (isCropping.value) {
      cancelCrop()
    }

    appliedCrop.value = null
    revokeEditedPreviewUrl()
    adjustments.value = { ...DEFAULT_ADJUSTMENTS }
    colorFilter.value = DEFAULT_COLOR_FILTER
    previewMode.value = 'edited'
    revokeCropSourceUrl()
    cropMode.value = null
    cropperHandle.value = null

    let crop: CropData | null = null

    for (const operation of document.operations) {
      switch (operation.type) {
        case 'crop':
          crop = {
            x: operation.x,
            y: operation.y,
            width: operation.width,
            height: operation.height,
          }
          break
        case 'adjustments':
          adjustments.value = {
            brightness: operation.brightness,
            contrast: operation.contrast,
            saturation: operation.saturation,
          }
          break
        case 'filter':
          colorFilter.value = operation.filter
          break
      }
    }

    appliedCrop.value = crop

    if (crop) {
      editedPreviewUrl.value = await renderCroppedImageUrl(originalUrl.value, crop)
    }
  }

  watch(
    [originalFile, appliedCrop, adjustments, colorFilter, previewMode],
    () => {
      schedulePersist()
    },
    { deep: true },
  )

  return {
    originalFile,
    originalUrl,
    editedPreviewUrl,
    previewMode,
    cropMode,
    cropAspectRatioPreset,
    cropAspectRatioRotated,
    cropAspectRatio,
    appliedCrop,
    adjustments,
    colorFilter,
    cropSourceUrl,
    hasImage,
    fileName,
    fileSizeLabel,
    isCropping,
    hasAdjustments,
    hasActiveFilter,
    hasEdits,
    canTogglePreview,
    previewFilterStyle,
    loadOriginal,
    clearOriginal,
    setPreviewMode,
    setCropMode,
    setCropAspectRatioPreset,
    toggleCropAspectRatioRotation,
    registerCropper,
    applyCrop,
    cancelCrop,
    resetCrop,
    setAdjustment,
    resetAdjustments,
    setColorFilter,
    resetColorFilter,
    resetAllAdjustments,
    exportPreparedImage,
    exportOperationsJson,
    importOperationsFromJson,
    resetEditorState,
    restoreSession,
  }
})
