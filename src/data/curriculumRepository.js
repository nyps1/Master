/**
 * Dual-Subject Curriculum Repository (Discrete Lab + OS Lab).
 *
 * Unifies curated interactive Byte-Sized visual lessons, parsed source Markdown
 * worked examples / study sections, formula cheatsheets, and conceptual appendices
 * for both Discrete Mathematics and Operating Systems.
 */

import discreteDataset from './generated_examples.json';
import { LESSONS_PART_1 } from './lessonsPart1.js';
import { LESSONS_PART_2 } from './lessonsPart2.js';
import { CHEATSHEETS as DISCRETE_CHEATSHEETS } from './cheatsheets.js';

import osDataset from './os_generated_sections.json';
import { OS_LESSONS_PART_1 } from './osLessonsPart1.js';
import { OS_LESSONS_PART_2 } from './osLessonsPart2.js';
import { OS_CHEATSHEETS } from './osCheatsheets.js';

function createLabRepository({ id, meta, dataset, lessons, cheatsheets }) {
  const chapters = dataset.chapters;
  const examples = dataset.examples;
  const appendices = dataset.appendices;
  const totalExamples = dataset.total_examples;

  const chapterMap = new Map(chapters.map((c) => [c.id, c]));
  const exampleMap = new Map(examples.map((e) => [e.id, e]));
  const lessonMap = new Map(lessons.map((l) => [l.slug, l]));

  function getChapterById(chapterId) {
    return chapterMap.get(chapterId) ?? null;
  }

  function getLessonsByChapter(chapterId) {
    return lessons.filter((l) => l.chapterId === chapterId);
  }

  function getLessonBySlug(slug) {
    return lessonMap.get(slug) ?? lessons[0];
  }

  function getExampleById(exampleId) {
    return exampleMap.get(exampleId) ?? null;
  }

  function getExamplesByChapter(chapterId) {
    if (!chapterId || chapterId === 'all') return examples;
    return examples.filter((e) => e.chapter_id === chapterId);
  }

  function getPrimaryLessonForChapter(chapterId) {
    return lessons.find((l) => l.chapterId === chapterId) ?? lessons[0];
  }

  const courseTree = chapters.map((ch) => ({
    ...ch,
    lessons: getLessonsByChapter(ch.id),
  }));

  function searchCurriculum(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      return {
        lessons: lessons.slice(0, 6),
        examples: examples.slice(0, 6),
      };
    }

    const matchedLessons = lessons
      .filter((lesson) => {
        const ch = getChapterById(lesson.chapterId);
        const hay = `${lesson.title} ${lesson.sourceSummary} ${ch?.title || ''} ${ch?.subtitle || ''} ${lesson.steps.map((s) => s.title).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 10);

    const matchedExamples = examples
      .filter((ex) => {
        const hay = `${ex.title} ${ex.code_label} ${ex.page_label} ${ex.chapter_title} ${ex.problem_preview} ${(ex.keywords || []).join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 14);

    return {
      lessons: matchedLessons,
      examples: matchedExamples,
    };
  }

  return {
    id,
    meta,
    lessons,
    chapters,
    examples,
    appendices,
    cheatsheets,
    totalExamples,
    courseTree,
    getChapterById,
    getLessonsByChapter,
    getLessonBySlug,
    getExampleById,
    getExamplesByChapter,
    getPrimaryLessonForChapter,
    searchCurriculum,
  };
}

export const DISCRETE_LAB = createLabRepository({
  id: 'discrete',
  dataset: discreteDataset,
  lessons: [...LESSONS_PART_1, ...LESSONS_PART_2],
  cheatsheets: DISCRETE_CHEATSHEETS,
  meta: {
    brandMain: 'Discrete',
    brandBadge: 'Lab',
    subjectName: '離散數學',
    switchTargetBrand: 'OS Lab',
    switchHint: '點擊切換至 OS Lab（作業系統）',
    pageTitle: 'Discrete Lab · 離散數學互動視覺化教材',
    sidebarTitle: 'Course · 全 13 章',
    defaultExpandedChapters: ['ch01', 'ch02', 'ch03'],
    practiceTabLabel: '例題題庫',
    searchTriggerText: '搜尋課程或 276 題例題...',
    searchModalPlaceholder: '輸入主題、定理、頁碼或例題（例如：鴿籠、Stirling、257、DFA）...',
    searchExampleGroupLabel: '原筆記例題詳解',
    practiceHeroTitle: '全冊 276 題例題題庫與勘誤詳解',
    practiceHeroDesc:
      '完整收錄 14 份 Markdown 筆記（第 1 至 257 頁），保留所有紅字手寫勘誤與團隊補充推導，支援即時 KaTeX 數學公式渲染。',
    practiceSearchPlaceholder: '搜尋題目標題、頁碼（如 257）或關鍵字...',
    practiceAllChaptersLabel: '全部章節（276 題）',
    filterPrimaryLabel: '僅看含紅字勘誤',
    filterSecondaryLabel: '僅看空題與補充詳解',
    primaryBadgeLabel: '紅字核對／勘誤',
    secondaryBadgeLabel: '補充參考解法',
    selfTestOffLabel: '切換為自我測驗模式（遮蔽詳解）',
    selfTestOnLabel: '測驗模式：已開啟（預設遮蔽詳解）',
    selfTestNotice: '測驗模式已隱藏完整推導與紅字核對，請先嘗試自行列式作答。',
    selfTestRevealBtn: '展開完整詳解',
    itemUnit: '題',
    doneShortLabel: '已練',
    markDoneLabel: '標記為已練習',
    markedDoneLabel: '已標記練習完成',
    relatedBtnPrefix: '檢視本單元對應原筆記詳解',
    cheatsheetHeroTitle: '離散數學 13 章核心公式速查表',
    cheatsheetHeroDesc:
      '集中整理各章高頻定理、計數閉合式、紅字陷阱與原筆記附錄之完整代數／自動機結構表。',
    appendixHeadingDesc: '直接萃取自第 03 章函數圖表、第 12 章代數系統總表與第 13 章 Chomsky 文法階層。',
    progressPracticeTitle: '題庫練習進度',
    progressPagesNum: '257 頁',
    progressPagesDesc: '第 01 至 13 章完整對應',
    progressChapterBtn: '檢視本章例題',
    progressChapterPrefix: '題庫已練',
  },
});

export const OS_LAB = createLabRepository({
  id: 'os',
  dataset: osDataset,
  lessons: [...OS_LESSONS_PART_1, ...OS_LESSONS_PART_2],
  cheatsheets: OS_CHEATSHEETS,
  meta: {
    brandMain: 'OS',
    brandBadge: 'Lab',
    subjectName: '作業系統',
    switchTargetBrand: 'Discrete Lab',
    switchHint: '點擊切換至 Discrete Lab（離散數學）',
    pageTitle: 'OS Lab · 作業系統互動視覺化教材',
    sidebarTitle: 'Course · 全 10 章',
    defaultExpandedChapters: ['os-ch00', 'os-ch01', 'os-ch02', 'os-ch04'],
    practiceTabLabel: '核心講義',
    searchTriggerText: `搜尋 OS 單元或 ${osDataset.total_examples} 節筆記...`,
    searchModalPlaceholder: '輸入主題、演算法、頁碼或關鍵字（例如：Banker、TLB、Thrashing、RAID、198）...',
    searchExampleGroupLabel: '作業系統原筆記講義',
    practiceHeroTitle: `全冊 10 章作業系統完整講義（${osDataset.total_examples} 節 · ${osDataset.total_mermaids} 張圖表）`,
    practiceHeroDesc:
      '完整收錄 wjungle 作業系統 10 章彩色手寫筆記（PDF 第 1 至 243 頁），即時渲染 185 張 Mermaid 架構與狀態轉換圖、LaTeX 公式與高頻考點提示。',
    practiceSearchPlaceholder: '搜尋主題、頁碼（如 198）或關鍵字（Banker、TLB、RAID）...',
    practiceAllChaptersLabel: `全部章節（${osDataset.total_examples} 節）`,
    filterPrimaryLabel: '僅看高頻考點／例題',
    filterSecondaryLabel: '僅看含 Mermaid 圖表',
    primaryBadgeLabel: '高頻考點／例題',
    secondaryBadgeLabel: '含 Mermaid 圖表',
    selfTestOffLabel: '切換為自我回想模式（遮蔽正文）',
    selfTestOnLabel: '回想模式：已開啟（預設遮蔽正文）',
    selfTestNotice: '回想模式已隱藏完整推導與圖表，請先嘗試自行口述定義、公式或流程。',
    selfTestRevealBtn: '展開完整講義與圖表',
    itemUnit: '節',
    doneShortLabel: '已讀',
    markDoneLabel: '標記為已研讀',
    markedDoneLabel: '已標記研讀完成',
    relatedBtnPrefix: '檢視本單元對應作業系統講義',
    cheatsheetHeroTitle: '作業系統 10 章核心公式與考點速查表',
    cheatsheetHeroDesc:
      '彙整 CPU 排班、RM/EDF、Banker 複雜度、Deadlock-Free 定理、TLB/VM 有效存取時間、i-node 與 RAID 等必考公式與比較附錄。',
    appendixHeadingDesc: '直接萃取自原筆記之系統比較表、CPU 排班總結、Deadlock 架構、Paging vs Segmentation 對照表等 7 份總覽。',
    progressPracticeTitle: '講義研讀進度',
    progressPagesNum: '243 頁',
    progressPagesDesc: `Ch00 至 Ch09 · 內含 ${osDataset.total_mermaids} 張 Mermaid 圖表`,
    progressChapterBtn: '檢視本章講義',
    progressChapterPrefix: '講義已讀',
  },
});

export const LABS = {
  discrete: DISCRETE_LAB,
  os: OS_LAB,
};

export function getLab(subjectId) {
  return LABS[subjectId] ?? DISCRETE_LAB;
}
