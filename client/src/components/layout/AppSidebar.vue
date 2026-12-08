<template>
  <div v-if="isFloating" class="sidebar-backdrop" @click="close" />

  <aside
    id="app-sidebar"
    ref="sidebarEl"
    class="sidebar"
    :class="[
      `mode-${mode}`,
      { 'is-icons-only': iconsOnly, 'is-floating': isFloating, 'is-open': overlayOpen }
    ]"
    :aria-label="t('nav.mainNavigation')"
  >
    <div class="sidebar-brand">
      <span class="brand-mark" aria-hidden="true">{{ brandInitial }}</span>
      <span class="brand-name">{{ brandName }}</span>
    </div>

    <nav class="sidebar-nav">
      <div v-for="section in sections" :key="section.label || 'main'" class="nav-section">
        <p v-if="section.label" class="nav-section-label">{{ section.label }}</p>
        <router-link
          v-for="item in section.items"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          exact-active-class="is-active"
          :title="iconsOnly ? item.label : undefined"
        >
          <AppIcon :name="item.icon" class="nav-icon" />
          <span class="nav-label">{{ item.label }}</span>
        </router-link>
      </div>
    </nav>

    <div class="sidebar-footer">
      <button
        v-if="mode !== 'drawer'"
        ref="toggleBtnEl"
        class="nav-item nav-button"
        :aria-expanded="!iconsOnly"
        aria-controls="app-sidebar"
        :aria-label="iconsOnly ? t('nav.expandSidebar') : t('nav.collapseSidebar')"
        @click="toggle"
      >
        <AppIcon :name="iconsOnly ? 'chevrons-right' : 'chevrons-left'" class="nav-icon" />
        <span class="nav-label">{{ t('nav.collapse') }}</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSidebar } from '../../composables/useSidebar'
import { useI18n } from '../../composables/useI18n'
import AppIcon from '../ui/AppIcon.vue'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()
const { mode, iconsOnly, isFloating, overlayOpen, toggle, close } = useSidebar()

const sidebarEl = ref(null)
const toggleBtnEl = ref(null)

const brandName = computed(() => t('nav.companyName'))
const brandInitial = computed(() => brandName.value.charAt(0))

const sections = computed(() => {
  const groups = new Map()
  router.getRoutes()
    .filter(r => r.meta?.title && r.meta.nav !== false && !r.path.includes(':'))
    .forEach(r => {
      const key = r.meta.section || ''
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push({
        to: r.path,
        label: t(r.meta.title),
        icon: r.meta.icon || 'circle'
      })
    })
  return [...groups].map(([label, items]) => ({
    label: label ? t(label) : '',
    items
  }))
})

// Close overlay on route change
watch(() => route.fullPath, close)

// Close on Esc and return focus to toggle button
const onKey = e => {
  if (e.key === 'Escape' && overlayOpen.value) {
    close()
    // Return focus to the button that opened the overlay
    if (toggleBtnEl.value) {
      toggleBtnEl.value.focus()
    }
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
/* Full mode (>=1280px): sticky in-flow sidebar */
.sidebar.mode-full {
  position: sticky;
  top: 0;
  height: 100vh;
  width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--sidebar-border);
  transition: width var(--duration-base) var(--ease-standard);
  overflow: hidden;
  z-index: var(--z-sidebar);
}

.sidebar.mode-full.is-icons-only {
  width: var(--sidebar-width-collapsed);
}

/* Rail mode (768-1279px): fixed 64px rail, expands floating over content */
.sidebar.mode-rail {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: var(--sidebar-width-collapsed);
  display: flex;
  flex-direction: column;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--sidebar-border);
  transition: width var(--duration-base) var(--ease-standard);
  overflow: hidden;
  z-index: var(--z-sidebar);
}

.sidebar.mode-rail.is-floating {
  width: var(--sidebar-width);
  box-shadow: var(--shadow-lg);
  z-index: var(--z-drawer);
}

/* Drawer mode (<768px): hidden off-canvas, slides in when opened */
.sidebar.mode-drawer {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--sidebar-border);
  transform: translateX(-100%);
  transition: transform var(--duration-base) var(--ease-standard);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  z-index: var(--z-drawer);
}

.sidebar.mode-drawer.is-open {
  transform: translateX(0);
}

.sidebar-brand {
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0 var(--space-4);
  flex-shrink: 0;
}

.brand-mark {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  background: var(--color-accent);
  color: var(--color-accent-contrast);
  font-weight: var(--weight-bold);
}

.brand-name {
  font-weight: var(--weight-semibold);
  color: var(--sidebar-text-active);
  white-space: nowrap;
}

.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-2) var(--space-3);
}

.nav-section + .nav-section {
  margin-top: var(--space-5);
}

.nav-section-label {
  margin: 0 0 var(--space-1);
  padding: 0 var(--space-3);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-caps);
  color: var(--sidebar-section);
  white-space: nowrap;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: var(--nav-item-height);
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--sidebar-text);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  text-decoration: none;
  white-space: nowrap;
  transition: background var(--duration-fast), color var(--duration-fast);
}

.nav-item + .nav-item {
  margin-top: 2px;
}

.nav-item:hover {
  background: var(--sidebar-item-hover);
  color: var(--sidebar-text-active);
}

.nav-item.is-active {
  background: var(--sidebar-item-active-bg);
  color: var(--sidebar-text-active);
}

.nav-item.is-active::before {
  content: '';
  position: absolute;
  left: calc(-1 * var(--space-3));
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--sidebar-indicator);
}

.nav-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.nav-button {
  width: 100%;
  border: 0;
  background: none;
  cursor: pointer;
  font: inherit;
}

.sidebar-footer {
  padding: var(--space-3);
  border-top: 1px solid var(--sidebar-border);
}

/* Anchored on .sidebar on purpose: scoped CSS only scopes the last selector, so a bare
   .is-icons-only ancestor (App.vue .app-shell) would not properly scope to this sidebar. */
.sidebar.is-icons-only .brand-name,
.sidebar.is-icons-only .nav-label,
.sidebar.is-icons-only .nav-section-label {
  display: none;
}

.sidebar.is-icons-only .nav-item {
  justify-content: center;
  padding: 0;
}

.sidebar.is-icons-only .nav-section + .nav-section {
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--sidebar-border);
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgb(15 23 42 / 0.45);
  z-index: var(--z-backdrop);
}
</style>
