import { describe, expect, it } from 'vitest'
import {
  parseOperationsJsonFile,
  validateOperationsDocument,
} from '@/utils/importOperationsJson'
import type { ImageEditExportDocument } from '@/types/imageEditor'

const validDocument: ImageEditExportDocument = {
  version: 1,
  sourceFileName: 'photo.png',
  operations: [
    {
      type: 'crop',
      x: 10,
      y: 20,
      width: 400,
      height: 300,
    },
  ],
}

function createJsonFile(
  content: string,
  name = 'operations.json',
  type = 'application/json',
): File {
  return new File([content], name, { type })
}

describe('validateOperationsDocument', () => {
  it('accepts a valid document with crop', () => {
    const result = validateOperationsDocument(validDocument)

    expect(result).toEqual({
      valid: true,
      document: validDocument,
    })
  })

  it('accepts a valid document with non-default adjustments', () => {
    const document: ImageEditExportDocument = {
      version: 1,
      sourceFileName: 'photo.png',
      operations: [
        {
          type: 'adjustments',
          brightness: 10,
          contrast: -5,
          saturation: 0,
        },
      ],
    }

    const result = validateOperationsDocument(document)

    expect(result.valid).toBe(true)
    if (result.valid) {
      expect(result.document.operations).toEqual(document.operations)
    }
  })

  it('accepts a valid document with filter', () => {
    const document: ImageEditExportDocument = {
      version: 1,
      sourceFileName: 'photo.png',
      operations: [{ type: 'filter', filter: 'sepia' }],
    }

    const result = validateOperationsDocument(document)

    expect(result.valid).toBe(true)
  })

  it('accepts multiple operations in order', () => {
    const document: ImageEditExportDocument = {
      version: 1,
      sourceFileName: 'photo.png',
      operations: [
        { type: 'crop', x: 0, y: 0, width: 100, height: 100 },
        { type: 'adjustments', brightness: 5, contrast: 0, saturation: 0 },
        { type: 'filter', filter: 'cool' },
      ],
    }

    const result = validateOperationsDocument(document)

    expect(result).toEqual({ valid: true, document })
  })

  it('rejects non-object input', () => {
    expect(validateOperationsDocument(null)).toEqual({
      valid: false,
      error: 'Invalid operations JSON structure.',
    })
    expect(validateOperationsDocument('not-json')).toEqual({
      valid: false,
      error: 'Invalid operations JSON structure.',
    })
  })

  it('rejects unsupported version', () => {
    const result = validateOperationsDocument({
      ...validDocument,
      version: 2,
    })

    expect(result).toEqual({
      valid: false,
      error: 'Unsupported operations JSON version.',
    })
  })

  it('rejects missing or blank source file name', () => {
    expect(
      validateOperationsDocument({
        ...validDocument,
        sourceFileName: '',
      }),
    ).toEqual({
      valid: false,
      error: 'Missing source file name in JSON.',
    })

    expect(
      validateOperationsDocument({
        ...validDocument,
        sourceFileName: '   ',
      }),
    ).toEqual({
      valid: false,
      error: 'Missing source file name in JSON.',
    })
  })

  it('rejects empty or invalid operations list', () => {
    expect(
      validateOperationsDocument({
        ...validDocument,
        operations: [],
      }),
    ).toEqual({
      valid: false,
      error: 'Operations list is empty or invalid.',
    })

    expect(
      validateOperationsDocument({
        ...validDocument,
        operations: 'crop',
      }),
    ).toEqual({
      valid: false,
      error: 'Operations list is empty or invalid.',
    })
  })

  it('rejects unknown operation type', () => {
    const result = validateOperationsDocument({
      ...validDocument,
      operations: [{ type: 'rotate', angle: 90 }],
    })

    expect(result).toEqual({
      valid: false,
      error: 'One or more operations are invalid.',
    })
  })

  it('rejects invalid crop coordinates', () => {
    const cases = [
      { type: 'crop', x: -1, y: 0, width: 100, height: 100 },
      { type: 'crop', x: 0, y: 0, width: 0, height: 100 },
      { type: 'crop', x: 0, y: 0, width: 100, height: -10 },
      { type: 'crop', x: '0', y: 0, width: 100, height: 100 },
    ]

    for (const operation of cases) {
      const result = validateOperationsDocument({
        ...validDocument,
        operations: [operation],
      })

      expect(result).toEqual({
        valid: false,
        error: 'One or more operations are invalid.',
      })
    }
  })

  it('rejects adjustments outside -100..100', () => {
    const result = validateOperationsDocument({
      ...validDocument,
      operations: [
        {
          type: 'adjustments',
          brightness: 101,
          contrast: 0,
          saturation: 0,
        },
      ],
    })

    expect(result).toEqual({
      valid: false,
      error: 'One or more operations are invalid.',
    })
  })

  it('rejects unsupported filter value', () => {
    const result = validateOperationsDocument({
      ...validDocument,
      operations: [{ type: 'filter', filter: 'none' }],
    })

    expect(result).toEqual({
      valid: false,
      error: 'One or more operations are invalid.',
    })
  })

  it('rejects adjustments with only default values', () => {
    const result = validateOperationsDocument({
      version: 1,
      sourceFileName: 'photo.png',
      operations: [
        {
          type: 'adjustments',
          brightness: 0,
          contrast: 0,
          saturation: 0,
        },
      ],
    })

    expect(result).toEqual({
      valid: false,
      error: 'JSON does not contain any editable operations.',
    })
  })
})

describe('parseOperationsJsonFile', () => {
  it('rejects when no file is provided', async () => {
    await expect(parseOperationsJsonFile(null)).resolves.toEqual({
      valid: false,
      error: 'No file selected.',
    })
  })

  it('rejects non-JSON files', async () => {
    const file = createJsonFile('{}', 'notes.txt', 'text/plain')

    await expect(parseOperationsJsonFile(file)).resolves.toEqual({
      valid: false,
      error: 'Only JSON files are supported.',
    })
  })

  it('accepts JSON by mime type even without .json extension', async () => {
    const file = createJsonFile(JSON.stringify(validDocument), 'operations', 'application/json')

    await expect(parseOperationsJsonFile(file)).resolves.toEqual({
      valid: true,
      document: validDocument,
    })
  })

  it('rejects empty files', async () => {
    const file = createJsonFile('', 'operations.json')

    await expect(parseOperationsJsonFile(file)).resolves.toEqual({
      valid: false,
      error: 'The selected JSON file is empty.',
    })
  })

  it('rejects invalid JSON syntax', async () => {
    const file = createJsonFile('{ invalid json', 'operations.json')

    await expect(parseOperationsJsonFile(file)).resolves.toEqual({
      valid: false,
      error: 'Invalid JSON file.',
    })
  })

  it('parses and validates a valid JSON file', async () => {
    const file = createJsonFile(JSON.stringify(validDocument), 'photo-operations.json')

    await expect(parseOperationsJsonFile(file)).resolves.toEqual({
      valid: true,
      document: validDocument,
    })
  })

  it('returns validation errors from document content', async () => {
    const file = createJsonFile(
      JSON.stringify({
        version: 1,
        sourceFileName: 'photo.png',
        operations: [],
      }),
      'photo-operations.json',
    )

    await expect(parseOperationsJsonFile(file)).resolves.toEqual({
      valid: false,
      error: 'Operations list is empty or invalid.',
    })
  })
})
