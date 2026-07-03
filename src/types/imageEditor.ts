export interface CropData {
  x: number
  y: number
  width: number
  height: number
}

export interface ImageAdjustments {
  brightness: number
  contrast: number
  saturation: number
}

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
}

export type ColorFilter = 'none' | 'grayscale' | 'sepia' | 'vivid' | 'cool'

export const DEFAULT_COLOR_FILTER: ColorFilter = 'none'

export type CropAspectRatioPreset = '1:1' | '4:3' | '3:2' | '16:9'

export const DEFAULT_CROP_ASPECT_RATIO_PRESET: CropAspectRatioPreset = '1:1'

export const CROP_ASPECT_RATIO_PRESETS: {
  label: CropAspectRatioPreset
  value: number
}[] = [
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: '16:9', value: 16 / 9 },
]

export function getCropAspectRatioValue(
  preset: CropAspectRatioPreset,
  rotated = false,
): number {
  const base =
    CROP_ASPECT_RATIO_PRESETS.find((option) => option.label === preset)?.value ?? 1

  if (!rotated || preset === '1:1') {
    return base
  }

  return 1 / base
}

export function getCropAspectRatioDisplayLabel(
  preset: CropAspectRatioPreset,
  rotated = false,
): string {
  if (!rotated || preset === '1:1') {
    return preset
  }

  const [width, height] = preset.split(':')

  return `${height}:${width}`
}

export interface CropperHandle {
  getData: (rounded?: boolean) => CropData
  getCroppedCanvas: () => HTMLCanvasElement
  setAspectRatio: (aspectRatio: number) => unknown
}

export type EditOperation =
  | ({ type: 'crop' } & CropData)
  | ({ type: 'adjustments' } & ImageAdjustments)
  | { type: 'filter'; filter: Exclude<ColorFilter, 'none'> }

export interface ImageEditExportDocument {
  version: 1
  sourceFileName: string
  operations: EditOperation[]
}
