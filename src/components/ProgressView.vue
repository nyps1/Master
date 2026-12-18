<script setup>
import { ref, computed } from 'vue';
import { ALL_EXAMPLES, ALL_LESSONS } from '../data/curriculumRepository.js';

const props = defineProps({
  courseTree: { type: Array, required: true },
  completedLessons: { type: Object, required: true }, // Set<string>
  practicedExamples: { type: Object, required: true }, // Set<string>
});

const emit = defineEmits(['open-lesson', 'open-practice', 'reset-progress']);

const confirmReset = ref(false);

const lessonPct = computed(() =>
  Math.round((props.completedLessons.size / ALL_LESSONS.length) * 100)
);
const examplePct = computed(() =>
  Math.round((props.practicedExamples.size / ALL_EXAMPLES.length) * 100)
);

const nextIncompleteLesson = computed(() => {
  return ALL_LESSONS.find((l) => !props.completedLessons.has(l.slug)) || ALL_LESSONS[0];
});

function chapterPracticedCount(chapterId) {
  return ALL_EXAMPLES.filter(
    (e) => e.chapter_id === chapterId && props.practicedExamples.has(e.id)
  ).length;
}

function handleConfirmReset() {
  emit('reset-progress');
  confirmReset.value = false;
}
</script>

<template>
  <main class="page-scroll">
    <div class="page-container">
      <div class="page-hero">
        <div>
          <h1>個人學習進度儀表板</h1>
          <p>所有課程完成紀錄與題庫練習勾選均儲存在瀏覽器本機 localStorage，重新整理不遺失。</p>
        </div>

        <div style="display: flex; gap: 10px; align-items: center;">
          <button
            type="button"
            class="btn-primary"
            @click="emit('open-lesson', nextIncompleteLesson.slug)"
          >
            繼續下一堂：{{ nextIncompleteLesson.title }} →
          </button>

          <button
            v-if="!confirmReset"
            type="button"
            class="btn-secondary"
            @click="confirmReset = true"
          >
            重設全部進度
          </button>
          <div v-else style="display: flex; gap: 6px; align-items: center;">
            <button type="button" class="btn-primary" @click="handleConfirmReset">
              確認清除
            </button>
            <button type="button" class="btn-secondary" @click="confirmReset = false">
              取消
            </button>
          </div>
        </div>
      </div>

      <section class="progress-stats-row" aria-label="學習統計總覽">
        <div class="card stat-card">
          <div class="eyebrow">互動視覺單元</div>
          <div class="stat-card__num tabular">{{ completedLessons.size }} / {{ ALL_LESSONS.length }}</div>
          <div class="sidebar__count tabular">完成率 {{ lessonPct }}%</div>
        </div>
        <div class="card stat-card">
          <div class="eyebrow">題庫練習進度</div>
          <div class="stat-card__num tabular">{{ practicedExamples.size }} / {{ ALL_EXAMPLES.length }}</div>
          <div class="sidebar__count tabular">覆蓋率 {{ examplePct }}%</div>
        </div>
        <div class="card stat-card">
          <div class="eyebrow">收錄原筆記頁數</div>
          <div class="stat-card__num tabular">257 頁</div>
          <div class="sidebar__count">第 01 至 13 章完整對應</div>
        </div>
      </section>

      <section class="cheatsheet-grid" aria-label="各章節完成明細">
        <article v-for="ch in courseTree" :key="ch.id" class="card cheat-card">
          <div class="cheat-card__head">
            <div>
              <div class="eyebrow tabular">CH {{ String(ch.num).padStart(2, '0') }} · {{ ch.page_range }}</div>
              <h2 class="cheat-card__title">{{ ch.title }}</h2>
            </div>
            <span class="kbd-chip tabular">
              {{ ch.lessons.filter((l) => completedLessons.has(l.slug)).length }} / {{ ch.lessons.length }} 課
            </span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 6px;">
            <button
              v-for="lesson in ch.lessons"
              :key="lesson.slug"
              type="button"
              class="fact-row"
              :class="{ 'is-active': completedLessons.has(lesson.slug) }"
              style="width: 100%; border-style: solid; cursor: pointer;"
              @click="emit('open-lesson', lesson.slug)"
            >
              <span class="fact-row__key">{{ lesson.title }}</span>
              <span class="fact-row__val">{{ completedLessons.has(lesson.slug) ? '已完成' : '開始' }}</span>
            </button>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 4px; font-size: 12.5px; color: var(--ink-3);">
            <span class="tabular">題庫已練：{{ chapterPracticedCount(ch.id) }} / {{ ch.example_count }} 題</span>
            <button
              type="button"
              class="btn-secondary"
              style="height: 28px; padding: 0 10px; font-size: 12px;"
              @click="emit('open-practice', ch.id)"
            >
              檢視本章例題
            </button>
          </div>
        </article>
      </section>
    </div>
  </main>
</template>
