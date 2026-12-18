import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['vue', 'katex', 'marked', 'dompurify'],
          mermaidSlim: ['mermaid/slim', '@mermaid-js/diagram-flowchart', '@mermaid-js/diagram-state'],
          examples: ['./src/data/generated_examples.json'],
          osSections: ['./src/data/os_generated_sections.json'],
        },
      },
    },
  },
});
