<script setup>
import { ref, computed, watch } from 'vue';
import {
  ALL_CHAPTERS,
  ALL_EXAMPLES,
  getPrimaryLessonForChapter,
} from '../data/curriculumRepository.js';
import { renderInlineMath, renderMarkdownWithMath } from '../utils/mathMarkdown.js';

const props = defineProps({
  initialExampleId: { type: String, default: '' },
  practicedExamples: { type: Object, required: true }, // Set<string>
});

const emit = defineEmits(['toggle-practiced', 'open-lesson', 'select-example']);

const selectedChapter = ref('all');
const filterErrata = ref(false);
const filterSupplement = ref(false);
const searchQuery = ref('');
const selfTestMode = ref(false);
const isSolutionRevealed = ref(true);
const activeExampleId = ref(props.initialExampleId || ALL_EXAMPLES[0]?.id || '');

watch(
  () => props.initialExampleId,
  (newId) => {
    if (!newId) return;
    activeExampleId.value = newId;
    const found = ALL_EXAMPLES.find((e) => e.id === newId);
    if (found) {
      selectedChapter.value = 'all';
      filterErrata.value = false;
      filterSupplement.value = false;
      searchQuery.value = '';
    }
  }
);

const filteredExamples = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return ALL_EXAMPLES.filter((ex) => {
    if (selectedChapter.value !== 'all' && ex.chapter_id !== selectedChapter.value) {
      return false;
    }
    if (filterErrata.value && !ex.has_errata) return false;
    if (filterSupplement.value && !ex.has_supplement) return false;
    if (!q) return true;
    const hay = `${ex.title} ${ex.code_label} ${ex.page_label} ${ex.chapter_title} ${ex.problem_preview} ${(ex.keywords || []).join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
});

const activeExample = computed(() => {
  const exact = filteredExamples.value.find((e) => e.id === activeExampleId.value);
  return exact || filteredExamples.value[0] || ALL_EXAMPLES[0];
});

watch(activeExample, () => {
  if (selfTestMode.value) {
    isSolutionRevealed.value = false;
  } else {
    isSolutionRevealed.value = true;
  }
});

watch(selfTestMode, (enabled) => {
  isSolutionRevealed.value = !enabled;
});

function selectExample(ex) {
  activeExampleId.value = ex.id;
  emit('select-example', ex.id);
}

const renderedPromptHtml = computed(() =>
  renderMarkdownWithMath(activeExample.value?.prompt_markdown || '')
);
const renderedFullHtml = computed(() =>
  renderMarkdownWithMath(activeExample.value?.full_markdown || '')
);

function jumpToChapterLesson(chapterId) {
  const lesson = getPrimaryLessonForChapter(chapterId);
  if (lesson) {
    emit('open-lesson', lesson.slug);
  }
}
</script>

<template>
  <main class="page-scroll">
    <div class="page-container">
      <div class="page-hero">
        <div>
          <h1>全冊 276 題例題題庫與勘誤詳解</h1>
          <p>完整收錄 14 份 Markdown 筆記（第 1 至 257 頁），保留所有紅字手寫勘誤與團隊補充推導，支援即時 KaTeX 數學公式渲染。</p>
        </div>

        <button
          type="button"
          class="filter-chip"
          :class="{ 'is-active': selfTestMode }"
          :aria-pressed="selfTestMode"
          @click="selfTestMode = !selfTestMode"
        >
          <span>{{ selfTestMode ? '測驗模式：已開啟（預設遮蔽詳解）' : '切換為自我測驗模式（遮蔽詳解）' }}</span>
        </button>
      </div>

      <div class="practice-toolbar">
        <label class="sr-only" for="practice-search">搜尋題目關鍵字或頁碼</label>
        <input
          id="practice-search"
          v-model="searchQuery"
          type="search"
          class="text-input"
          style="min-width: 240px; flex: 1; max-width: 340px;"
          placeholder="搜尋題目標題、頁碼（如 257）或關鍵字..."
        />

        <label class="sr-only" for="practice-chapter-select">篩選章節</label>
        <select id="practice-chapter-select" v-model="selectedChapter" class="text-input">
          <option value="all">全部章節（276 題）</option>
          <option v-for="ch in ALL_CHAPTERS" :key="ch.id" :value="ch.id">
            {{ String(ch.num).padStart(2, '0') }} · {{ ch.title }}（{{ ch.example_count }} 題）
          </option>
        </select>

        <button
          type="button"
          class="filter-chip"
          :class="{ 'is-active': filterErrata }"
          :aria-pressed="filterErrata"
          @click="filterErrata = !filterErrata"
        >
          僅看含紅字勘誤
        </button>

        <button
          type="button"
          class="filter-chip"
          :class="{ 'is-active': filterSupplement }"
          :aria-pressed="filterSupplement"
          @click="filterSupplement = !filterSupplement"
        >
          僅看空題與補充詳解
        </button>

        <span class="sidebar__count tabular" style="margin-left: auto;">
          符合 {{ filteredExamples.length }} / {{ ALL_EXAMPLES.length }} 題
        </span>
      </div>

      <div class="practice-grid">
        <div class="example-list" role="listbox" aria-label="例題清單">
          <button
            v-for="ex in filteredExamples"
            :key="ex.id"
            type="button"
            role="option"
            class="example-card-btn"
            :class="{ 'is-selected': activeExample?.id === ex.id }"
            :aria-selected="activeExample?.id === ex.id"
            @click="selectExample(ex)"
          >
            <div class="example-card-btn__top">
              <span class="tabular">#{{ ex.order }} · {{ ex.chapter_title }} · {{ ex.page_label }}</span>
              <span v-if="practicedExamples.has(ex.id)" class="tag-chip tag-chip--sage" style="height: 20px; padding: 0 7px;">已練</span>
            </div>
            <div class="example-card-btn__title" v-html="renderInlineMath(`${ex.code_label}：${ex.title}`)" />
            <div class="example-badges">
              <span v-if="ex.has_errata" class="mini-badge mini-badge--errata">紅字核對／勘誤</span>
              <span v-if="ex.has_supplement" class="mini-badge mini-badge--sup">補充參考解法</span>
              <span v-for="kw in (ex.keywords || []).slice(0, 3)" :key="kw" class="mini-badge">{{ kw }}</span>
            </div>
          </button>

          <div v-if="filteredExamples.length === 0" class="card" style="padding: 20px; text-align: center; color: var(--ink-3);">
            查無符合篩選條件的例題，請清除關鍵字或切換章節。
          </div>
        </div>

        <article v-if="activeExample" class="card example-reader">
          <div class="example-reader__head">
            <div>
              <div class="eyebrow tabular">
                #{{ activeExample.order }} · {{ activeExample.chapter_title }} · {{ activeExample.page_label }} · {{ activeExample.source_file }}
              </div>
              <h2 class="example-reader__title" v-html="renderInlineMath(`${activeExample.code_label}（${activeExample.title}）`)" />
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              <button
                type="button"
                class="btn-secondary"
                @click="jumpToChapterLesson(activeExample.chapter_id)"
              >
                前往本章互動視覺課
              </button>
              <button
                type="button"
                class="btn-primary"
                :aria-pressed="practicedExamples.has(activeExample.id)"
                @click="emit('toggle-practiced', activeExample.id)"
              >
                {{ practicedExamples.has(activeExample.id) ? '已標記練習完成' : '標記為已練習' }}
              </button>
            </div>
          </div>

          <div v-if="selfTestMode && !isSolutionRevealed">
            <div class="md-prose" v-html="renderedPromptHtml" />
            <div class="callout-note" style="margin-top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
              <span>測驗模式已隱藏完整推導與紅字核對，請先嘗試自行列式作答。</span>
              <button type="button" class="btn-primary" @click="isSolutionRevealed = true">
                展開完整詳解
              </button>
            </div>
          </div>

          <div v-else class="md-prose" v-html="renderedFullHtml" />
        </article>
      </div>
    </div>
  </main>
</template>
