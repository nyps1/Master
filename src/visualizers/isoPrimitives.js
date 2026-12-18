/**
 * Isometric 3D SVG Primitives.
 *
 * Uses crisp 30-degree isometric projection with coral diagonal hatch patterns,
 * warm paper/blush/charcoal faces, and floating dark/coral callout pills.
 * Every helper returns pure SVG strings so rendering remains deterministic and
 * decoupled from Vue reactive DOM mutations.
 */

export function escapeXml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildSharedDefs() {
  return `
    <defs>
      <pattern id="coral-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <rect width="7" height="7" fill="var(--coral-100)" />
        <line x1="0" y1="0" x2="0" y2="7" stroke="var(--coral)" stroke-width="2.1" />
      </pattern>
      <pattern id="coral-hatch-strong" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
        <rect width="6" height="6" fill="var(--coral)" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,0.34)" stroke-width="1.6" />
      </pattern>
      <pattern id="ink-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)">
        <rect width="7" height="7" fill="var(--paper-sunk)" />
        <line x1="0" y1="0" x2="0" y2="7" stroke="var(--line-strong)" stroke-width="1.6" />
      </pattern>
      <pattern id="iso-bg-grid" width="56" height="32.33" patternUnits="userSpaceOnUse">
        <path d="M 0 16.165 L 28 0 L 56 16.165 L 28 32.33 Z" fill="none" stroke="var(--grid-line)" stroke-width="0.75" opacity="0.65" />
      </pattern>
      <radialGradient id="stage-vignette" cx="50%" cy="50%" r="58%">
        <stop offset="52%" stop-color="white" stop-opacity="1" />
        <stop offset="100%" stop-color="white" stop-opacity="0" />
      </radialGradient>
      <mask id="iso-grid-mask">
        <rect x="0" y="0" width="760" height="460" fill="url(#stage-vignette)" />
      </mask>
      <marker id="arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--ink-2)" />
      </marker>
      <marker id="arrow-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--coral)" />
      </marker>
      <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--ink-4)" />
      </marker>
    </defs>
  `;
}

/**
 * Draw an isometric 3D cuboid centered horizontally at (cx, cy) where cy is the
 * center of its top diamond face.
 *
 * tone: 'paper' | 'blush' | 'coral' | 'dark' | 'sage' | 'ghost'
 */
export function isoBox({
  cx,
  cy,
  rx = 42,
  ry = 22,
  h = 26,
  tone = 'paper',
  label = '',
  sublabel = '',
  badge = '',
  fontSize = 13,
}) {
  const effectiveRx = Math.max(rx, Math.min(118, String(label).length * 4.5 + 24));
  const effectiveRy = Math.max(ry, Math.round(effectiveRx * 0.44));
  const topPts = `${cx},${cy - effectiveRy} ${cx + effectiveRx},${cy} ${cx},${cy + effectiveRy} ${cx - effectiveRx},${cy}`;
  const leftPts = `${cx - effectiveRx},${cy} ${cx},${cy + effectiveRy} ${cx},${cy + effectiveRy + h} ${cx - effectiveRx},${cy + h}`;
  const rightPts = `${cx + effectiveRx},${cy} ${cx},${cy + effectiveRy} ${cx},${cy + effectiveRy + h} ${cx + effectiveRx},${cy + h}`;

  let topFill = 'var(--iso-top)';
  let leftFill = 'var(--iso-left)';
  let rightFill = 'url(#ink-hatch)';
  let stroke = 'var(--iso-stroke)';
  let textColor = 'var(--ink)';
  let subColor = 'var(--ink-3)';
  let opacity = '1';
  let dash = '';

  if (tone === 'blush') {
    topFill = 'var(--iso-blush)';
    leftFill = 'var(--coral-100)';
    rightFill = 'url(#coral-hatch)';
    stroke = 'var(--coral-deep)';
    textColor = 'var(--coral-ink)';
    subColor = 'var(--coral-ink)';
  } else if (tone === 'coral') {
    topFill = 'var(--coral)';
    leftFill = 'var(--coral-deep)';
    rightFill = 'url(#coral-hatch-strong)';
    stroke = 'var(--coral-ink)';
    textColor = '#ffffff';
    subColor = 'rgba(255,255,255,0.88)';
  } else if (tone === 'dark') {
    topFill = 'var(--iso-dark-top)';
    leftFill = 'var(--iso-dark)';
    rightFill = 'var(--code-bg-deep)';
    stroke = 'var(--iso-dark)';
    textColor = '#faf8f3';
    subColor = '#cfc9bf';
  } else if (tone === 'sage') {
    topFill = 'var(--sage-100)';
    leftFill = 'var(--sage-100)';
    rightFill = 'var(--sage)';
    stroke = 'var(--sage)';
    textColor = 'var(--sage)';
    subColor = 'var(--sage)';
  } else if (tone === 'ghost') {
    topFill = 'var(--paper-raised)';
    leftFill = 'var(--paper)';
    rightFill = 'var(--paper-sunk)';
    stroke = 'var(--line-strong)';
    textColor = 'var(--ink-4)';
    subColor = 'var(--ink-4)';
    opacity = '0.42';
    dash = 'stroke-dasharray="4 3"';
  }

  // Soft ground shadow beneath the block
  const shadowPts = `${cx},${cy - effectiveRy + h + 9} ${cx + effectiveRx + 4},${cy + h + 9} ${cx},${cy + effectiveRy + h + 11} ${cx - effectiveRx - 4},${cy + h + 9}`;

  const labelEl = label
    ? `<text x="${cx}" y="${cy + (sublabel ? -2 : 4)}" text-anchor="middle" fill="${textColor}" font-family="var(--font-mono)" font-size="${fontSize}" font-weight="700">${escapeXml(label)}</text>`
    : '';

  const subEl = sublabel
    ? `<text x="${cx}" y="${cy + 13}" text-anchor="middle" fill="${subColor}" font-family="var(--font-body)" font-size="10.5" font-weight="600">${escapeXml(sublabel)}</text>`
    : '';

  const badgeEl = badge
    ? floatingPill({
        x: cx,
        y: cy - effectiveRy - 15,
        text: badge,
        tone: tone === 'coral' || tone === 'blush' ? 'coral' : 'dark',
      })
    : '';

  return `
    <g opacity="${opacity}" class="iso-block">
      ${tone === 'ghost' ? '' : `<polygon points="${shadowPts}" fill="rgba(42,43,47,0.08)" />`}
      <polygon points="${leftPts}" fill="${leftFill}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round" ${dash} />
      <polygon points="${rightPts}" fill="${rightFill}" stroke="${stroke}" stroke-width="1.35" stroke-linejoin="round" ${dash} />
      <polygon points="${topPts}" fill="${topFill}" stroke="${stroke}" stroke-width="1.4" stroke-linejoin="round" ${dash} />
      ${labelEl}
      ${subEl}
      ${badgeEl}
    </g>
  `;
}

export function floatingPill({ x, y, text, tone = 'dark' }) {
  const safe = escapeXml(text);
  const approxWidth = Math.max(48, safe.length * 8.2 + 20);
  const h = 23;
  const rx = x - approxWidth / 2;
  const ry = y - h / 2;
  const bg =
    tone === 'coral'
      ? 'var(--coral)'
      : tone === 'light'
      ? 'var(--surface-card)'
      : 'var(--code-bg)';
  const fg = tone === 'light' ? 'var(--ink)' : '#ffffff';
  const stroke = tone === 'light' ? 'var(--line-strong)' : 'none';

  return `
    <g>
      <rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${approxWidth.toFixed(1)}" height="${h}" rx="11.5" fill="${bg}" stroke="${stroke}" stroke-width="1" />
      <text x="${x}" y="${y + 4}" text-anchor="middle" fill="${fg}" font-family="var(--font-mono)" font-size="11" font-weight="600">${safe}</text>
    </g>
  `;
}

export function isoArrow({
  x1,
  y1,
  x2,
  y2,
  curve = 0,
  tone = 'ink',
  dashed = false,
  label = '',
  directed = true,
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + curve;
  const stroke =
    tone === 'coral'
      ? 'var(--coral)'
      : tone === 'muted'
      ? 'var(--ink-4)'
      : 'var(--ink-2)';
  const marker = directed
    ? tone === 'coral'
      ? 'url(#arrow-coral)'
      : tone === 'muted'
      ? 'url(#arrow-muted)'
      : 'url(#arrow-ink)'
    : '';
  const dashAttr = dashed ? 'stroke-dasharray="5 4"' : '';
  const width = tone === 'coral' ? '2.2' : '1.5';

  const d =
    curve === 0
      ? `M ${x1} ${y1} L ${x2} ${y2}`
      : `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;

  const lx = mx;
  const ly = curve === 0 ? my - 8 : (y1 + 2 * my + y2) / 4 - 6;
  const labelEl = label
    ? `<rect x="${(lx - (label.length * 6 + 12) / 2).toFixed(1)}" y="${(ly - 11).toFixed(1)}" width="${(label.length * 6 + 12).toFixed(1)}" height="18" rx="6" fill="var(--surface-card)" stroke="var(--line)" stroke-width="1" />
       <text x="${lx}" y="${ly + 1.5}" text-anchor="middle" fill="${tone === 'coral' ? 'var(--coral-ink)' : 'var(--ink-2)'}" font-family="var(--font-mono)" font-size="10.5" font-weight="700">${escapeXml(label)}</text>`
    : '';

  return `
    <g>
      <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${dashAttr} ${marker ? `marker-end="${marker}"` : ''} />
      ${labelEl}
    </g>
  `;
}

export function stageHeaderBanner(title, subtitle) {
  if (!title) return '';
  return `
    <g>
      <text x="26" y="34" fill="var(--ink-3)" font-family="var(--font-mono)" font-size="11.5" font-weight="700" letter-spacing="0.06em">${escapeXml(title)}</text>
      ${
        subtitle
          ? `<text x="26" y="53" fill="var(--ink)" font-family="var(--font-body)" font-size="13.5" font-weight="700">${escapeXml(subtitle)}</text>`
          : ''
      }
    </g>
  `;
}
