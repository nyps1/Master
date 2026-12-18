/**
 * Isometric Scene Strategy Registry (Strategy + Registry Pattern).
 *
 * Decouples IsometricStage.vue from specific mathematical diagrams.
 * Each strategy accepts a pure serializable payload from lessons.js and returns
 * inner SVG elements layered above the isometric graph-paper background.
 */

import {
  buildSharedDefs,
  escapeXml,
  floatingPill,
  isoArrow,
  isoBox,
  stageHeaderBanner,
} from './isoPrimitives.js';

function renderTreeScene(payload) {
  const { nodes = [], edges = [], callouts = [], banner = '', subtitle = '' } = payload;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const edgeSvg = edges
    .map((e) => {
      const a = nodeMap.get(e.from);
      const b = nodeMap.get(e.to);
      if (!a || !b) return '';
      return isoArrow({
        x1: a.x,
        y1: a.y + (a.ry ?? 21) + (a.h ?? 22) * 0.45,
        x2: b.x,
        y2: b.y - (b.ry ?? 21) - 3,
        curve: e.curve ?? 0,
        tone: e.tone ?? 'ink',
        dashed: Boolean(e.dashed),
        label: e.label ?? '',
        directed: e.directed !== false,
      });
    })
    .join('');

  const nodeSvg = nodes
    .map((n) =>
      isoBox({
        cx: n.x,
        cy: n.y,
        rx: n.rx ?? 48,
        ry: n.ry ?? 22,
        h: n.h ?? 22,
        tone: n.tone ?? 'paper',
        label: n.label,
        sublabel: n.sub ?? '',
        badge: n.badge ?? '',
        fontSize: n.fontSize ?? 12.5,
      })
    )
    .join('');

  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');

  return `${stageHeaderBanner(banner, subtitle)}${edgeSvg}${nodeSvg}${calloutSvg}`;
}

function renderBlocksScene(payload) {
  const { blocks = [], arrows = [], callouts = [], banner = '', subtitle = '', footNote = '' } = payload;

  const arrowSvg = arrows
    .map((a) =>
      isoArrow({
        x1: a.x1,
        y1: a.y1,
        x2: a.x2,
        y2: a.y2,
        curve: a.curve ?? -28,
        tone: a.tone ?? 'coral',
        dashed: Boolean(a.dashed),
        label: a.label ?? '',
      })
    )
    .join('');

  // Sort back-to-front by y so isometric overlaps stack naturally
  const sorted = [...blocks].sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y));

  const blockSvg = sorted
    .map((b) =>
      isoBox({
        cx: b.x,
        cy: b.y,
        rx: b.rx ?? 44,
        ry: b.ry ?? 21,
        h: b.h ?? 32,
        tone: b.tone ?? 'paper',
        label: b.label,
        sublabel: b.sub ?? '',
        badge: b.badge ?? '',
        fontSize: b.fontSize ?? 12.5,
      })
    )
    .join('');

  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');
  const footEl = footNote
    ? `<text x="380" y="405" text-anchor="middle" fill="var(--ink-2)" font-family="var(--font-mono)" font-size="12.5" font-weight="600">${escapeXml(footNote)}</text>`
    : '';

  return `${stageHeaderBanner(banner, subtitle)}${blockSvg}${arrowSvg}${calloutSvg}${footEl}`;
}

function renderVennScene(payload) {
  const { sets = [], centerLabel = '', callouts = [], banner = '', subtitle = '' } = payload;

  // Isometric diamond platform underneath sets
  const platform = `
    <polygon points="380,86 670,226 380,366 90,226" fill="var(--iso-top)" stroke="var(--line-strong)" stroke-width="1.4" />
    <polygon points="90,226 380,366 380,382 90,242" fill="var(--iso-left)" stroke="var(--line-strong)" stroke-width="1.2" />
    <polygon points="670,226 380,366 380,382 670,242" fill="url(#ink-hatch)" stroke="var(--line-strong)" stroke-width="1.2" />
  `;

  const circles = sets
    .map((s) => {
      const fill =
        s.tone === 'coral'
          ? 'rgba(226, 112, 90, 0.28)'
          : s.tone === 'hatch'
          ? 'url(#coral-hatch)'
          : s.tone === 'dark'
          ? 'rgba(45, 46, 50, 0.22)'
          : 'rgba(46, 107, 94, 0.16)';
      const stroke =
        s.tone === 'coral' || s.tone === 'hatch'
          ? 'var(--coral)'
          : s.tone === 'dark'
          ? 'var(--ink)'
          : 'var(--sage)';
      return `
        <g opacity="${s.dim ? '0.32' : '1'}">
          <ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx ?? 112}" ry="${s.ry ?? 64}" fill="${fill}" stroke="${stroke}" stroke-width="${s.active ? '2.4' : '1.5'}" />
          <text x="${s.lx ?? s.cx}" y="${s.ly ?? s.cy - 34}" text-anchor="middle" fill="var(--ink)" font-family="var(--font-mono)" font-size="13" font-weight="700">${escapeXml(s.label)}</text>
          ${
            s.value
              ? `<text x="${s.vx ?? s.cx}" y="${s.vy ?? s.cy + 6}" text-anchor="middle" fill="${s.active ? 'var(--coral-ink)' : 'var(--ink-2)'}" font-family="var(--font-mono)" font-size="12" font-weight="700">${escapeXml(s.value)}</text>`
              : ''
          }
        </g>
      `;
    })
    .join('');

  const center = centerLabel
    ? floatingPill({ x: 380, y: 224, text: centerLabel, tone: 'coral' })
    : '';
  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');

  return `${stageHeaderBanner(banner, subtitle)}${platform}${circles}${center}${calloutSvg}`;
}

function renderMappingScene(payload) {
  const {
    domainTitle = 'Domain A',
    codomainTitle = 'Codomain B',
    domain = [],
    codomain = [],
    arrows = [],
    callouts = [],
    banner = '',
    subtitle = '',
  } = payload;

  const leftPlate = `
    <g>
      <polygon points="185,78 292,130 185,358 78,306" fill="var(--iso-top)" stroke="var(--line-strong)" stroke-width="1.3" opacity="0.88" />
      <text x="185" y="70" text-anchor="middle" fill="var(--ink-3)" font-family="var(--font-mono)" font-size="12" font-weight="700">${escapeXml(domainTitle)}</text>
    </g>
  `;
  const rightPlate = `
    <g>
      <polygon points="575,78 682,130 575,358 468,306" fill="var(--iso-top)" stroke="var(--line-strong)" stroke-width="1.3" opacity="0.88" />
      <text x="575" y="70" text-anchor="middle" fill="var(--ink-3)" font-family="var(--font-mono)" font-size="12" font-weight="700">${escapeXml(codomainTitle)}</text>
    </g>
  `;

  const domPositions = new Map();
  const domGap = domain.length > 1 ? 200 / (domain.length - 1) : 0;
  const domSvg = domain
    .map((item, idx) => {
      const x = 185;
      const y = domain.length === 1 ? 215 : 118 + idx * domGap;
      domPositions.set(item.id, { x, y });
      return isoBox({
        cx: x,
        cy: y,
        rx: 38,
        ry: 17,
        h: 16,
        tone: item.tone ?? 'paper',
        label: item.label,
        sublabel: item.sub ?? '',
        fontSize: 12,
      });
    })
    .join('');

  const codPositions = new Map();
  const codGap = codomain.length > 1 ? 200 / (codomain.length - 1) : 0;
  const codSvg = codomain
    .map((item, idx) => {
      const x = 575;
      const y = codomain.length === 1 ? 215 : 118 + idx * codGap;
      codPositions.set(item.id, { x, y });
      return isoBox({
        cx: x,
        cy: y,
        rx: 42,
        ry: 17,
        h: 16,
        tone: item.tone ?? 'paper',
        label: item.label,
        sublabel: item.sub ?? '',
        badge: item.badge ?? '',
        fontSize: 12,
      });
    })
    .join('');

  const arrowSvg = arrows
    .map((ar) => {
      const from = domPositions.get(ar.from);
      const to = codPositions.get(ar.to);
      if (!from || !to) return '';
      return isoArrow({
        x1: from.x + 42,
        y1: from.y,
        x2: to.x - 46,
        y2: to.y,
        curve: ar.curve ?? 0,
        tone: ar.tone ?? 'coral',
        dashed: Boolean(ar.dashed),
        label: ar.label ?? '',
      });
    })
    .join('');

  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');
  return `${stageHeaderBanner(banner, subtitle)}${leftPlate}${rightPlate}${arrowSvg}${domSvg}${codSvg}${calloutSvg}`;
}

function renderMatrixScene(payload) {
  const {
    rowLabels = [],
    colLabels = [],
    cells = [],
    callouts = [],
    banner = '',
    subtitle = '',
  } = payload;

  const rows = rowLabels.length;
  const cols = colLabels.length;
  const tileW = cols <= 4 ? 52 : 42;
  const tileH = cols <= 4 ? 26 : 21;
  const originX = 380 - ((cols - rows) * tileW) / 2;
  const originY = 122;

  const colHdr = colLabels
    .map((lbl, c) => {
      const cx = originX + (c + 0.5) * tileW;
      const cy = originY + (c - 0.5) * tileH - 18;
      return `<text x="${cx}" y="${cy}" text-anchor="middle" fill="var(--ink-3)" font-family="var(--font-mono)" font-size="11.5" font-weight="700">${escapeXml(lbl)}</text>`;
    })
    .join('');

  const rowHdr = rowLabels
    .map((lbl, r) => {
      const cx = originX - (r + 0.8) * tileW - 16;
      const cy = originY + (r + 0.5) * tileH + 4;
      return `<text x="${cx}" y="${cy}" text-anchor="end" fill="var(--ink-3)" font-family="var(--font-mono)" font-size="11.5" font-weight="700">${escapeXml(lbl)}</text>`;
    })
    .join('');

  const tileParts = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const raw = cells[r]?.[c];
      const cell = typeof raw === 'object' && raw !== null ? raw : { v: raw, tone: 'paper' };
      const cx = originX + (c - r) * tileW;
      const cy = originY + (c + r) * tileH;
      const h = cell.tone === 'coral' ? 24 : cell.tone === 'blush' ? 18 : 12;
      tileParts.push(
        isoBox({
          cx,
          cy: cy - (h - 12),
          rx: tileW * 0.92,
          ry: tileH * 0.92,
          h,
          tone: cell.tone ?? 'paper',
          label: String(cell.v ?? ''),
          fontSize: 12,
        })
      );
    }
  }

  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');
  return `${stageHeaderBanner(banner, subtitle)}${colHdr}${rowHdr}${tileParts.join('')}${calloutSvg}`;
}

function renderGraphScene(payload) {
  const { nodes = [], edges = [], callouts = [], banner = '', subtitle = '' } = payload;
  const map = new Map(nodes.map((n) => [n.id, n]));

  const edgeSvg = edges
    .map((e) => {
      const a = map.get(e.from);
      const b = map.get(e.to);
      if (!a || !b) return '';
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pad = 34;
      return isoArrow({
        x1: a.x + (dx / dist) * pad,
        y1: a.y + (dy / dist) * (pad * 0.6),
        x2: b.x - (dx / dist) * pad,
        y2: b.y - (dy / dist) * (pad * 0.6),
        curve: e.curve ?? 0,
        tone: e.tone ?? 'ink',
        dashed: Boolean(e.dashed),
        label: e.label ?? '',
        directed: Boolean(e.directed),
      });
    })
    .join('');

  const sortedNodes = [...nodes].sort((a, b) => a.y - b.y);
  const nodeSvg = sortedNodes
    .map((n) =>
      isoBox({
        cx: n.x,
        cy: n.y,
        rx: n.rx ?? 32,
        ry: n.ry ?? 17,
        h: n.h ?? 20,
        tone: n.tone ?? 'paper',
        label: n.label,
        sublabel: n.sub ?? '',
        badge: n.badge ?? '',
        fontSize: 12.5,
      })
    )
    .join('');

  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');
  return `${stageHeaderBanner(banner, subtitle)}${edgeSvg}${nodeSvg}${calloutSvg}`;
}

function renderPosetScene(payload) {
  return renderGraphScene({
    ...payload,
    edges: (payload.edges || []).map((e) => ({ ...e, directed: false })),
  });
}

function renderAutomataScene(payload) {
  const { states = [], transitions = [], callouts = [], banner = '', subtitle = '' } = payload;
  const map = new Map(states.map((s) => [s.id, s]));

  const edgeSvg = transitions
    .map((t) => {
      const a = map.get(t.from);
      const b = map.get(t.to);
      if (!a || !b) return '';
      if (t.from === t.to) {
        const stroke = t.tone === 'coral' ? 'var(--coral)' : 'var(--ink-2)';
        const marker = t.tone === 'coral' ? 'url(#arrow-coral)' : 'url(#arrow-ink)';
        return `
          <g>
            <path d="M ${a.x - 16} ${a.y - 22} C ${a.x - 36} ${a.y - 72}, ${a.x + 36} ${a.y - 72}, ${a.x + 16} ${a.y - 22}" fill="none" stroke="${stroke}" stroke-width="${t.tone === 'coral' ? '2.2' : '1.5'}" marker-end="${marker}" />
            ${floatingPill({ x: a.x, y: a.y - 68, text: t.label, tone: t.tone === 'coral' ? 'coral' : 'light' })}
          </g>
        `;
      }
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const pad = 42;
      return isoArrow({
        x1: a.x + (dx / dist) * pad,
        y1: a.y + (dy / dist) * (pad * 0.52),
        x2: b.x - (dx / dist) * pad,
        y2: b.y - (dy / dist) * (pad * 0.52),
        curve: t.curve ?? 0,
        tone: t.tone ?? 'ink',
        dashed: Boolean(t.dashed),
        label: t.label ?? '',
        directed: true,
      });
    })
    .join('');

  const stateSvg = states
    .map((s) => {
      const startArrow = s.start
        ? isoArrow({
            x1: s.x - 84,
            y1: s.y,
            x2: s.x - 42,
            y2: s.y,
            tone: 'coral',
            label: 'start',
          })
        : '';
      const acceptRing = s.accept
        ? `<polygon points="${s.x},${s.y - 28} ${s.x + 48},${s.y} ${s.x},${s.y + 28} ${s.x - 48},${s.y}" fill="none" stroke="var(--coral)" stroke-width="2" stroke-dasharray="5 3" />`
        : '';
      const box = isoBox({
        cx: s.x,
        cy: s.y,
        rx: 38,
        ry: 20,
        h: 24,
        tone: s.tone ?? 'paper',
        label: s.label,
        sublabel: s.sub ?? '',
        badge: s.badge ?? '',
        fontSize: 12.5,
      });
      return `${startArrow}${acceptRing}${box}`;
    })
    .join('');

  const calloutSvg = callouts.map((c) => floatingPill(c)).join('');
  return `${stageHeaderBanner(banner, subtitle)}${edgeSvg}${stateSvg}${calloutSvg}`;
}

const SCENE_STRATEGIES = {
  tree: renderTreeScene,
  blocks: renderBlocksScene,
  venn: renderVennScene,
  mapping: renderMappingScene,
  matrix: renderMatrixScene,
  graph: renderGraphScene,
  poset: renderPosetScene,
  automata: renderAutomataScene,
};

export function renderIsometricScene(sceneType, payload) {
  const strategy = SCENE_STRATEGIES[sceneType] ?? renderBlocksScene;
  const content = strategy(payload || {});
  return `
    <svg viewBox="0 0 760 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(payload?.ariaLabel || '離散數學等角視覺化圖示')}">
      ${buildSharedDefs()}
      <rect x="0" y="0" width="760" height="440" fill="url(#iso-bg-grid)" mask="url(#iso-grid-mask)" />
      ${content}
    </svg>
  `;
}
