<script setup>
defineProps({
  lab: { type: Object, required: true },
  activeTab: { type: String, required: true },
  theme: { type: String, required: true },
  isSidebarOpen: { type: Boolean, default: false },
});

const emit = defineEmits([
  'toggle-subject',
  'switch-tab',
  'open-search',
  'toggle-theme',
  'toggle-sidebar',
]);
</script>

<template>
  <header class="topbar">
    <div class="topbar__left">
      <button
        type="button"
        class="mobile-menu-btn"
        aria-label="切換課程側邊欄"
        :aria-expanded="isSidebarOpen"
        @click="emit('toggle-sidebar')"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      </button>

      <button
        type="button"
        class="brand-btn brand-btn--switchable"
        :title="lab.meta.switchHint"
        :aria-label="lab.meta.switchHint"
        @click="emit('toggle-subject')"
      >
        <span class="brand-mark" aria-hidden="true">
          <!-- OS Lab Layered Kernel Isometric Icon -->
          <svg v-if="lab.id === 'os'" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <polygon points="12,3 21,7.5 12,12 3,7.5" fill="#faf8f3" />
            <polygon points="3,11.5 12,16 21,11.5 21,14 12,18.5 3,14" fill="#48b5a3" />
            <polygon points="3,16 12,20.5 21,16 21,18.2 12,22.5 3,18.2" fill="#247569" />
          </svg>
          <!-- Discrete Lab Isometric Cube Icon -->
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none">
            <polygon points="12,3 20,7.5 12,12 4,7.5" fill="#faf8f3" />
            <polygon points="4,7.5 12,12 12,21 4,16.5" fill="#e2705a" />
            <polygon points="20,7.5 12,12 12,21 20,16.5" fill="#c9553e" />
          </svg>
        </span>

        <span class="brand-title">
          {{ lab.meta.brandMain }}<mark>{{ lab.meta.brandBadge }}</mark>
        </span>

        <span class="brand-switch-pill" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="17 2 21 6 17 10" />
            <path d="M3 6h18" />
            <polyline points="7 22 3 18 7 14" />
            <path d="M21 18H3" />
          </svg>
          <span>{{ lab.id === 'os' ? 'Discrete' : 'OS' }}</span>
        </span>
      </button>
    </div>

    <nav class="topbar__nav" aria-label="主要功能導覽">
      <button
        type="button"
        class="nav-pill"
        :class="{ 'is-active': activeTab === 'learn' }"
        :aria-current="activeTab === 'learn' ? 'page' : undefined"
        @click="emit('switch-tab', 'learn')"
      >
        互動課程
      </button>
      <button
        type="button"
        class="nav-pill"
        :class="{ 'is-active': activeTab === 'practice' }"
        :aria-current="activeTab === 'practice' ? 'page' : undefined"
        @click="emit('switch-tab', 'practice')"
      >
        <span>{{ lab.meta.practiceTabLabel }}</span>
        <span class="nav-pill__badge tabular">{{ lab.totalExamples }}</span>
      </button>
      <button
        type="button"
        class="nav-pill"
        :class="{ 'is-active': activeTab === 'cheatsheets' }"
        :aria-current="activeTab === 'cheatsheets' ? 'page' : undefined"
        @click="emit('switch-tab', 'cheatsheets')"
      >
        公式速查
      </button>
      <button
        type="button"
        class="nav-pill"
        :class="{ 'is-active': activeTab === 'progress' }"
        :aria-current="activeTab === 'progress' ? 'page' : undefined"
        @click="emit('switch-tab', 'progress')"
      >
        學習進度
      </button>
    </nav>

    <div class="topbar__tools">
      <button
        type="button"
        class="search-trigger"
        aria-label="開啟全域搜尋視窗"
        @click="emit('open-search')"
      >
        <span class="search-trigger__left">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.2" y2="16.2" />
          </svg>
          <span>{{ lab.meta.searchTriggerText }}</span>
        </span>
        <span class="kbd-chip">Ctrl K</span>
      </button>

      <button
        type="button"
        class="icon-btn"
        :aria-label="theme === 'dark' ? '切換至淺色紙張主題' : '切換至深色墨水主題'"
        :aria-pressed="theme === 'dark'"
        @click="emit('toggle-theme')"
      >
        <svg v-if="theme === 'dark'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </button>
    </div>
  </header>
</template>
