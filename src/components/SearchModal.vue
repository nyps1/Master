<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { renderInlineMath } from '../utils/mathMarkdown.js';

const props = defineProps({
  lab: { type: Object, required: true },
  isOpen: { type: Boolean, required: true },
});

const emit = defineEmits(['close', 'select-lesson', 'select-example']);

const query = ref('');
const inputEl = ref(null);
const highlightIndex = ref(0);

const results = computed(() => props.lab.searchCurriculum(query.value));

const flatItems = computed(() => {
  const list = [];
  for (const lesson of results.value.lessons) {
    list.push({ type: 'lesson', item: lesson });
  }
  for (const ex of results.value.examples) {
    list.push({ type: 'example', item: ex });
  }
  return list;
});

watch(
  () => props.isOpen,
  async (open) => {
    if (open) {
      query.value = '';
      highlightIndex.value = 0;
      await nextTick();
      inputEl.value?.focus();
    }
  }
);

watch(query, () => {
  highlightIndex.value = 0;
});

function pickItem(entry) {
  if (!entry) return;
  if (entry.type === 'lesson') {
    emit('select-lesson', entry.item.slug);
  } else {
    emit('select-example', entry.item.id);
  }
  emit('close');
}

function onInputKeydown(event) {
  const total = flatItems.value.length;
  if (!total) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    highlightIndex.value = (highlightIndex.value + 1) % total;
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    highlightIndex.value = (highlightIndex.value - 1 + total) % total;
  } else if (event.key === 'Enter') {
    event.preventDefault();
    pickItem(flatItems.value[highlightIndex.value]);
  }
}
</script>

<template>
  <div
    v-if="isOpen"
    class="modal-scrim"
    role="presentation"
    @click.self="emit('close')"
  >
    <div
      class="search-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="`搜尋${lab.meta.subjectName}課程與講義`"
    >
      <div class="search-dialog__bar">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.2" y2="16.2" />
        </svg>
        <label class="sr-only" for="global-search-input">輸入關鍵字搜尋</label>
        <input
          id="global-search-input"
          ref="inputEl"
          v-model="query"
          type="search"
          class="search-dialog__input"
          :placeholder="lab.meta.searchModalPlaceholder"
          @keydown="onInputKeydown"
        />
        <button type="button" class="kbd-chip" @click="emit('close')">ESC</button>
      </div>

      <div class="search-dialog__results">
        <template v-if="results.lessons.length > 0">
          <div class="search-group-label">互動視覺單元（{{ results.lessons.length }}）</div>
          <button
            v-for="(lesson, idx) in results.lessons"
            :key="lesson.slug"
            type="button"
            class="search-hit"
            :class="{ 'is-highlighted': highlightIndex === idx }"
            @mouseenter="highlightIndex = idx"
            @click="pickItem({ type: 'lesson', item: lesson })"
          >
            <div>
              <div class="search-hit__title">{{ lesson.title }}</div>
              <div class="search-hit__sub">
                {{ lab.getChapterById(lesson.chapterId)?.title }} · {{ lesson.sourceSummary }}
              </div>
            </div>
            <span class="tag-chip">互動課</span>
          </button>
        </template>

        <template v-if="results.examples.length > 0">
          <div class="search-group-label">{{ lab.meta.searchExampleGroupLabel }}（{{ results.examples.length }}）</div>
          <button
            v-for="(ex, idx) in results.examples"
            :key="ex.id"
            type="button"
            class="search-hit"
            :class="{ 'is-highlighted': highlightIndex === results.lessons.length + idx }"
            @mouseenter="highlightIndex = results.lessons.length + idx"
            @click="pickItem({ type: 'example', item: ex })"
          >
            <div>
              <div class="search-hit__title" v-html="renderInlineMath(`${ex.code_label}：${ex.title}`)" />
              <div class="search-hit__sub">
                {{ ex.chapter_title }} · {{ ex.page_label }} · {{ ex.source_file }}
              </div>
            </div>
            <span class="kbd-chip tabular">#{{ ex.order }}</span>
          </button>
        </template>

        <div
          v-if="flatItems.length === 0"
          style="padding: 24px; text-align: center; color: var(--ink-3);"
        >
          找不到「{{ query }}」相關內容，請嘗試其他關鍵字。
        </div>
      </div>
    </div>
  </div>
</template>
