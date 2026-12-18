<script setup>
import { ref } from 'vue';
import {
  ALL_APPENDICES,
  ALL_CHEATSHEETS,
  getPrimaryLessonForChapter,
} from '../data/curriculumRepository.js';
import { renderInlineMath, renderMarkdownWithMath } from '../utils/mathMarkdown.js';

const emit = defineEmits(['open-lesson']);

const expandedAppendixId = ref(ALL_APPENDICES[0]?.id || '');

function renderFormula(tex) {
  return renderInlineMath(`$$${tex}$$`);
}

function openChapterLesson(chapterId) {
  const target = getPrimaryLessonForChapter(chapterId);
  if (target) emit('open-lesson', target.slug);
}
</script>

<template>
  <main class="page-scroll">
    <div class="page-container">
      <div class="page-hero">
        <div>
          <h1>離散數學 13 章核心公式速查表</h1>
          <p>集中整理各章高頻定理、計數閉合式、紅字陷阱與原筆記附錄之完整代數／自動機結構表。</p>
        </div>
      </div>

      <section class="cheatsheet-grid" aria-label="十三章公式速查卡片">
        <article v-for="sheet in ALL_CHEATSHEETS" :key="sheet.chapterId" class="card cheat-card">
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

      <section style="margin-top: 28px;" aria-label="原筆記附錄與觀念總表">
        <div class="page-hero" style="margin-bottom: 14px;">
          <div>
            <h2 style="margin: 0; font-family: var(--font-display); font-size: 22px; font-weight: 800;">
              原筆記核心附錄與結構總表（共 {{ ALL_APPENDICES.length }} 份）
            </h2>
            <p>直接萃取自第 03 章函數圖表、第 12 章代數系統總表與第 13 章 Chomsky 文法階層。</p>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 12px;">
          <article v-for="app in ALL_APPENDICES" :key="app.id" class="card" style="overflow: hidden;">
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
