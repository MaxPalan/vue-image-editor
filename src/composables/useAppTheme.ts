import { computed, onMounted, watch } from 'vue'
import { useTheme } from 'vuetify'

const THEME_STORAGE_KEY = 'image-editor-theme'

export function useAppTheme() {
  const theme = useTheme()

  const isDark = computed(() => theme.global.current.value.dark)

  onMounted(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)

    if (savedTheme === 'light' || savedTheme === 'dark') {
      theme.global.name.value = savedTheme
    }
  })

  watch(
    () => theme.global.name.value,
    (themeName) => {
      localStorage.setItem(THEME_STORAGE_KEY, themeName)
    },
  )

  const themeName = computed({
    get: () => theme.global.name.value as 'light' | 'dark',
    set: (value: 'light' | 'dark') => {
      theme.global.name.value = value
    },
  })

  function setTheme(value: 'light' | 'dark') {
    theme.global.name.value = value
  }

  return {
    isDark,
    themeName,
    setTheme,
  }
}
