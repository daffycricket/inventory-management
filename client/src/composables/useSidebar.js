import { ref, computed, watch } from 'vue'

// Three responsive sidebar modes:
//   'drawer' (< 768px)      hidden off-canvas; opened from the top bar menu button.
//   'rail'   (768-1279px)   icons-only 64px rail by default; "expand" floats the full
//                            sidebar over the content (content never reflows).
//   'full'   (>= 1280px)    full sidebar in the layout; the user can collapse it to the
//                            rail, and that choice is persisted.
const railQuery = window.matchMedia('(min-width: 768px)')
const fullQuery = window.matchMedia('(min-width: 1280px)')

const isRailWidth = ref(railQuery.matches)
const isFullWidth = ref(fullQuery.matches)
railQuery.addEventListener('change', e => { isRailWidth.value = e.matches })
fullQuery.addEventListener('change', e => { isFullWidth.value = e.matches })

const mode = computed(() => (isFullWidth.value ? 'full' : isRailWidth.value ? 'rail' : 'drawer'))

// Persisted user preference; only applies in 'full' mode.
const collapsed = ref(localStorage.getItem('ui-sidebar-collapsed') === 'true')
watch(collapsed, v => localStorage.setItem('ui-sidebar-collapsed', String(v)))

// Temporary open state: drawer open in 'drawer' mode, floating expansion in 'rail' mode.
// Never persisted, and reset whenever the mode changes so a resize never leaves an overlay open.
const overlayOpen = ref(false)
watch(mode, () => { overlayOpen.value = false })

// Labels hidden = icons-only rendering.
const iconsOnly = computed(() =>
  mode.value === 'full' ? collapsed.value : mode.value === 'rail' ? !overlayOpen.value : false
)
// The sidebar floats above the content (needs a backdrop) in these states.
const isFloating = computed(() => mode.value !== 'full' && overlayOpen.value)
// Width the layout must reserve for the sidebar (0 in drawer mode, 64px for the rail).
const reservesRail = computed(() => mode.value === 'rail' || (mode.value === 'full' && collapsed.value))

export function useSidebar() {
  // Single toggle used by the sidebar's expand/collapse button.
  const toggle = () => {
    if (mode.value === 'full') collapsed.value = !collapsed.value
    else overlayOpen.value = !overlayOpen.value
  }
  const open = () => { overlayOpen.value = true }
  const close = () => { overlayOpen.value = false }

  return { mode, collapsed, overlayOpen, iconsOnly, isFloating, reservesRail, toggle, open, close }
}
