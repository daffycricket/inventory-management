import { ref, watchEffect } from 'vue'

// Module-level singleton so every component shares one theme state.
// index.html applies the same logic before mount to avoid a flash of the wrong theme.
const preference = ref(localStorage.getItem('ui-theme') || 'system') // 'light' | 'dark' | 'system'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const systemDark = ref(media.matches)
media.addEventListener('change', e => { systemDark.value = e.matches })

const resolvedTheme = ref('light')

watchEffect(() => {
  resolvedTheme.value = preference.value === 'system' ? (systemDark.value ? 'dark' : 'light') : preference.value
  document.documentElement.setAttribute('data-theme', resolvedTheme.value)
  localStorage.setItem('ui-theme', preference.value)
})

export function useTheme() {
  // Toggle flips the effective theme and pins it (stops following the OS).
  const toggleTheme = () => { preference.value = resolvedTheme.value === 'dark' ? 'light' : 'dark' }
  return { preference, resolvedTheme, toggleTheme }
}
