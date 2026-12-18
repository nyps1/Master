<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  lab: { type: Object, required: true },
  completedLessons: { type: Object, required: true }, // Set<string>
  practicedExamples: { type: Object, required: true }, // Set<string>
});

const emit = defineEmits(['open-lesson', 'open-practice', 'reset-progress']);

const confirmReset = ref(false);

const lessonPct = computed(() =>
  props.lab.lessons.length
    ? Math.round((props.completedLessons.size / props.lab.lessons.length) * 100)
    : 0
);
const examplePct = computed(() =>
  props.lab.examples.length
    ? Math.round((props.practicedExamples.size / props.lab.examples.length) * 100)
    : 0
);

const nextIncompleteLesson = computed(() => {
  return (
    props.lab.lessons.find((l) => !props.completedLessons.has(l.slug)) ||
    props.lab.lessons[0]
  );
});

function chapterPracticedCount(chapterId) {
  return props.lab.examples.filter(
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
          <h1>{{ lab.meta.subjectName }}個人學習進度儀表板</h1>
          <p>各科課程完成紀錄與研讀勾選獨立儲存於瀏覽器本機 localStorage，切換科目或重新整理皆不遺失。</p>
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
            重設本科進度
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
          <div class="stat-card__num tabular">{{ completedLessons.size }} / {{ lab.lessons.length }}</div>
          <div class="sidebar__count tabular">完成率 {{ lessonPct }}%</div>
        </div>
        <div class="card stat-card">
          <div class="eyebrow">{{ lab.meta.progressPracticeTitle }}</div>
          <div class="stat-card__num tabular">{{ practicedExamples.size }} / {{ lab.examples.length }}</div>
          <div class="sidebar__count tabular">覆蓋率 {{ examplePct }}%</div>
        </div>
        <div class="card stat-card">
          <div class="eyebrow">收錄原筆記頁數</div>
          <div class="stat-card__num tabular">{{ lab.meta.progressPagesNum }}</div>
          <div class="sidebar__count">{{ lab.meta.progressPagesDesc }}</div>
        </div>
      </section>

      <section class="cheatsheet-grid" aria-label="各章節完成明細">
        <article v-for="ch in lab.courseTree" :key="ch.id" class="card cheat-card">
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
            <span class="tabular">{{ lab.meta.progressChapterPrefix }}：{{ chapterPracticedCount(ch.id) }} / {{ ch.example_count }} {{ lab.meta.itemUnit }}</span>
            <button
              type="button"
              class="btn-secondary"
              style="height: 28px; padding: 0 10px; font-size: 12px;"
              @click="emit('open-practice', ch.id)"
            >
              {{ lab.meta.progressChapterBtn }}
            </button>
          </div>
        </article>
      </section>
    </div>
  </main>
</template>
