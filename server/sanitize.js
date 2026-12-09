'use strict';

const sanitizeHtml = require('sanitize-html');

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;
const VALID_PRESETS = new Set([
  'clean', 'classic', 'glitter', 'aqua', 'sunset', 'midnight',
  'lime', 'hottopic', 'bubblegum', 'custom',
]);
const VALID_PATTERNS = new Set([
  'none', 'stars', 'hearts', 'dots', 'checker', 'stripes',
  'skulls', 'sparkles', 'grid', 'plaid',
]);
const VALID_FONTS = new Set([
  'fredoka', 'nunito', 'comic', 'impact', 'georgia', 'courier', 'verdana', 'trebuchet',
]);
const VALID_MODULE_STYLES = new Set(['rounded', 'bevel', 'borderless']);

const ALLOWED_CSS_PROPS = new Set([
  'color',
  'background-color',
  'font-size',
  'font-weight',
  'font-style',
  'letter-spacing',
  'line-height',
  'text-align',
  'text-shadow',
  'text-transform',
  'text-decoration',
  'border',
  'border-color',
  'border-radius',
  'border-style',
  'border-width',
  'box-shadow',
  'opacity',
  'padding',
  'margin',
]);

const FORBIDDEN_CSS_VALUE_RE = /url\s*\(|expression\s*\(|javascript:|vbscript:|data:|@import|behavior\s*:|-moz-binding|<\/?style|var\s*\(/i;

/**
 * Strict server-side HTML sanitization for Room Studio custom HTML & room blurbs.
 * Prevents XSS, script injection, iframes, event handlers, and CSS url() exfiltration.
 */
function sanitizeRoomHTML(raw = '') {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.slice(0, 4000);
  return sanitizeHtml(trimmed, {
    allowedTags: [
      'b', 'i', 'em', 'strong', 'u', 's', 'br', 'p', 'div', 'span',
      'center', 'small', 'sub', 'sup', 'blockquote', 'hr',
      'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'marquee',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      span: ['class', 'style', 'title'],
      div: ['class', 'style', 'title'],
      p: ['class', 'style'],
      h2: ['style'],
      h3: ['style'],
      h4: ['style'],
      marquee: ['direction', 'scrollamount'],
    },
    allowedClasses: {
      span: ['hl', 'tag'],
      div: ['hl', 'tag'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowedSchemesAppliedToAttributes: ['href'],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          target: '_blank',
          rel: 'noopener noreferrer nofollow',
        },
      }),
    },
    allowedStyles: {
      '*': {
        color: [/^#[0-9a-f]{3,6}$/i, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i],
        'background-color': [/^#[0-9a-f]{3,6}$/i, /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i],
        'text-align': [/^(left|right|center|justify)$/i],
        'font-weight': [/^(normal|bold|[1-9]00)$/i],
        'font-style': [/^(normal|italic)$/i],
        'text-decoration': [/^(none|underline|line-through)$/i],
        'letter-spacing': [/^-?\d+(?:\.\d+)?(px|em|rem)$/i],
        'font-size': [/^\d+(?:\.\d+)?(px|em|rem|%)$/i],
      },
    },
  });
}

/**
 * Strict server-side CSS allowlist & scoping transform for Room Studio.
 * - Eliminates stored-XSS-by-CSS and data exfiltration via url()/expression()/@import
 * - Scopes every rule strictly under `#view-room.themed` so user styles never leak to app chrome
 */
function sanitizeRoomCSS(raw = '') {
  if (typeof raw !== 'string') return '';
  if (process.env.ALLOW_CUSTOM_CSS === 'false') return '';
  const cleaned = raw
    .slice(0, 4000)
    .replace(/\/\*[\s\S]*?\*\//g, '') // strip comments
    .replace(/@[a-z-]+[^{;]*[;{][^}]*}?/gi, ''); // strip all @-rules (@import, @font-face, @media, etc.)

  const safeBlocks = [];
  const blockRe = /([^{}]+)\{([^{}]*)\}/g;
  let match;
  let count = 0;

  while ((match = blockRe.exec(cleaned)) !== null && count < 40) {
    const rawSelectors = match[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const safeSelectors = [];
    for (const sel of rawSelectors) {
      // Only allow simple safe class/tag/descendant selectors within room; reject body/html/:root/topbar/auth
      if (sel.length > 80) continue;
      if (!/^[a-z0-9_.#\s>+:*-]+$/i.test(sel)) continue;
      if (/\b(html|body|head|script|style|topbar|auth|bottomnav|sheet|toast)\b/i.test(sel)) continue;
      if (/:root/i.test(sel)) continue;
      const normalized = sel.replace(/^#view-room(\.themed)?\s*/i, '').trim();
      safeSelectors.push(normalized ? `#view-room.themed ${normalized}` : '#view-room.themed');
    }
    if (!safeSelectors.length) continue;

    const safeDecls = [];
    for (const part of match[2].split(';')) {
      const colonIdx = part.indexOf(':');
      if (colonIdx === -1) continue;
      const prop = part.slice(0, colonIdx).trim().toLowerCase();
      const val = part.slice(colonIdx + 1).trim();
      if (!ALLOWED_CSS_PROPS.has(prop)) continue;
      if (!val || val.length > 120) continue;
      if (FORBIDDEN_CSS_VALUE_RE.test(val)) continue;
      // Only allow safe characters in CSS values
      if (!/^[a-z0-9#(),.\s%+\-/'"]+$/i.test(val)) continue;
      safeDecls.push(`  ${prop}: ${val};`);
    }

    if (safeDecls.length) {
      safeBlocks.push(`${safeSelectors.join(', ')} {\n${safeDecls.join('\n')}\n}`);
      count++;
    }
  }

  return safeBlocks.join('\n');
}

function sanitizeImageUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return null;
  // Allow same-origin uploaded files
  if (/^\/uploads\/[a-z0-9_.-]+\.(jpg|jpeg|png|webp|gif)$/i.test(trimmed)) {
    return trimmed;
  }
  // Allow safe HTTPS external image URLs (block javascript:, data:, http:, quotes/parens that break CSS url('...'))
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (/['"()\\\s]/.test(parsed.href)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function defaultTheme() {
  return {
    presetId: 'clean',
    customBg: null,
    text: null,
    accent: null,
    pattern: null,
    fontId: 'fredoka',
    imgDataUrl: null,
    imgURL: null,
    moduleStyle: 'rounded',
    glitter: false,
    glow: false,
    sparkleCursor: false,
    customHTML: '',
    customCSS: '',
  };
}

function sanitizeTheme(input = {}) {
  const base = defaultTheme();
  if (!input || typeof input !== 'object') return base;

  const presetId = VALID_PRESETS.has(input.presetId) ? input.presetId : 'clean';
  const customBg = HEX_COLOR_RE.test(input.customBg || '') ? input.customBg : null;
  const text = HEX_COLOR_RE.test(input.text || '') ? input.text : null;
  const accent = HEX_COLOR_RE.test(input.accent || '') ? input.accent : null;
  const pattern = input.pattern === null || input.pattern === undefined
    ? null
    : (VALID_PATTERNS.has(input.pattern) ? input.pattern : 'none');
  const fontId = VALID_FONTS.has(input.fontId) ? input.fontId : 'fredoka';
  const moduleStyle = VALID_MODULE_STYLES.has(input.moduleStyle) ? input.moduleStyle : 'rounded';
  const imgURL = sanitizeImageUrl(input.imgURL);

  return {
    presetId,
    customBg,
    text,
    accent,
    pattern,
    fontId,
    // Server never stores raw inline base64 imgDataUrl in theme JSON; uploads go through POST /api/uploads -> imgURL
    imgDataUrl: null,
    imgURL,
    moduleStyle,
    glitter: Boolean(input.glitter),
    glow: Boolean(input.glow),
    sparkleCursor: Boolean(input.sparkleCursor),
    customHTML: sanitizeRoomHTML(input.customHTML || ''),
    customCSS: sanitizeRoomCSS(input.customCSS || ''),
  };
}

module.exports = {
  sanitizeRoomHTML,
  sanitizeRoomCSS,
  sanitizeImageUrl,
  sanitizeTheme,
  defaultTheme,
};
