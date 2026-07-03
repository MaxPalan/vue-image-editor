import { describe, expect, it } from 'vitest'
import {
  getFileFromDropEvent,
  MAX_IMAGE_FILE_SIZE_BYTES,
  validateImageFile,
} from '@/utils/validateImageFile'

function createImageFile(
  name: string,
  sizeBytes = 1024,
  type = 'image/png',
): File {
  const content = new Uint8Array(sizeBytes)
  return new File([content], name, { type })
}

describe('validateImageFile', () => {
  it('rejects null or undefined input', () => {
    expect(validateImageFile(null)).toEqual({
      valid: false,
      error: 'No file selected.',
    })
    expect(validateImageFile(undefined)).toEqual({
      valid: false,
      error: 'No file selected.',
    })
  })

  it('rejects empty files', () => {
    const file = createImageFile('photo.png', 0)

    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: 'The selected file is empty.',
    })
  })

  it('rejects files larger than 50MB', () => {
    const file = createImageFile('photo.png', MAX_IMAGE_FILE_SIZE_BYTES + 1)

    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: 'File size must not exceed 50MB.',
    })
  })

  it('accepts files exactly at the 50MB limit', () => {
    const file = createImageFile('photo.png', MAX_IMAGE_FILE_SIZE_BYTES)

    expect(validateImageFile(file).valid).toBe(true)
  })

  it('accepts supported image mime types', () => {
    const cases = [
      { name: 'photo.png', type: 'image/png' },
      { name: 'photo.jpg', type: 'image/jpeg' },
      { name: 'photo.jpeg', type: 'image/jpeg' },
      { name: 'photo.tiff', type: 'image/tiff' },
      { name: 'photo.webp', type: 'image/webp' },
    ]

    for (const { name, type } of cases) {
      const result = validateImageFile(createImageFile(name, 1024, type))
      expect(result.valid, `expected ${name} to be valid`).toBe(true)
    }
  })

  it('accepts supported extensions when mime type is missing', () => {
    const cases = ['photo.png', 'photo.jpg', 'photo.jpeg', 'photo.tif', 'photo.tiff', 'photo.webp']

    for (const name of cases) {
      const result = validateImageFile(createImageFile(name, 1024, ''))
      expect(result.valid, `expected ${name} to be valid`).toBe(true)
    }
  })

  it('rejects unsupported file types', () => {
    const file = createImageFile('notes.txt', 1024, 'text/plain')

    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: 'Please upload an image file (TIFF, PNG, or JPEG).',
    })
  })

  it('rejects non-image mime types even with an allowed extension', () => {
    const file = createImageFile('photo.png', 1024, 'application/pdf')

    expect(validateImageFile(file)).toEqual({
      valid: false,
      error: 'Please upload an image file (TIFF, PNG, or JPEG).',
    })
  })

  it('returns the same file object when validation succeeds', () => {
    const file = createImageFile('photo.png')
    const result = validateImageFile(file)

    expect(result).toEqual({ valid: true, file })
  })
})

describe('getFileFromDropEvent', () => {
  it('returns the first file item from dataTransfer.items', () => {
    const expectedFile = createImageFile('dropped.png')
    const getAsFile = () => expectedFile

    const event = {
      dataTransfer: {
        items: [{ kind: 'file', getAsFile }],
        files: [],
      },
    } as unknown as DragEvent

    expect(getFileFromDropEvent(event)).toBe(expectedFile)
  })

  it('skips non-file items and returns the first file entry', () => {
    const expectedFile = createImageFile('dropped.jpg', 1024, 'image/jpeg')
    const getAsFile = () => expectedFile

    const event = {
      dataTransfer: {
        items: [{ kind: 'string' }, { kind: 'file', getAsFile }],
        files: [],
      },
    } as unknown as DragEvent

    expect(getFileFromDropEvent(event)).toBe(expectedFile)
  })

  it('falls back to dataTransfer.files when items are unavailable', () => {
    const expectedFile = createImageFile('dropped.webp', 1024, 'image/webp')

    const event = {
      dataTransfer: {
        files: [expectedFile],
      },
    } as unknown as DragEvent

    expect(getFileFromDropEvent(event)).toBe(expectedFile)
  })

  it('returns null when the drop event has no files', () => {
    const event = {
      dataTransfer: {
        items: [],
        files: [],
      },
    } as unknown as DragEvent

    expect(getFileFromDropEvent(event)).toBeNull()
  })

  it('returns null when dataTransfer is missing', () => {
    expect(getFileFromDropEvent({} as DragEvent)).toBeNull()
  })
})
