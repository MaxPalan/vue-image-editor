<script setup lang="ts">
import Cropper from 'cropperjs'
import 'cropperjs/dist/cropper.css'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { CropData, CropperHandle } from '@/types/imageEditor'

const props = defineProps<{
  src: string
  alt: string
  aspectRatio?: number
  initialData?: CropData | null
}>()

const emit = defineEmits<{
  ready: [handle: CropperHandle]
}>()

const imageRef = ref<HTMLImageElement | null>(null)
let cropper: Cropper | null = null

function destroyCropper() {
  cropper?.destroy()
  cropper = null
}

function createHandle(): CropperHandle {
  return {
    getData: (rounded) => {
      const data = cropper!.getData(rounded)
      return {
        x: data.x,
        y: data.y,
        width: data.width,
        height: data.height,
      }
    },
    getCroppedCanvas: () => cropper!.getCroppedCanvas(),
    setAspectRatio: (ratio) => cropper!.setAspectRatio(ratio),
  }
}

function waitForImageLoad(image: HTMLImageElement): Promise<void> {
  if (image.complete) {
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    image.onload = () => resolve()
    image.onerror = () => resolve()
  })
}

async function initCropper() {
  destroyCropper()

  await nextTick()

  const image = imageRef.value
  if (!image || !props.src) {
    return
  }

  image.src = props.src
  await waitForImageLoad(image)

  const options: Cropper.Options = {
    viewMode: 1,
    dragMode: 'crop',
    autoCropArea: 0.9,
    background: true,
    responsive: true,
    checkCrossOrigin: false,
  }

  if (props.aspectRatio !== undefined && !Number.isNaN(props.aspectRatio)) {
    options.aspectRatio = props.aspectRatio
  }

  if (props.initialData) {
    options.data = {
      ...props.initialData,
      rotate: 0,
      scaleX: 1,
      scaleY: 1,
    }
  }

  cropper = new Cropper(image, options)
  emit('ready', createHandle())
}

onMounted(() => {
  void initCropper()
})

watch(
  () => props.src,
  () => {
    void initCropper()
  },
)

watch(
  () => props.aspectRatio,
  (ratio) => {
    if (!cropper || ratio === undefined || Number.isNaN(ratio)) {
      return
    }

    cropper.setAspectRatio(ratio)
  },
)

onBeforeUnmount(destroyCropper)
</script>

<template>
  <div class="image-cropper">
    <img ref="imageRef" :src="src" :alt="alt" class="image-cropper__image" />
  </div>
</template>

<style scoped>
.image-cropper {
  width: 100%;
  height: 100%;
  min-height: 320px;
}

.image-cropper__image {
  display: block;
  max-width: 100%;
}
</style>
