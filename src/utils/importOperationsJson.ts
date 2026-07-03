import {
  DEFAULT_ADJUSTMENTS,
  type ColorFilter,
  type ImageEditExportDocument,
  type ImageAdjustments,
} from '@/types/imageEditor'

const ALLOWED_FILTERS = new Set<Exclude<ColorFilter, 'none'>>([
  'grayscale',
  'sepia',
  'vivid',
  'cool',
])

export type ImportOperationsResult =
  | { valid: true; document: ImageEditExportDocument }
  | { valid: false; error: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function validateAdjustmentValue(value: unknown): number | null {
  if (!isFiniteNumber(value)) {
    return null
  }

  if (value < -100 || value > 100) {
    return null
  }

  return value
}

function validateAdjustments(value: unknown): ImageAdjustments | null {
  if (!isRecord(value)) {
    return null
  }

  const brightness = validateAdjustmentValue(value.brightness)
  const contrast = validateAdjustmentValue(value.contrast)
  const saturation = validateAdjustmentValue(value.saturation)

  if (brightness === null || contrast === null || saturation === null) {
    return null
  }

  return { brightness, contrast, saturation }
}

function validateCropOperation(value: unknown) {
  if (!isRecord(value)) {
    return null
  }

  const { x, y, width, height } = value

  if (
    !isFiniteNumber(x) ||
    !isFiniteNumber(y) ||
    !isFiniteNumber(width) ||
    !isFiniteNumber(height) ||
    width <= 0 ||
    height <= 0 ||
    x < 0 ||
    y < 0
  ) {
    return null
  }

  return { x, y, width, height }
}

function validateOperation(value: unknown): ImageEditExportDocument['operations'][number] | null {
  if (!isRecord(value) || typeof value.type !== 'string') {
    return null
  }

  switch (value.type) {
    case 'crop': {
      const crop = validateCropOperation(value)
      if (!crop) {
        return null
      }

      return { type: 'crop', ...crop }
    }
    case 'adjustments': {
      const adjustmentValues = validateAdjustments(value)
      if (!adjustmentValues) {
        return null
      }

      return { type: 'adjustments', ...adjustmentValues }
    }
    case 'filter': {
      if (typeof value.filter !== 'string' || !ALLOWED_FILTERS.has(value.filter as never)) {
        return null
      }

      return {
        type: 'filter',
        filter: value.filter as Exclude<ColorFilter, 'none'>,
      }
    }
    default:
      return null
  }
}

export function validateOperationsDocument(data: unknown): ImportOperationsResult {
  if (!isRecord(data)) {
    return { valid: false, error: 'Invalid operations JSON structure.' }
  }

  if (data.version !== 1) {
    return { valid: false, error: 'Unsupported operations JSON version.' }
  }

  if (typeof data.sourceFileName !== 'string' || data.sourceFileName.trim() === '') {
    return { valid: false, error: 'Missing source file name in JSON.' }
  }

  if (!Array.isArray(data.operations) || data.operations.length === 0) {
    return { valid: false, error: 'Operations list is empty or invalid.' }
  }

  const operations: ImageEditExportDocument['operations'] = []

  for (const operation of data.operations) {
    const validatedOperation = validateOperation(operation)
    if (!validatedOperation) {
      return { valid: false, error: 'One or more operations are invalid.' }
    }

    operations.push(validatedOperation)
  }

  const hasMeaningfulOperation = operations.some((operation) => {
    if (operation.type === 'adjustments') {
      return (
        operation.brightness !== DEFAULT_ADJUSTMENTS.brightness ||
        operation.contrast !== DEFAULT_ADJUSTMENTS.contrast ||
        operation.saturation !== DEFAULT_ADJUSTMENTS.saturation
      )
    }

    return true
  })

  if (!hasMeaningfulOperation) {
    return { valid: false, error: 'JSON does not contain any editable operations.' }
  }

  return {
    valid: true,
    document: {
      version: 1,
      sourceFileName: data.sourceFileName,
      operations,
    },
  }
}

export async function parseOperationsJsonFile(
  file: File | null | undefined,
): Promise<ImportOperationsResult> {
  if (!file) {
    return { valid: false, error: 'No file selected.' }
  }

  const extension = file.name.toLowerCase().endsWith('.json')
  const mimeType = file.type.toLowerCase()
  const hasJsonMime = mimeType === 'application/json' || mimeType === 'text/json'

  if (!extension && !hasJsonMime) {
    return { valid: false, error: 'Only JSON files are supported.' }
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected JSON file is empty.' }
  }

  try {
    const text = await file.text()
    const parsed = JSON.parse(text) as unknown

    return validateOperationsDocument(parsed)
  } catch {
    return { valid: false, error: 'Invalid JSON file.' }
  }
}
