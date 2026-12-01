/* eslint-disable */
/* global WebImporter */

/**
 * AMD sections transformer.
 * Inserts section breaks (<hr>) and Section Metadata blocks based on
 * payload.template.sections from tools/importer/page-templates.json.
 *
 * A template's sections[] may cover several pages (solutions: ai, silo-ai, advancing-science),
 * each with its own page-unique container ids, so only the sections whose selector matches
 * on the current page are used, and they are processed in DOM order (not list order).
 *
 * Works for templates whose section elements are siblings (home) as well as templates whose
 * section elements live in different wrappers (solutions: each band inside its own
 * .container-parsys column). Section Metadata is therefore placed right before the NEXT
 * matched section's break (document order), not by walking siblings.
 *
 * Section Metadata rows (named after the section model's fields): style (template style), image
 * (decorative band background recorded by amd-cleanup.js), bg-position (top|bottom, omitted for
 * center), bg-fixed (true, fixed-parallax), divider (top|bottom|both, curved fade dividers). Any of
 * them makes the section get metadata, even without a template style.
 */
const MARKER = 'data-excat-section-id';
const FIRST_MARKER = 'data-excat-section-first';

// Band background / divider data recorded by amd-cleanup.js (preprocess) on the band element.
// It is copied onto the section's <hr> marker here, because parsers may replace the band later.
const BG_ATTRS = ['data-excat-bg-src', 'data-excat-bg-alt', 'data-excat-bg-position', 'data-excat-bg-fixed'];
const DIVIDER_ATTR = 'data-excat-divider';
const ALL_ATTRS = [...BG_ATTRS, DIVIDER_ATTR];

// Background data of a section element: the section element itself or its first band with a
// recorded background (document order = outermost band first), plus the union of divider edges.
function readBackground(el) {
  const data = {};
  const bg = el.hasAttribute('data-excat-bg-src') ? el : el.querySelector('[data-excat-bg-src]');
  if (bg) {
    data.src = bg.getAttribute('data-excat-bg-src');
    data.alt = bg.getAttribute('data-excat-bg-alt') || '';
    data.position = bg.getAttribute('data-excat-bg-position') || '';
    data.fixed = bg.getAttribute('data-excat-bg-fixed') === 'true';
  }
  const edges = new Set();
  [el, ...el.querySelectorAll(`[${DIVIDER_ATTR}]`)].forEach((n) => {
    (n.getAttribute(DIVIDER_ATTR) || '').split(' ').filter(Boolean).forEach((e) => edges.add(e));
  });
  if (edges.has('top') && edges.has('bottom')) data.divider = 'both';
  else if (edges.size) data.divider = [...edges][0];
  return data;
}

function hasMetadata(section, data) {
  return Boolean(section.style || data.src || data.divider);
}

function findSection(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector, try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = template && template.sections;
  if (!sections || sections.length < 2) return;

  const doc = element.ownerDocument || document;

  if (hookName === 'beforeTransform') {
    // Sections present on this page, in DOM order (one element per section).
    const matched = [];
    sections.forEach((section) => {
      const el = findSection(element, section);
      if (el && el.parentNode && !matched.some((m) => m.el === el)) matched.push({ section, el });
    });
    // eslint-disable-next-line no-bitwise
    matched.sort((a, b) => (a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1));

    // Reverse order so earlier insertions don't affect later lookups. Every break is marked so
    // afterTransform can find section boundaries after parsers ran. The first matched section
    // needs no break: it only gets a temporary (FIRST_MARKER) break when it is styled.
    for (let i = matched.length - 1; i >= 0; i -= 1) {
      const { section, el } = matched[i];
      const data = readBackground(el);
      if (i === 0 && !hasMetadata(section, data)) continue;
      const hr = doc.createElement('hr');
      hr.setAttribute(MARKER, section.id);
      if (i === 0) hr.setAttribute(FIRST_MARKER, '');
      if (data.src) {
        hr.setAttribute('data-excat-bg-src', data.src);
        hr.setAttribute('data-excat-bg-alt', data.alt);
        if (data.position) hr.setAttribute('data-excat-bg-position', data.position);
        if (data.fixed) hr.setAttribute('data-excat-bg-fixed', 'true');
      }
      if (data.divider) hr.setAttribute(DIVIDER_ATTR, data.divider);
      el.parentNode.insertBefore(hr, el);
    }

    // The recorded data now lives on the markers; drop it from content elements.
    ALL_ATTRS.forEach((attr) => {
      element.querySelectorAll(`[${attr}]:not(hr[${MARKER}])`).forEach((n) => n.removeAttribute(attr));
    });
  }

  if (hookName === 'afterTransform') {
    const byId = new Map(sections.map((s) => [s.id, s]));
    // Breaks in DOM order; each one starts the section named by its marker.
    const markers = [...element.querySelectorAll(`hr[${MARKER}]`)];

    for (let k = markers.length - 1; k >= 0; k -= 1) {
      const marker = markers[k];
      const section = byId.get(marker.getAttribute(MARKER));
      if (!section) continue;
      const src = marker.getAttribute('data-excat-bg-src');
      const divider = marker.getAttribute(DIVIDER_ATTR);
      if (!section.style && !src && !divider) continue;

      const cells = {};
      if (section.style) cells.style = section.style;
      if (src) {
        const img = doc.createElement('img');
        img.setAttribute('src', src);
        img.setAttribute('alt', marker.getAttribute('data-excat-bg-alt') || '');
        // Keys must be the section model's field names (models/_section.json) or the AEM author
        // conversion drops them. The image stays an <img> here so the import rewrites it to its
        // local /media-da/ copy; the author conversion only keeps it once written as a link.
        cells.image = img;
        const position = marker.getAttribute('data-excat-bg-position');
        if (position && position !== 'center') cells['bg-position'] = position;
        if (marker.getAttribute('data-excat-bg-fixed') === 'true') cells['bg-fixed'] = 'true';
      }
      if (divider) cells.divider = divider;

      const meta = WebImporter.Blocks.createBlock(doc, { name: 'Section Metadata', cells });

      // End of this section = right before the next matched section's break.
      const nextMarker = markers[k + 1];
      const surviving = findSection(element, section);
      if (nextMarker) {
        nextMarker.parentNode.insertBefore(meta, nextMarker);
      } else if (surviving && surviving.parentNode) {
        surviving.parentNode.insertBefore(meta, surviving.nextSibling);
      } else {
        // Last section whose element was replaced by a parser: end of the page content.
        element.appendChild(meta);
      }
    }

    // Clean up markers; drop the first section's temporary break so it doesn't open an empty section.
    markers.forEach((marker) => {
      if (marker.hasAttribute(FIRST_MARKER)) {
        marker.remove();
        return;
      }
      marker.removeAttribute(MARKER);
      ALL_ATTRS.forEach((attr) => marker.removeAttribute(attr));
    });
  }
}
