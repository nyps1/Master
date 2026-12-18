<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
  labId: { type: String, required: true },
  sidebarTitle: { type: String, required: true },
  defaultExpandedChapters: { type: Array, default: () => [] },
  courseTree: { type: Array, required: true },
  currentLessonSlug: { type: String, required: true },
  currentChapterId: { type: String, required: true },
  completedLessons: { type: Object, required: true }, // Set<string>
  totalLessons: { type: Number, required: true },
  isDrawerOpen: { type: Boolean, default: false },
});

const emit = defineEmits(['select-lesson', 'close-drawer']);

const expandedChapters = ref(
  new Set([...props.defaultExpandedChapters, props.currentChapterId])
);

watch(
  () => props.labId,
  () => {
    expandedChapters.value = new Set([
      ...props.defaultExpandedChapters,
      props.currentChapterId,
    ]);
  }
);

watch(
  () => props.currentChapterId,
  (chapterId) => {
    if (chapterId && !expandedChapters.value.has(chapterId)) {
      const next = new Set(expandedChapters.value);
      next.add(chapterId);
      expandedChapters.value = next;
    }
  }
);

function toggleChapter(chapterId) {
  const next = new Set(expandedChapters.value);
  if (next.has(chapterId)) {
    next.delete(chapterId);
  } else {
    next.add(chapterId);
  }
  expandedChapters.value = next;
}

function getChapterDoneCount(chapter) {
  return chapter.lessons.filter((l) => props.completedLessons.has(l.slug)).length;
}

const completedCount = computed(() => props.completedLessons.size);
const progressPct = computed(() => {
  if (!props.totalLessons) return 0;
  return Math.round((completedCount.value / props.totalLessons) * 100);
});
</script>

<template>
  <div v-if="isDrawerOpen" class="drawer-scrim" @click="emit('close-drawer')" />

  <aside
    class="sidebar"
    :class="{ 'is-drawer-open': isDrawerOpen }"
    aria-label="課程目錄"
  >
    <div class="sidebar__head">
      <span class="sidebar__title">{{ sidebarTitle }}</span>
      <span class="sidebar__count tabular">{{ totalLessons }} 單元</span>
    </div>

    <div class="sidebar__tree" role="tree" aria-label="章節與單元樹狀選單">
      <div
        v-for="chapter in courseTree"
        :key="chapter.id"
        class="chapter-group"
        role="treeitem"
        :aria-expanded="expandedChapters.has(chapter.id)"
      >
        <button
          type="button"
          class="chapter-toggle"
          @click="toggleChapter(chapter.id)"
        >
          <span class="chapter-toggle__left">
            <svg
              class="chapter-chevron"
              :class="{ 'is-open': expandedChapters.has(chapter.id) }"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 4 10 8 6 12" />
            </svg>
            <span class="chapter-num-tag tabular">{{ String(chapter.num).padStart(2, '0') }}</span>
            <span class="chapter-name-text">{{ chapter.title }}</span>
          </span>
          <span class="chapter-ratio tabular">
            {{ getChapterDoneCount(chapter) }}/{{ chapter.lessons.length }}
          </span>
        </button>

        <div v-if="expandedChapters.has(chapter.id)" class="chapter-lessons" role="group">
          <button
            v-for="lesson in chapter.lessons"
            :key="lesson.slug"
            type="button"
            class="lesson-row"
            :class="{ 'is-active': lesson.slug === currentLessonSlug }"
            :aria-current="lesson.slug === currentLessonSlug ? 'page' : undefined"
            @click="emit('select-lesson', lesson.slug)"
          >
            <span class="lesson-row__label">{{ lesson.title }}</span>
            <span
              class="lesson-check"
              :class="{ 'is-done': completedLessons.has(lesson.slug) }"
              aria-hidden="true"
            >
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3.5 8.5 6.8 11.5 12.8 4.5" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>

    <div class="sidebar__foot">
      <div class="progress-pill" aria-label="總課程完成進度">
        <span class="progress-pill__label">進度</span>
        <div class="progress-pill__track" role="progressbar" :aria-valuenow="progressPct" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-pill__fill" :style="{ width: `${progressPct}%` }" />
        </div>
        <span class="progress-pill__val tabular">{{ completedCount }} / {{ totalLessons }}</span>
      </div>
    </div>
  </aside>
</template>
