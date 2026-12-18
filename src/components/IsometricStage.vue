<script setup>
import { computed } from 'vue';
import { renderIsometricScene } from '../visualizers/sceneRegistry.js';

const props = defineProps({
  step: { type: Object, required: true },
  sourceSummary: { type: String, required: true },
  firstExampleId: { type: String, default: '' },
});

const emit = defineEmits(['open-source']);

const renderedSvg = computed(() => {
  if (!props.step) return '';
  return renderIsometricScene(props.step.sceneType, {
    ...(props.step.scene || {}),
    ariaLabel: `${props.step.title} 等角視覺化圖解`,
  });
});
</script>

<template>
  <section class="card system-view" aria-label="互動等角視覺化舞台">
    <!-- Pure data-driven SVG output isolated inside dedicated non-reactive container -->
    <div class="stage-svg-host" v-html="renderedSvg" />

    <div class="stage-footer-bar">
      <button
        type="button"
        class="stage-source-pill"
        @click="emit('open-source', firstExampleId)"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
        <span>對應筆記：{{ sourceSummary }}</span>
      </button>

      <span v-if="step?.stageCaption" class="stage-caption-pill">
        {{ step.stageCaption }}
      </span>
    </div>
  </section>
</template>
