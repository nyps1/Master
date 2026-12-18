<script setup>
import { computed } from 'vue';
import {
  ALL_LESSONS,
  TOTAL_EXAMPLES_COUNT,
  getChapterById,
  getCourseTree,
  getExamplesByChapter,
} from './data/curriculumRepository.js';
import { useCourseNavigation } from './composables/useCourseNavigation.js';
import TopBar from './components/TopBar.vue';
import CourseSidebar from './components/CourseSidebar.vue';
import IsometricStage from './components/IsometricStage.vue';
import LessonStepper from './components/LessonStepper.vue';
import RightRail from './components/RightRail.vue';
import PracticeView from './components/PracticeView.vue';
import CheatsheetsView from './components/CheatsheetsView.vue';
import ProgressView from './components/ProgressView.vue';
import SearchModal from './components/SearchModal.vue';

const courseTree = getCourseTree();

const {
  activeTab,
  currentLesson,
  currentLessonOrder,
  currentStepIndex,
  currentStep,
  nextLesson,
  selectedExampleId,
  theme,
  completedLessons,
  practicedExamples,
  isSearchOpen,
  isSidebarDrawerOpen,
  toggleTheme,
  goToLesson,
  goToStep,
  goNext,
  goPrev,
  switchTab,
  togglePracticeDone,
  resetAllProgress,
} = useCourseNavigation(ALL_LESSONS);

const currentChapter = computed(() => getChapterById(currentLesson.value.chapterId));
const firstRelatedExampleId = computed(
  () => currentLesson.value?.relatedExampleIds?.[0] || ''
);
const relatedExamplesCount = computed(
  () => currentLesson.value?.relatedExampleIds?.length || 0
);

function openExampleInPractice(exampleId) {
  switchTab('practice', exampleId);
}

function openChapterExamples(chapterId) {
  const firstInChapter = getExamplesByChapter(chapterId)[0];
  switchTab('practice', firstInChapter?.id || '');
}
</script>

<template>
  <div class="app-shell">
    <TopBar
      :active-tab="activeTab"
      :theme="theme"
      :total-examples="TOTAL_EXAMPLES_COUNT"
      :is-sidebar-open="isSidebarDrawerOpen"
      @switch-tab="switchTab"
      @open-search="isSearchOpen = true"
      @toggle-theme="toggleTheme"
      @toggle-sidebar="isSidebarDrawerOpen = !isSidebarDrawerOpen"
    />

    <div class="reference-banner" role="note" aria-label="設計參考來源說明">
      <span class="reference-banner__badge">設計參考</span>
      <span class="reference-banner__text">
        本網站係參考
        <a
          class="reference-banner__link"
          href="https://byte-sized-algorithms.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
        >
          https://byte-sized-algorithms.vercel.app
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
        之互動視覺化設計風格與架構所製作
      </span>
    </div>

    <!-- Primary 3-Column Learn Workspace -->
    <div v-if="activeTab === 'learn'" class="workspace">
      <CourseSidebar
        :course-tree="courseTree"
        :current-lesson-slug="currentLesson.slug"
        :current-chapter-id="currentLesson.chapterId"
        :completed-lessons="completedLessons"
        :total-lessons="ALL_LESSONS.length"
        :is-drawer-open="isSidebarDrawerOpen"
        @select-lesson="(slug) => goToLesson(slug, 1)"
        @close-drawer="isSidebarDrawerOpen = false"
      />

      <main class="center-col">
        <div class="lesson-header">
          <h1 class="lesson-title">{{ currentLesson.title }}</h1>

          <div class="lesson-breadcrumb" aria-label="課程章節與進度位置">
            <span class="crumb-badge tabular">
              {{ String(currentChapter?.num || 1).padStart(2, '0') }}
            </span>
            <span class="crumb-text">{{ currentChapter?.title }}</span>
            <span class="crumb-sep" aria-hidden="true">/</span>
            <span class="crumb-meta tabular">
              LESSON {{ currentLessonOrder }} OF {{ ALL_LESSONS.length }}
            </span>

            <!-- Signature Mini Isometric 3-Step Staircase -->
            <svg width="26" height="22" viewBox="0 0 28 24" aria-hidden="true">
              <polygon points="4,17 11,13 18,17 11,21" fill="var(--iso-top)" stroke="var(--iso-stroke)" stroke-width="1" />
              <polygon points="10,12 17,8 24,12 17,16" fill="var(--coral-100)" stroke="var(--coral)" stroke-width="1" />
              <polygon points="15,7 22,3 27,6 20,10" fill="var(--coral)" stroke="var(--coral-ink)" stroke-width="1" />
            </svg>
          </div>
        </div>

        <IsometricStage
          :step="currentStep"
          :source-summary="currentLesson.sourceSummary"
          :first-example-id="firstRelatedExampleId"
          @open-source="openExampleInPractice"
        />

        <LessonStepper
          :steps="currentLesson.steps"
          :current-index="currentStepIndex"
          @select-step="goToStep"
          @prev="goPrev"
          @next="goNext"
        />
      </main>

      <RightRail
        :lesson="currentLesson"
        :step="currentStep"
        :step-index="currentStepIndex"
        :next-lesson="nextLesson"
        :related-examples-count="relatedExamplesCount"
        :first-example-id="firstRelatedExampleId"
        @prev="goPrev"
        @next="goNext"
        @open-related="openExampleInPractice"
      />
    </div>

    <!-- Secondary Views -->
    <PracticeView
      v-else-if="activeTab === 'practice'"
      :initial-example-id="selectedExampleId"
      :practiced-examples="practicedExamples"
      @toggle-practiced="togglePracticeDone"
      @open-lesson="(slug) => goToLesson(slug, 1)"
      @select-example="(id) => switchTab('practice', id)"
    />

    <CheatsheetsView
      v-else-if="activeTab === 'cheatsheets'"
      @open-lesson="(slug) => goToLesson(slug, 1)"
    />

    <ProgressView
      v-else-if="activeTab === 'progress'"
      :course-tree="courseTree"
      :completed-lessons="completedLessons"
      :practiced-examples="practicedExamples"
      @open-lesson="(slug) => goToLesson(slug, 1)"
      @open-practice="openChapterExamples"
      @reset-progress="resetAllProgress"
    />

    <!-- Ctrl+K Global Command Palette -->
    <SearchModal
      :is-open="isSearchOpen"
      @close="isSearchOpen = false"
      @select-lesson="(slug) => goToLesson(slug, 1)"
      @select-example="openExampleInPractice"
    />
  </div>
</template>
