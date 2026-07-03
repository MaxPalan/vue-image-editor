import { describe, expect, it, vi } from 'vitest'
import {
  buildImageEditExportDocument,
  downloadOperationsJson,
} from '@/utils/exportOperationsJson'
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_COLOR_FILTER,
  type CropData,
  type ImageEditExportDocument,
} from '@/types/imageEditor'

const defaultAdjustments = { ...DEFAULT_ADJUSTMENTS }
const crop: CropData = { x: 12, y: 34, width: 800, height: 600 }

describe('buildImageEditExportDocument', () => {
  it('returns null when there are no edits', () => {
    expect(
      buildImageEditExportDocument('photo.png', null, defaultAdjustments, DEFAULT_COLOR_FILTER),
    ).toBeNull()
  })

  it('includes crop when applied', () => {
    const result = buildImageEditExportDocument(
      'photo.png',
      crop,
      defaultAdjustments,
      DEFAULT_COLOR_FILTER,
    )

    expect(result).toEqual({
      version: 1,
      sourceFileName: 'photo.png',
      operations: [{ type: 'crop', ...crop }],
    })
  })

  it('includes adjustments when any value is non-zero', () => {
    const adjustments = { brightness: 10, contrast: 0, saturation: -15 }

    const result = buildImageEditExportDocument(
      'photo.png',
      null,
      adjustments,
      DEFAULT_COLOR_FILTER,
    )

    expect(result).toEqual({
      version: 1,
      sourceFileName: 'photo.png',
      operations: [{ type: 'adjustments', ...adjustments }],
    })
  })

  it('omits adjustments when all values are zero', () => {
    const result = buildImageEditExportDocument('photo.png', crop, defaultAdjustments, 'sepia')

    expect(result?.operations).toEqual([
      { type: 'crop', ...crop },
      { type: 'filter', filter: 'sepia' },
    ])
  })

  it('includes filter when not none', () => {
    const result = buildImageEditExportDocument(
      'photo.png',
      null,
      defaultAdjustments,
      'cool',
    )

    expect(result).toEqual({
      version: 1,
      sourceFileName: 'photo.png',
      operations: [{ type: 'filter', filter: 'cool' }],
    })
  })

  it('builds operations in crop → adjustments → filter order', () => {
    const adjustments = { brightness: 5, contrast: 10, saturation: 0 }

    const result = buildImageEditExportDocument('photo.png', crop, adjustments, 'vivid')

    expect(result?.operations).toEqual([
      { type: 'crop', ...crop },
      { type: 'adjustments', ...adjustments },
      { type: 'filter', filter: 'vivid' },
    ])
  })

  it('preserves source file name in the document', () => {
    const result = buildImageEditExportDocument(
      'prints/scan-001.tiff',
      crop,
      defaultAdjustments,
      DEFAULT_COLOR_FILTER,
    )

    expect(result?.sourceFileName).toBe('prints/scan-001.tiff')
  })
})

describe('downloadOperationsJson', () => {
  const document: ImageEditExportDocument = {
    version: 1,
    sourceFileName: 'photo.png',
    operations: [{ type: 'filter', filter: 'grayscale' }],
  }

  it('triggers download with a derived JSON file name', () => {
    const click = vi.fn()
    const link = {
      href: '',
      download: '',
      click,
    } as unknown as HTMLAnchorElement

    vi.spyOn(window.document, 'createElement').mockReturnValue(link)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url')
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)

    downloadOperationsJson(document, 'photo.png')

    expect(link.download).toBe('photo-operations.json')
    expect(link.href).toBe('blob:mock-url')
    expect(click).toHaveBeenCalledOnce()
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-url')
  })

  it('uses the full base name when the original has no extension', () => {
    const click = vi.fn()
    const link = {
      href: '',
      download: '',
      click,
    } as unknown as HTMLAnchorElement

    vi.spyOn(window.document, 'createElement').mockReturnValue(link)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)

    downloadOperationsJson(document, 'scan')

    expect(link.download).toBe('scan-operations.json')
  })
})
