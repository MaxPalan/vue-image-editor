import type {
  ColorFilter,
  CropData,
  ImageAdjustments,
  ImageEditExportDocument,
} from '@/types/imageEditor'

function getOperationsExportFileName(originalName: string): string {
  const dotIndex = originalName.lastIndexOf('.')
  const base = dotIndex === -1 ? originalName : originalName.slice(0, dotIndex)

  return `${base}-operations.json`
}

export function buildImageEditExportDocument(
  sourceFileName: string,
  crop: CropData | null,
  adjustments: ImageAdjustments,
  colorFilter: ColorFilter,
): ImageEditExportDocument | null {
  const operations: ImageEditExportDocument['operations'] = []

  if (crop) {
    operations.push({
      type: 'crop',
      x: crop.x,
      y: crop.y,
      width: crop.width,
      height: crop.height,
    })
  }

  if (
    adjustments.brightness !== 0 ||
    adjustments.contrast !== 0 ||
    adjustments.saturation !== 0
  ) {
    operations.push({
      type: 'adjustments',
      brightness: adjustments.brightness,
      contrast: adjustments.contrast,
      saturation: adjustments.saturation,
    })
  }

  if (colorFilter !== 'none') {
    operations.push({
      type: 'filter',
      filter: colorFilter,
    })
  }

  if (operations.length === 0) {
    return null
  }

  return {
    version: 1,
    sourceFileName,
    operations,
  }
}

export function downloadOperationsJson(
  document: ImageEditExportDocument,
  originalFileName: string,
) {
  const blob = new Blob([JSON.stringify(document, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = window.document.createElement('a')
  link.href = url
  link.download = getOperationsExportFileName(originalFileName)
  link.click()
  URL.revokeObjectURL(url)
}
