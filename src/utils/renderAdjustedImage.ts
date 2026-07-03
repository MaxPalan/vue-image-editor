import type { ColorFilter, CropData, ImageAdjustments } from '@/types/imageEditor'

function loadImage(sourceUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Failed to load image for adjustments preview.'))
    image.src = sourceUrl
  })
}

export async function renderAdjustedImageUrl(
  sourceUrl: string,
  adjustments: ImageAdjustments,
  colorFilter: ColorFilter = 'none',
): Promise<string> {
  const image = await loadImage(sourceUrl)
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas context is unavailable.')
  }

  context.filter = buildPreviewFilter(adjustments, colorFilter)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })

  if (!blob) {
    throw new Error('Failed to render adjusted image.')
  }

  return URL.createObjectURL(blob)
}

export function buildColorFilter(colorFilter: ColorFilter): string {
  switch (colorFilter) {
    case 'grayscale':
      return 'grayscale(100%)'
    case 'sepia':
      return 'sepia(100%)'
    case 'vivid':
      return 'saturate(150%) contrast(110%)'
    case 'cool':
      return 'saturate(120%) hue-rotate(-12deg) contrast(105%)'
    default:
      return ''
  }
}

export function buildPreviewFilter(
  adjustments: ImageAdjustments,
  colorFilter: ColorFilter = 'none',
): string {
  return [buildAdjustmentFilter(adjustments), buildColorFilter(colorFilter)]
    .filter(Boolean)
    .join(' ')
}

export function buildAdjustmentFilter(adjustments: ImageAdjustments): string {
  const { brightness, contrast, saturation } = adjustments

  return `brightness(${100 + brightness}%) contrast(${100 + contrast}%) saturate(${100 + saturation}%)`
}

export async function renderCroppedImageUrl(
  sourceUrl: string,
  crop: CropData,
): Promise<string> {
  const image = await loadImage(sourceUrl)
  const canvas = document.createElement('canvas')
  canvas.width = crop.width
  canvas.height = crop.height

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas context is unavailable.')
  }

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height,
  )

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })

  if (!blob) {
    throw new Error('Failed to render cropped image.')
  }

  return URL.createObjectURL(blob)
}

export async function renderPreparedImageBlob(
  sourceUrl: string,
  crop: CropData | null,
  adjustments: ImageAdjustments,
  colorFilter: ColorFilter = 'none',
): Promise<Blob> {
  const image = await loadImage(sourceUrl)
  const canvas = document.createElement('canvas')

  if (crop) {
    canvas.width = crop.width
    canvas.height = crop.height
  } else {
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
  }

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas context is unavailable.')
  }

  context.filter = buildPreviewFilter(adjustments, colorFilter)

  if (crop) {
    context.drawImage(
      image,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      crop.width,
      crop.height,
    )
  } else {
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
  }

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/png')
  })

  if (!blob) {
    throw new Error('Failed to render prepared image.')
  }

  return blob
}

function getPreparedExportFileName(originalName: string): string {
  const dotIndex = originalName.lastIndexOf('.')
  const base = dotIndex === -1 ? originalName : originalName.slice(0, dotIndex)

  return `${base}-prepared.png`
}

export function downloadPreparedImage(blob: Blob, originalFileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = getPreparedExportFileName(originalFileName)
  link.click()
  URL.revokeObjectURL(url)
}
