const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/tiff',
  'image/webp',
])

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.tiff', '.tif', '.webp'])

export const MAX_IMAGE_FILE_SIZE_BYTES = 50 * 1024 * 1024

export type ImageValidationResult =
  | { valid: true; file: File }
  | { valid: false; error: string }

function getExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.')
  if (dotIndex === -1) {
    return ''
  }

  return fileName.slice(dotIndex).toLowerCase()
}

export function validateImageFile(file: File | null | undefined): ImageValidationResult {
  if (!file) {
    return { valid: false, error: 'No file selected.' }
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty.' }
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return { valid: false, error: 'File size must not exceed 50MB.' }
  }

  const extension = getExtension(file.name)
  const mimeType = file.type.toLowerCase()
  const hasAllowedMime = mimeType !== '' && ALLOWED_MIME_TYPES.has(mimeType)
  const hasAllowedExtension = ALLOWED_EXTENSIONS.has(extension)

  if (!hasAllowedMime && !hasAllowedExtension) {
    return {
      valid: false,
      error: 'Please upload an image file (TIFF, PNG, or JPEG).',
    }
  }

  if (mimeType !== '' && !mimeType.startsWith('image/')) {
    return {
      valid: false,
      error: 'Please upload an image file (TIFF, PNG, or JPEG).',
    }
  }

  return { valid: true, file }
}

export function getFileFromDropEvent(event: DragEvent): File | null {
  const items = event.dataTransfer?.items
  if (items?.length) {
    for (const item of items) {
      if (item.kind === 'file') {
        return item.getAsFile()
      }
    }
  }

  return event.dataTransfer?.files[0] ?? null
}
