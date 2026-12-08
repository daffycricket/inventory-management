<template>
  <header class="topbar">
    <button
      v-if="mode === 'drawer'"
      ref="menuBtnEl"
      class="icon-btn"
      :aria-label="t('nav.openNavigation')"
      aria-controls="app-sidebar"
      :aria-expanded="overlayOpen"
      @click="open"
    >
      <AppIcon name="menu" />
    </button>
    <h1 class="topbar-title">{{ pageTitle }}</h1>
    <div class="topbar-actions">
      <slot />
      <button
        class="icon-btn"
        :aria-label="t('nav.toggleTheme')"
        @click="toggleTheme"
      >
        <AppIcon :name="resolvedTheme === 'dark' ? 'sun' : 'theme'" />
      </button>
      <slot name="end" />
    </div>
  </header>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebar } from '../../composables/useSidebar'
import { useTheme } from '../../composables/useTheme'
import { useI18n } from '../../composables/useI18n'
import AppIcon from '../ui/AppIcon.vue'

const route = useRoute()
const { t } = useI18n()
const { mode, overlayOpen, open, close } = useSidebar()
const { toggleTheme } = useTheme()

const menuBtnEl = ref(null)

const resolvedTheme = computed(() => document.documentElement.getAttribute('data-theme'))

const pageTitle = computed(() => {
  return route.meta?.title ? t(route.meta.title) : ''
})

// Return focus to menu button when drawer closes
watch(overlayOpen, (isOpen, wasOpen) => {
  if (!isOpen && wasOpen && mode.value === 'drawer' && menuBtnEl.value) {
    menuBtnEl.value.focus()
  }
})
</script>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-topbar);
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0 var(--content-padding);
  background: var(--topbar-bg);
  backdrop-filter: saturate(180%) blur(8px);
  border-bottom: 1px solid var(--topbar-border);
}

.topbar-title {
  margin: 0;
  font-size: var(--text-md);
  font-weight: var(--weight-semibold);
  color: var(--color-text);
  white-space: nowrap;
}

.topbar-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.icon-btn {
  width: var(--control-height);
  height: var(--control-height);
  display: grid;
  place-items: center;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: background var(--duration-fast), color var(--duration-fast);
}

.icon-btn:hover {
  background: var(--color-surface-muted);
  color: var(--color-text);
}
</style>
