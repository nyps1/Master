/**
 * Centralized Navigation, Hash Synchronization, Theme & Progress Composable.
 * Strictly registers window listeners onMounted and cleans them up onUnmounted.
 */

import { ref, computed, onMounted, onUnmounted } from 'vue';

const STORAGE_THEME_KEY = 'discrete-lab-theme';
const STORAGE_COMPLETED_KEY = 'discrete-lab-completed-lessons';
const STORAGE_PRACTICE_DONE_KEY = 'discrete-lab-practice-done';

export function useCourseNavigation(lessons) {
  const activeTab = ref('learn'); // 'learn' | 'practice' | 'cheatsheets' | 'progress'
  const currentLessonSlug = ref(lessons[0]?.slug ?? 'truth-reverse');
  const currentStepIndex = ref(0);
  const selectedExampleId = ref('');
  const theme = ref('light');
  const completedLessons = ref(new Set());
  const practicedExamples = ref(new Set());
  const isSearchOpen = ref(false);
  const isSidebarDrawerOpen = ref(false);

  const currentLesson = computed(() => {
    return lessons.find((item) => item.slug === currentLessonSlug.value) ?? lessons[0];
  });

  const currentLessonOrder = computed(() => {
    const idx = lessons.findIndex((item) => item.slug === currentLesson.value.slug);
    return idx >= 0 ? idx + 1 : 1;
  });

  const currentStep = computed(() => {
    const steps = currentLesson.value?.steps ?? [];
    const safeIdx = Math.max(0, Math.min(currentStepIndex.value, steps.length - 1));
    return steps[safeIdx];
  });

  const nextLesson = computed(() => {
    const idx = lessons.findIndex((item) => item.slug === currentLesson.value.slug);
    return idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null;
  });

  const prevLesson = computed(() => {
    const idx = lessons.findIndex((item) => item.slug === currentLesson.value.slug);
    return idx > 0 ? lessons[idx - 1] : null;
  });

  function applyTheme(nextTheme) {
    theme.value = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme.value);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.value === 'dark' ? '#0b0c0e' : '#f7f4ee');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme.value);
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function toggleTheme() {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark');
  }

  function persistProgress() {
    try {
      window.localStorage.setItem(
        STORAGE_COMPLETED_KEY,
        JSON.stringify(Array.from(completedLessons.value))
      );
      window.localStorage.setItem(
        STORAGE_PRACTICE_DONE_KEY,
        JSON.stringify(Array.from(practicedExamples.value))
      );
    } catch {
      // Ignore private browsing storage error
    }
  }

  function markLessonComplete(slug) {
    const next = new Set(completedLessons.value);
    next.add(slug);
    completedLessons.value = next;
    persistProgress();
  }

  function togglePracticeDone(exampleId) {
    const next = new Set(practicedExamples.value);
    if (next.has(exampleId)) {
      next.delete(exampleId);
    } else {
      next.add(exampleId);
    }
    practicedExamples.value = next;
    persistProgress();
  }

  function resetAllProgress() {
    completedLessons.value = new Set();
    practicedExamples.value = new Set();
    persistProgress();
  }

  function writeHash(hashValue) {
    if (window.location.hash !== hashValue) {
      window.location.hash = hashValue;
    }
  }

  function goToLesson(slug, stepOneBased = 1) {
    const target = lessons.find((item) => item.slug === slug);
    if (!target) return;
    activeTab.value = 'learn';
    currentLessonSlug.value = target.slug;
    const bounded = Math.max(1, Math.min(stepOneBased, target.steps.length));
    currentStepIndex.value = bounded - 1;
    isSidebarDrawerOpen.value = false;
    writeHash(`#/${target.slug}/${bounded}`);
  }

  function goToStep(stepZeroBased) {
    const lesson = currentLesson.value;
    if (!lesson) return;
    const bounded = Math.max(0, Math.min(stepZeroBased, lesson.steps.length - 1));
    currentStepIndex.value = bounded;
    if (bounded === lesson.steps.length - 1) {
      markLessonComplete(lesson.slug);
    }
    writeHash(`#/${lesson.slug}/${bounded + 1}`);
  }

  function goNext() {
    const lesson = currentLesson.value;
    if (!lesson) return;
    if (currentStepIndex.value < lesson.steps.length - 1) {
      goToStep(currentStepIndex.value + 1);
    } else {
      markLessonComplete(lesson.slug);
      if (nextLesson.value) {
        goToLesson(nextLesson.value.slug, 1);
      }
    }
  }

  function goPrev() {
    if (currentStepIndex.value > 0) {
      goToStep(currentStepIndex.value - 1);
    } else if (prevLesson.value) {
      goToLesson(prevLesson.value.slug, prevLesson.value.steps.length);
    }
  }

  function switchTab(tabName, exampleId = '') {
    activeTab.value = tabName;
    isSidebarDrawerOpen.value = false;
    if (tabName === 'learn') {
      writeHash(`#/${currentLesson.value.slug}/${currentStepIndex.value + 1}`);
      return;
    }
    if (tabName === 'practice') {
      if (exampleId) {
        selectedExampleId.value = exampleId;
        writeHash(`#/practice/${exampleId}`);
      } else {
        writeHash('#/practice');
      }
      return;
    }
    writeHash(`#/${tabName}`);
  }

  function parseHashLocation() {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (!raw) {
      writeHash(`#/${lessons[0].slug}/1`);
      return;
    }
    const parts = raw.split('/').filter(Boolean);
    const head = parts[0];

    if (head === 'practice') {
      activeTab.value = 'practice';
      if (parts[1]) {
        selectedExampleId.value = parts[1];
      }
      return;
    }
    if (head === 'cheatsheets' || head === 'progress') {
      activeTab.value = head;
      return;
    }

    const matchedLesson = lessons.find((item) => item.slug === head);
    if (matchedLesson) {
      activeTab.value = 'learn';
      currentLessonSlug.value = matchedLesson.slug;
      const stepNum = Number.parseInt(parts[1] ?? '1', 10);
      const safeIdx = Number.isNaN(stepNum)
        ? 0
        : Math.max(0, Math.min(stepNum - 1, matchedLesson.steps.length - 1));
      currentStepIndex.value = safeIdx;
    }
  }

  function handleKeydown(event) {
    const targetTag = event.target?.tagName?.toLowerCase();
    const isTyping =
      targetTag === 'input' || targetTag === 'textarea' || event.target?.isContentEditable;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      isSearchOpen.value = !isSearchOpen.value;
      return;
    }

    if (event.key === 'Escape') {
      if (isSearchOpen.value) {
        isSearchOpen.value = false;
      } else if (isSidebarDrawerOpen.value) {
        isSidebarDrawerOpen.value = false;
      }
      return;
    }

    if (isTyping || isSearchOpen.value || activeTab.value !== 'learn') {
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    }
  }

  onMounted(() => {
    try {
      const savedTheme = window.localStorage.getItem(STORAGE_THEME_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        applyTheme(savedTheme);
      } else {
        applyTheme('light');
      }

      const savedDone = JSON.parse(window.localStorage.getItem(STORAGE_COMPLETED_KEY) || '[]');
      if (Array.isArray(savedDone)) {
        completedLessons.value = new Set(savedDone);
      }

      const savedPractice = JSON.parse(
        window.localStorage.getItem(STORAGE_PRACTICE_DONE_KEY) || '[]'
      );
      if (Array.isArray(savedPractice)) {
        practicedExamples.value = new Set(savedPractice);
      }
    } catch {
      applyTheme('light');
    }

    parseHashLocation();
    window.addEventListener('hashchange', parseHashLocation);
    window.addEventListener('keydown', handleKeydown);
  });

  onUnmounted(() => {
    window.removeEventListener('hashchange', parseHashLocation);
    window.removeEventListener('keydown', handleKeydown);
  });

  return {
    activeTab,
    currentLesson,
    currentLessonOrder,
    currentStepIndex,
    currentStep,
    nextLesson,
    prevLesson,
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
    markLessonComplete,
    togglePracticeDone,
    resetAllProgress,
  };
}
