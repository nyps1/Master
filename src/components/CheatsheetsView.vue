<script setup>
import { ref, watch, onMounted, nextTick } from 'vue';
import { renderInlineMath, renderMarkdownWithMath } from '../utils/mathMarkdown.js';
import { renderMermaidInContainer } from '../composables/useMermaidRenderer.js';

const props = defineProps({
  lab: { type: Object, required: true },
  theme: { type: String, default: 'light' },
});

const emit = defineEmits(['open-lesson']);

const expandedAppendixId = ref(props.lab.appendices[0]?.id || '');
const appendixSectionEl = ref(null);

watch(
  () => props.lab.id,
  () => {
    expandedAppendixId.value = props.lab.appendices[0]?.id || '';
  }
);

async function hydrateDiagrams() {
  await nextTick();
  await renderMermaidInContainer(appendixSectionEl.value, props.theme, props.lab.id);
}

onMounted(hydrateDiagrams);
watch([expandedAppendixId, () => props.theme, () => props.lab.id], hydrateDiagrams);

function renderFormula(tex) {
  return renderInlineMath(`$$${tex}$$`);
}

function openChapterLesson(chapterId) {
  const target = props.lab.getPrimaryLessonForChapter(chapterId);
  if (target) emit('open-lesson', target.slug);
}
</script>

<template>
  <main class="page-scroll">
    <div class="page-container">
      <div class="page-hero">
        <div>
          <h1>{{ lab.meta.cheatsheetHeroTitle }}</h1>
          <p>{{ lab.meta.cheatsheetHeroDesc }}</p>
        </div>
      </div>

      <section class="cheatsheet-grid" aria-label="章節公式速查卡片">
        <article v-for="sheet in lab.cheatsheets" :key="sheet.chapterId" class="card cheat-card">
          <div class="cheat-card__head">
            <h2 class="cheat-card__title">{{ sheet.title }}</h2>
            <button
              type="button"
              class="btn-secondary"
              style="height: 30px; padding: 0 10px; font-size: 12.5px;"
              @click="openChapterLesson(sheet.chapterId)"
            >
              視覺化課程
            </button>
          </div>

          <div class="formula-list">
            <div v-for="item in sheet.formulas" :key="item.name" class="formula-item">
              <div class="formula-item__name" v-html="renderInlineMath(item.name)" />
              <div v-html="renderFormula(item.tex)" />
            </div>
          </div>
        </article>
      </section>

      <section ref="appendixSectionEl" style="margin-top: 28px;" aria-label="原筆記附錄與觀念總表">
        <div class="page-hero" style="margin-bottom: 14px;">
          <div>
            <h2 style="margin: 0; font-family: var(--font-display); font-size: 22px; font-weight: 800;">
              原筆記核心附錄與結構總表（共 {{ lab.appendices.length }} 份）
            </h2>
            <p>{{ lab.meta.appendixHeadingDesc }}</p>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          <article v-for="app in lab.appendices" :key="app.id" class="card" style="overflow: hidden;">
            <button
              type="button"
              class="chapter-toggle"
              style="padding: 14px 18px; border-radius: 0; font-size: 15px;"
              :aria-expanded="expandedAppendixId === app.id"
              @click="expandedAppendixId = expandedAppendixId === app.id ? '' : app.id"
            >
              <span>{{ app.title }}（{{ app.source_file }}）</span>
              <span class="kbd-chip">{{ expandedAppendixId === app.id ? '收合' : '展開檢視' }}</span>
            </button>
            <div
              v-if="expandedAppendixId === app.id"
              class="md-prose"
              style="padding: 16px 22px 22px; border-top: 1px solid var(--line);"
              v-html="renderMarkdownWithMath(app.markdown)"
            />
          </article>
        </div>
      </section>
    </div>
  </main>
</template>
