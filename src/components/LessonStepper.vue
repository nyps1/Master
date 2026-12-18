<script setup>
defineProps({
  steps: { type: Array, required: true },
  currentIndex: { type: Number, required: true },
});

const emit = defineEmits(['select-step', 'prev', 'next']);
</script>

<template>
  <section class="card steps-card" aria-label="本單元步驟導覽">
    <div class="steps-card__head">
      <div class="steps-card__left">
        <span class="eyebrow">IN THIS LESSON</span>
        <span class="kbd-chip" aria-hidden="true">← / →</span>
      </div>

      <div class="steps-card__right">
        <span class="step-counter tabular">
          Step {{ currentIndex + 1 }} of {{ steps.length }}
        </span>
        <button
          type="button"
          class="step-arrow-btn"
          aria-label="上一步"
          :disabled="currentIndex <= 0"
          @click="emit('prev')"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="10 4 6 8 10 12" />
          </svg>
        </button>
        <button
          type="button"
          class="step-arrow-btn"
          aria-label="下一步"
          :disabled="currentIndex >= steps.length - 1"
          @click="emit('next')"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 4 10 8 6 12" />
          </svg>
        </button>
      </div>
    </div>

    <div class="steps-rail" role="tablist" aria-label="單元步驟清單">
      <button
        v-for="(item, idx) in steps"
        :key="`${item.shortTitle}-${idx}`"
        type="button"
        role="tab"
        class="step-node"
        :class="{
          'is-active': idx === currentIndex,
          'is-visited': idx < currentIndex,
        }"
        :aria-selected="idx === currentIndex"
        @click="emit('select-step', idx)"
      >
        <span class="step-dot tabular">{{ idx + 1 }}</span>
        <span class="step-label">{{ item.shortTitle }}</span>
      </button>
    </div>
  </section>
</template>
