<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue';
import { renderInlineMath, renderMarkdownWithMath } from '../utils/mathMarkdown.js';
import { renderMermaidInContainer } from '../composables/useMermaidRenderer.js';

const props = defineProps({
  lab: { type: Object, required: true },
  theme: { type: String, default: 'light' },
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
const activeExampleId = ref(props.initialExampleId || props.lab.examples[0]?.id || '');
const readerEl = ref(null);

watch(
  () => props.lab.id,
  () => {
    selectedChapter.value = 'all';
    filterErrata.value = false;
    filterSupplement.value = false;
    searchQuery.value = '';
    const matchInNewLab = props.lab.examples.find((e) => e.id === props.initialExampleId);
    activeExampleId.value = matchInNewLab?.id || props.lab.examples[0]?.id || '';
  }
);

watch(
  () => props.initialExampleId,
  (newId) => {
    if (!newId || newId === activeExampleId.value) return;
    const found = props.lab.examples.find((e) => e.id === newId);
    if (found) {
      activeExampleId.value = newId;
      const visibleInCurrentFilter = filteredExamples.value.some((e) => e.id === newId);
      if (!visibleInCurrentFilter) {
        selectedChapter.value = 'all';
        filterErrata.value = false;
        filterSupplement.value = false;
        searchQuery.value = '';
      }
    }
  }
);

const filteredExamples = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return props.lab.examples.filter((ex) => {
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
  return exact || filteredExamples.value[0] || props.lab.examples[0];
});

watch(activeExample, () => {
  isSolutionRevealed.value = !selfTestMode.value;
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

async function hydrateDiagrams() {
  await nextTick();
  await renderMermaidInContainer(readerEl.value, props.theme, props.lab.id);
}

onMounted(hydrateDiagrams);

watch(
  [renderedFullHtml, renderedPromptHtml, isSolutionRevealed, () => props.theme, () => props.lab.id],
  hydrateDiagrams
);

function jumpToChapterLesson(chapterId) {
  const lesson = props.lab.getPrimaryLessonForChapter(chapterId);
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
          <h1>{{ lab.meta.practiceHeroTitle }}</h1>
          <p>{{ lab.meta.practiceHeroDesc }}</p>
        </div>

        <button
          type="button"
          class="filter-chip"
          :class="{ 'is-active': selfTestMode }"
          :aria-pressed="selfTestMode"
          @click="selfTestMode = !selfTestMode"
        >
          <span>{{ selfTestMode ? lab.meta.selfTestOnLabel : lab.meta.selfTestOffLabel }}</span>
        </button>
      </div>

      <div class="practice-toolbar">
        <label class="sr-only" for="practice-search">搜尋關鍵字或頁碼</label>
        <input
          id="practice-search"
          v-model="searchQuery"
          type="search"
          class="text-input"
          style="min-width: 240px; flex: 1; max-width: 340px;"
          :placeholder="lab.meta.practiceSearchPlaceholder"
        />

        <label class="sr-only" for="practice-chapter-select">篩選章節</label>
        <select id="practice-chapter-select" v-model="selectedChapter" class="text-input">
          <option value="all">{{ lab.meta.practiceAllChaptersLabel }}</option>
          <option v-for="ch in lab.chapters" :key="ch.id" :value="ch.id">
            {{ String(ch.num).padStart(2, '0') }} · {{ ch.title }}（{{ ch.example_count }} {{ lab.meta.itemUnit }}）
          </option>
        </select>

        <button
          type="button"
          class="filter-chip"
          :class="{ 'is-active': filterErrata }"
          :aria-pressed="filterErrata"
          @click="filterErrata = !filterErrata"
        >
          {{ lab.meta.filterPrimaryLabel }}
        </button>

        <button
          type="button"
          class="filter-chip"
          :class="{ 'is-active': filterSupplement }"
          :aria-pressed="filterSupplement"
          @click="filterSupplement = !filterSupplement"
        >
          {{ lab.meta.filterSecondaryLabel }}
        </button>

        <span class="sidebar__count tabular" style="margin-left: auto;">
          符合 {{ filteredExamples.length }} / {{ lab.examples.length }} {{ lab.meta.itemUnit }}
        </span>
      </div>

      <div class="practice-grid">
        <div class="example-list" role="listbox" aria-label="內容清單">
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
              <span v-if="practicedExamples.has(ex.id)" class="tag-chip tag-chip--sage" style="height: 20px; padding: 0 7px;">
                {{ lab.meta.doneShortLabel }}
              </span>
            </div>
            <div class="example-card-btn__title" v-html="renderInlineMath(`${ex.code_label}：${ex.title}`)" />
            <div class="example-badges">
              <span v-if="ex.star_level > 0" class="mini-badge mini-badge--star">
                {{ '★'.repeat(Math.min(5, ex.star_level)) }}
              </span>
              <span v-if="ex.has_errata" class="mini-badge mini-badge--errata">
                {{ lab.meta.primaryBadgeLabel }}
              </span>
              <span v-if="ex.has_supplement" class="mini-badge mini-badge--sup">
                {{ lab.meta.secondaryBadgeLabel }}
              </span>
              <span v-for="kw in (ex.keywords || []).slice(0, 3)" :key="kw" class="mini-badge">{{ kw }}</span>
            </div>
          </button>

          <div v-if="filteredExamples.length === 0" class="card" style="padding: 20px; text-align: center; color: var(--ink-3);">
            查無符合篩選條件的內容，請清除關鍵字或切換章節。
          </div>
        </div>

        <article v-if="activeExample" ref="readerEl" class="card example-reader">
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
                {{ practicedExamples.has(activeExample.id) ? lab.meta.markedDoneLabel : lab.meta.markDoneLabel }}
              </button>
            </div>
          </div>

          <div v-if="selfTestMode && !isSolutionRevealed">
            <div class="md-prose" v-html="renderedPromptHtml" />
            <div class="callout-note" style="margin-top: 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
              <span>{{ lab.meta.selfTestNotice }}</span>
              <button type="button" class="btn-primary" @click="isSolutionRevealed = true">
                {{ lab.meta.selfTestRevealBtn }}
              </button>
            </div>
          </div>

          <div v-else class="md-prose" v-html="renderedFullHtml" />
        </article>
      </div>
    </div>
  </main>
</template>
