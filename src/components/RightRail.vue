<script setup>
import { computed } from 'vue';
import { renderInlineMath } from '../utils/mathMarkdown.js';

const props = defineProps({
  lesson: { type: Object, required: true },
  step: { type: Object, required: true },
  stepIndex: { type: Number, required: true },
  nextLesson: { type: Object, default: null },
  relatedExamplesCount: { type: Number, default: 0 },
  firstExampleId: { type: String, default: '' },
  relatedBtnPrefix: { type: String, default: '檢視本單元對應原筆記詳解' },
  itemUnit: { type: String, default: '題' },
});

const emit = defineEmits(['prev', 'next', 'open-related']);

const isFirstStep = computed(() => props.stepIndex === 0);
const isLastStep = computed(() => props.stepIndex >= props.lesson.steps.length - 1);

const nextButtonLabel = computed(() => {
  if (!isLastStep.value) {
    const upcoming = props.lesson.steps[props.stepIndex + 1];
    return `下一步：${upcoming.shortTitle}`;
  }
  if (props.nextLesson) {
    return `下一單元：${props.nextLesson.title}`;
  }
  return '完成全部課程';
});

const focusLineSet = computed(() => new Set(props.step?.focusLines || []));
const hasFocus = computed(() => focusLineSet.value.size > 0);

const tagVariantClass = computed(() => {
  const t = props.step?.tag || '';
  if (t === 'THEOREM' || t === 'PROOF' || t === 'DESIGN') return 'tag-chip--sage';
  if (t === 'ERRATA' || t === 'TRAP') return 'tag-chip--amber';
  return '';
});

function formatCodeLine(rawLine) {
  const escaped = String(rawLine)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  // Highlight leading label before colon & math implication arrows
  return escaped
    .replace(/^(\s*[A-Za-z0-9\-/ ']+?:)/, '<span class="tok-kw">$1</span>')
    .replace(/(&lt;=&gt;|==&gt;|==|-&gt;)/g, '<span class="tok-type">$1</span>')
    .replace(/(\([^)]*\))/g, '<span class="tok-str">$1</span>');
}

const renderedBodyParagraphs = computed(() => {
  return (props.step?.body || []).map((p) => renderInlineMath(p));
});

const renderedNote = computed(() => {
  return props.step?.note ? renderInlineMath(props.step.note) : '';
});
</script>

<template>
  <aside class="right-rail" aria-label="同步推導與狀態說明面板">
    <!-- 1. Pedagogical Step Card -->
    <article class="card step-card" aria-live="polite">
      <div class="step-card__meta">
        <span class="eyebrow tabular">
          STEP {{ stepIndex + 1 }} / {{ lesson.steps.length }}
        </span>
        <span class="tag-chip" :class="tagVariantClass">
          {{ step.tag }}
        </span>
      </div>

      <h2 class="step-card__title">{{ step.title }}</h2>

      <div class="step-card__body">
        <p v-for="(html, idx) in renderedBodyParagraphs" :key="idx" v-html="html" />
      </div>

      <div v-if="renderedNote" class="callout-note">
        <span class="callout-note__label">{{ step.noteLabel || 'NOTICE' }}</span>
        <div v-html="renderedNote" />
      </div>

      <div class="step-card__actions">
        <button
          type="button"
          class="btn-secondary"
          :disabled="isFirstStep"
          @click="emit('prev')"
        >
          上一步
        </button>
        <button type="button" class="btn-primary" @click="emit('next')">
          <span class="btn-primary__text">{{ nextButtonLabel }}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>

    <!-- 2. Dark Formal Proof / Algorithm Card -->
    <section class="code-panel" aria-label="形式化公式與推導規則">
      <div class="code-panel__head">
        <span class="code-panel__title">{{ lesson.codeTitle }}</span>
        <span class="code-panel__lang">{{ lesson.codeLang }}</span>
      </div>

      <div class="code-panel__body" :class="{ 'has-focus': hasFocus }">
        <div
          v-for="(line, idx) in lesson.codeLines"
          :key="idx"
          class="code-line"
          :class="{ 'is-focus': focusLineSet.has(idx + 1) }"
        >
          <span class="code-line__num tabular">{{ idx + 1 }}</span>
          <span class="code-line__text" v-html="formatCodeLine(line)" />
        </div>
      </div>
    </section>

    <!-- 3. Live State / Facts Card -->
    <section class="card facts-card" aria-label="本步驟即時狀態與檢核重點">
      <div class="facts-card__head">
        <span class="eyebrow">{{ step.factsTitle || 'LIVE STATE' }}</span>
        <span class="sidebar__count">同步更新</span>
      </div>

      <div class="facts-list">
        <div
          v-for="(fact, idx) in step.facts"
          :key="`${fact.key}-${idx}`"
          class="fact-row"
          :class="{ 'is-active': fact.active }"
        >
          <span class="fact-row__key">{{ fact.key }}</span>
          <span class="fact-row__val tabular">{{ fact.val }}</span>
        </div>
      </div>

      <p v-if="step.factsNote" class="facts-note">{{ step.factsNote }}</p>

      <button
        v-if="relatedExamplesCount > 0"
        type="button"
        class="related-link-btn"
        @click="emit('open-related', firstExampleId)"
      >
        <span>{{ relatedBtnPrefix }}（{{ relatedExamplesCount }} {{ itemUnit }}）</span>
        <span aria-hidden="true">→</span>
      </button>
    </section>
  </aside>
</template>
