/**
 * Centralized Dual-Lab Navigation, Hash Synchronization, Theme & Progress Composable.
 * Supports switching seamlessly between Discrete Lab (#/...) and OS Lab (#/os/...),
 * maintaining independent progress and last-visited lesson state per subject.
 */

import { ref, computed, onMounted, onUnmounted } from 'vue';
import { LABS, getLab } from '../data/curriculumRepository.js';

const STORAGE_THEME_KEY = 'discrete-lab-theme';
const STORAGE_SUBJECT_KEY = 'discrete-lab-active-subject';

const PROGRESS_KEYS = {
  discrete: {
    completed: 'discrete-lab-completed-lessons',
    practiced: 'discrete-lab-practice-done',
  },
  os: {
    completed: 'os-lab-completed-lessons',
    practiced: 'os-lab-practice-done',
  },
};

export function useCourseNavigation() {
  const activeSubject = ref('discrete'); // 'discrete' | 'os'
  const activeTab = ref('learn'); // 'learn' | 'practice' | 'cheatsheets' | 'progress'
  const theme = ref('light');
  const isSearchOpen = ref(false);
  const isSidebarDrawerOpen = ref(false);

  const cursorBySubject = ref({
    discrete: {
      slug: LABS.discrete.lessons[0]?.slug ?? 'truth-reverse',
      stepIndex: 0,
      exampleId: LABS.discrete.examples[0]?.id ?? '',
    },
    os: {
      slug: LABS.os.lessons[0]?.slug ?? 'os-roadmap-architecture',
      stepIndex: 0,
      exampleId: LABS.os.examples[0]?.id ?? '',
    },
  });

  const completedBySubject = ref({
    discrete: new Set(),
    os: new Set(),
  });

  const practicedBySubject = ref({
    discrete: new Set(),
    os: new Set(),
  });

  const currentLab = computed(() => getLab(activeSubject.value));
  const lessons = computed(() => currentLab.value.lessons);

  const currentCursor = computed(() => cursorBySubject.value[activeSubject.value]);
  const completedLessons = computed(() => completedBySubject.value[activeSubject.value]);
  const practicedExamples = computed(() => practicedBySubject.value[activeSubject.value]);

  const selectedExampleId = computed(() => currentCursor.value.exampleId);
  const currentStepIndex = computed(() => currentCursor.value.stepIndex);

  const currentLesson = computed(() => {
    const list = lessons.value;
    return list.find((item) => item.slug === currentCursor.value.slug) ?? list[0];
  });

  const currentLessonOrder = computed(() => {
    const idx = lessons.value.findIndex((item) => item.slug === currentLesson.value.slug);
    return idx >= 0 ? idx + 1 : 1;
  });

  const currentStep = computed(() => {
    const steps = currentLesson.value?.steps ?? [];
    const safeIdx = Math.max(0, Math.min(currentStepIndex.value, steps.length - 1));
    return steps[safeIdx];
  });

  const nextLesson = computed(() => {
    const list = lessons.value;
    const idx = list.findIndex((item) => item.slug === currentLesson.value.slug);
    return idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
  });

  const prevLesson = computed(() => {
    const list = lessons.value;
    const idx = list.findIndex((item) => item.slug === currentLesson.value.slug);
    return idx > 0 ? list[idx - 1] : null;
  });

  function updateCursor(subjectId, patch) {
    cursorBySubject.value = {
      ...cursorBySubject.value,
      [subjectId]: {
        ...cursorBySubject.value[subjectId],
        ...patch,
      },
    };
  }

  function applySubjectAppearance(subjectId) {
    const lab = getLab(subjectId);
    document.documentElement.setAttribute('data-subject', lab.id);
    document.title = lab.meta.pageTitle;
    try {
      window.localStorage.setItem(STORAGE_SUBJECT_KEY, lab.id);
    } catch {
      // Ignore storage restrictions
    }
  }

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

  function persistProgress(subjectId = activeSubject.value) {
    const keys = PROGRESS_KEYS[subjectId];
    if (!keys) return;
    try {
      window.localStorage.setItem(
        keys.completed,
        JSON.stringify(Array.from(completedBySubject.value[subjectId]))
      );
      window.localStorage.setItem(
        keys.practiced,
        JSON.stringify(Array.from(practicedBySubject.value[subjectId]))
      );
    } catch {
      // Ignore private browsing storage error
    }
  }

  function markLessonComplete(slug, subjectId = activeSubject.value) {
    const next = new Set(completedBySubject.value[subjectId]);
    next.add(slug);
    completedBySubject.value = {
      ...completedBySubject.value,
      [subjectId]: next,
    };
    persistProgress(subjectId);
  }

  function togglePracticeDone(exampleId) {
    const subjectId = activeSubject.value;
    const next = new Set(practicedBySubject.value[subjectId]);
    if (next.has(exampleId)) {
      next.delete(exampleId);
    } else {
      next.add(exampleId);
    }
    practicedBySubject.value = {
      ...practicedBySubject.value,
      [subjectId]: next,
    };
    persistProgress(subjectId);
  }

  function resetAllProgress() {
    const subjectId = activeSubject.value;
    completedBySubject.value = {
      ...completedBySubject.value,
      [subjectId]: new Set(),
    };
    practicedBySubject.value = {
      ...practicedBySubject.value,
      [subjectId]: new Set(),
    };
    persistProgress(subjectId);
  }

  function hashPrefix(subjectId = activeSubject.value) {
    return subjectId === 'os' ? '#/os/' : '#/';
  }

  function writeHash(hashValue) {
    if (window.location.hash !== hashValue) {
      window.location.hash = hashValue;
    }
  }

  function writeCurrentHash() {
    const prefix = hashPrefix(activeSubject.value);
    if (activeTab.value === 'learn') {
      writeHash(`${prefix}${currentLesson.value.slug}/${currentStepIndex.value + 1}`);
      return;
    }
    if (activeTab.value === 'practice') {
      if (selectedExampleId.value) {
        writeHash(`${prefix}practice/${selectedExampleId.value}`);
      } else {
        writeHash(`${prefix}practice`);
      }
      return;
    }
    writeHash(`${prefix}${activeTab.value}`);
  }

  function switchSubject(nextSubject) {
    const normalized = nextSubject === 'os' ? 'os' : 'discrete';
    if (activeSubject.value === normalized) return;
    activeSubject.value = normalized;
    isSidebarDrawerOpen.value = false;
    isSearchOpen.value = false;
    applySubjectAppearance(normalized);
    writeCurrentHash();
  }

  function toggleSubject() {
    switchSubject(activeSubject.value === 'discrete' ? 'os' : 'discrete');
  }

  function goToLesson(slug, stepOneBased = 1) {
    const subjectId = activeSubject.value;
    const target = lessons.value.find((item) => item.slug === slug);
    if (!target) return;
    activeTab.value = 'learn';
    const bounded = Math.max(1, Math.min(stepOneBased, target.steps.length));
    updateCursor(subjectId, { slug: target.slug, stepIndex: bounded - 1 });
    isSidebarDrawerOpen.value = false;
    writeHash(`${hashPrefix(subjectId)}${target.slug}/${bounded}`);
  }

  function goToStep(stepZeroBased) {
    const subjectId = activeSubject.value;
    const lesson = currentLesson.value;
    if (!lesson) return;
    const bounded = Math.max(0, Math.min(stepZeroBased, lesson.steps.length - 1));
    updateCursor(subjectId, { stepIndex: bounded });
    if (bounded === lesson.steps.length - 1) {
      markLessonComplete(lesson.slug, subjectId);
    }
    writeHash(`${hashPrefix(subjectId)}${lesson.slug}/${bounded + 1}`);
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
    const subjectId = activeSubject.value;
    const prefix = hashPrefix(subjectId);
    activeTab.value = tabName;
    isSidebarDrawerOpen.value = false;
    if (tabName === 'learn') {
      writeHash(`${prefix}${currentLesson.value.slug}/${currentStepIndex.value + 1}`);
      return;
    }
    if (tabName === 'practice') {
      if (exampleId) {
        updateCursor(subjectId, { exampleId });
        writeHash(`${prefix}practice/${exampleId}`);
      } else {
        writeHash(`${prefix}practice`);
      }
      return;
    }
    writeHash(`${prefix}${tabName}`);
  }

  function parseHashLocation() {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    if (!raw) {
      applySubjectAppearance(activeSubject.value);
      writeCurrentHash();
      return;
    }

    let parts = raw.split('/').filter(Boolean);
    let subjectId = 'discrete';
    if (parts[0] === 'os') {
      subjectId = 'os';
      parts = parts.slice(1);
    } else if (parts[0] === 'discrete') {
      subjectId = 'discrete';
      parts = parts.slice(1);
    }

    activeSubject.value = subjectId;
    applySubjectAppearance(subjectId);
    const lab = getLab(subjectId);

    const head = parts[0];
    if (!head) {
      activeTab.value = 'learn';
      const firstLesson = lab.lessons[0];
      updateCursor(subjectId, { slug: firstLesson.slug, stepIndex: 0 });
      writeHash(`${hashPrefix(subjectId)}${firstLesson.slug}/1`);
      return;
    }

    if (head === 'practice') {
      activeTab.value = 'practice';
      if (parts[1]) {
        updateCursor(subjectId, { exampleId: parts[1] });
      }
      return;
    }
    if (head === 'cheatsheets' || head === 'progress') {
      activeTab.value = head;
      return;
    }

    const matchedLesson = lab.lessons.find((item) => item.slug === head);
    if (matchedLesson) {
      activeTab.value = 'learn';
      const stepNum = Number.parseInt(parts[1] ?? '1', 10);
      const safeIdx = Number.isNaN(stepNum)
        ? 0
        : Math.max(0, Math.min(stepNum - 1, matchedLesson.steps.length - 1));
      updateCursor(subjectId, { slug: matchedLesson.slug, stepIndex: safeIdx });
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
      applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

      const savedSubject = window.localStorage.getItem(STORAGE_SUBJECT_KEY);
      if (!window.location.hash && (savedSubject === 'os' || savedSubject === 'discrete')) {
        activeSubject.value = savedSubject;
      }

      for (const subjectId of ['discrete', 'os']) {
        const keys = PROGRESS_KEYS[subjectId];
        const savedDone = JSON.parse(window.localStorage.getItem(keys.completed) || '[]');
        if (Array.isArray(savedDone)) {
          completedBySubject.value[subjectId] = new Set(savedDone);
        }
        const savedPractice = JSON.parse(window.localStorage.getItem(keys.practiced) || '[]');
        if (Array.isArray(savedPractice)) {
          practicedBySubject.value[subjectId] = new Set(savedPractice);
        }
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
    activeSubject,
    currentLab,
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
    switchSubject,
    toggleSubject,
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
