/**
 * Theme-aware Mermaid diagram renderer built on mermaid/slim with statically
 * registered flowchart and state plugins (covers 100% of all diagrams across
 * both Discrete Lab and OS Lab with zero runtime dynamic chunk requests).
 */

import { createMermaid } from 'mermaid/slim';
import { flowchart } from '@mermaid-js/diagram-flowchart';
import { state } from '@mermaid-js/diagram-state';

const mermaid = createMermaid();
mermaid.registerPlugins([flowchart, state]);

let renderSeq = 0;

function getThemeVariables(theme, subject) {
  const isDark = theme === 'dark';
  const isOs = subject === 'os';

  if (isDark) {
    const accent = isOs ? '#48b5a3' : '#e8694e';
    const accentSoft = isOs ? '#173a35' : '#4c2219';
    return {
      fontFamily: "'Noto Sans TC', 'Instrument Sans', sans-serif",
      fontSize: '13px',
      background: '#17181c',
      primaryColor: accentSoft,
      primaryTextColor: '#f2f0eb',
      primaryBorderColor: accent,
      secondaryColor: '#1f2127',
      secondaryTextColor: '#e9e6e0',
      secondaryBorderColor: '#3c3f49',
      tertiaryColor: '#24262b',
      tertiaryTextColor: '#cfccc5',
      tertiaryBorderColor: '#383b42',
      lineColor: '#9b9891',
      textColor: '#f2f0eb',
      mainBkg: '#1c1e24',
      nodeBorder: accent,
      clusterBkg: '#141518',
      clusterBorder: '#383b42',
      edgeLabelBackground: '#17181c',
    };
  }

  const accent = isOs ? '#247569' : '#e2705a';
  const accentSoft = isOs ? '#d9efe9' : '#fae0d6';
  return {
    fontFamily: "'Noto Sans TC', 'Instrument Sans', sans-serif",
    fontSize: '13px',
    background: '#fcfaf6',
    primaryColor: accentSoft,
    primaryTextColor: '#2a2b2f',
    primaryBorderColor: accent,
    secondaryColor: '#f7f4ee',
    secondaryTextColor: '#2a2b2f',
    secondaryBorderColor: '#cfc9bf',
    tertiaryColor: '#f9f7f2',
    tertiaryTextColor: '#434247',
    tertiaryBorderColor: '#dfdbd2',
    lineColor: '#56534e',
    textColor: '#2a2b2f',
    mainBkg: '#fcfaf6',
    nodeBorder: accent,
    clusterBkg: '#f7f4ee',
    clusterBorder: '#cfc9bf',
    edgeLabelBackground: '#fcfaf6',
  };
}

export async function renderMermaidInContainer(containerEl, theme = 'light', subject = 'discrete') {
  if (!containerEl) return;

  const codeNodes = Array.from(containerEl.querySelectorAll('pre > code.language-mermaid'));
  const existingDiagrams = Array.from(
    containerEl.querySelectorAll('.mermaid-diagram[data-mermaid-raw]')
  );

  if (codeNodes.length === 0 && existingDiagrams.length === 0) {
    return;
  }

  const runToken = String(++renderSeq);
  containerEl.dataset.mermaidRun = runToken;

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    themeVariables: getThemeVariables(theme, subject),
    flowchart: {
      htmlLabels: true,
      curve: 'basis',
      useMaxWidth: true,
    },
  });

  // Render newly mounted code blocks
  for (const codeEl of codeNodes) {
    if (containerEl.dataset.mermaidRun !== runToken) return;
    const preEl = codeEl.parentElement;
    if (!preEl || !preEl.parentElement) continue;
    const rawSource = (codeEl.textContent || '').trim();
    if (!rawSource) continue;

    try {
      const id = `mmd-${++renderSeq}`;
      const { svg } = await mermaid.render(id, rawSource);
      if (containerEl.dataset.mermaidRun !== runToken) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'mermaid-diagram';
      wrapper.dataset.mermaidRaw = rawSource;
      wrapper.innerHTML = svg;
      preEl.replaceWith(wrapper);
    } catch {
      preEl.classList.add('mermaid-fallback');
    }
  }

  // Re-render already-mounted diagrams if theme/subject changed
  for (const wrapper of existingDiagrams) {
    if (containerEl.dataset.mermaidRun !== runToken) return;
    const rawSource = wrapper.dataset.mermaidRaw || '';
    if (!rawSource) continue;
    try {
      const id = `mmd-${++renderSeq}`;
      const { svg } = await mermaid.render(id, rawSource);
      if (containerEl.dataset.mermaidRun !== runToken) return;
      wrapper.innerHTML = svg;
    } catch {
      // Keep existing rendered diagram on failure
    }
  }
}
