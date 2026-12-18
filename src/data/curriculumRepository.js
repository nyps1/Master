/**
 * Curriculum Repository (Repository Pattern).
 *
 * Unifies the curated interactive Byte-Sized lessons with all 276 worked examples
 * and 5 appendices parsed from the source Google Drive Markdown notes.
 */

import rawDataset from './generated_examples.json';
import { LESSONS_PART_1 } from './lessonsPart1.js';
import { LESSONS_PART_2 } from './lessonsPart2.js';
import { CHEATSHEETS } from './cheatsheets.js';

export const ALL_LESSONS = [...LESSONS_PART_1, ...LESSONS_PART_2];
export const ALL_CHAPTERS = rawDataset.chapters;
export const ALL_EXAMPLES = rawDataset.examples;
export const ALL_APPENDICES = rawDataset.appendices;
export const ALL_CHEATSHEETS = CHEATSHEETS;
export const TOTAL_EXAMPLES_COUNT = rawDataset.total_examples;

const chapterMap = new Map(ALL_CHAPTERS.map((c) => [c.id, c]));
const exampleMap = new Map(ALL_EXAMPLES.map((e) => [e.id, e]));
const lessonMap = new Map(ALL_LESSONS.map((l) => [l.slug, l]));

export function getChapterById(chapterId) {
  return chapterMap.get(chapterId) ?? null;
}

export function getLessonsByChapter(chapterId) {
  return ALL_LESSONS.filter((l) => l.chapterId === chapterId);
}

export function getLessonBySlug(slug) {
  return lessonMap.get(slug) ?? ALL_LESSONS[0];
}

export function getExampleById(exampleId) {
  return exampleMap.get(exampleId) ?? null;
}

export function getExamplesByIds(ids) {
  return (ids || []).map((id) => exampleMap.get(id)).filter(Boolean);
}

export function getExamplesByChapter(chapterId) {
  if (!chapterId || chapterId === 'all') return ALL_EXAMPLES;
  return ALL_EXAMPLES.filter((e) => e.chapter_id === chapterId);
}

export function getPrimaryLessonForChapter(chapterId) {
  return ALL_LESSONS.find((l) => l.chapterId === chapterId) ?? ALL_LESSONS[0];
}

export function getCourseTree() {
  return ALL_CHAPTERS.map((ch) => ({
    ...ch,
    lessons: getLessonsByChapter(ch.id),
  }));
}

export function searchCurriculum(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) {
    return {
      lessons: ALL_LESSONS.slice(0, 6),
      examples: ALL_EXAMPLES.slice(0, 6),
    };
  }

  const matchedLessons = ALL_LESSONS.filter((lesson) => {
    const ch = getChapterById(lesson.chapterId);
    const hay = `${lesson.title} ${lesson.sourceSummary} ${ch?.title || ''} ${ch?.subtitle || ''} ${lesson.steps.map((s) => s.title).join(' ')}`.toLowerCase();
    return hay.includes(q);
  }).slice(0, 10);

  const matchedExamples = ALL_EXAMPLES.filter((ex) => {
    const hay = `${ex.title} ${ex.code_label} ${ex.page_label} ${ex.chapter_title} ${ex.problem_preview} ${(ex.keywords || []).join(' ')}`.toLowerCase();
    return hay.includes(q);
  }).slice(0, 14);

  return {
    lessons: matchedLessons,
    examples: matchedExamples,
  };
}
