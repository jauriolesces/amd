/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-media variant. Base: columns.
 * Source: https://www.amd.com/en/solutions/ai.html
 * Selector: #challenge .columns.amd-flex-align-middle
 *   Left column: eyebrow, H2 pair, paragraph, bullet list. Right column: image.
 * Also: https://www.amd.com/en/solutions/ai/silo-ai.html
 *   #container-431f93a663 .columns.amd-flex-justify-center:has(.col-md-10)  image | H3, paragraph, Learn More
 *   #container-7bbb6bd58e .columns.amd-flex-justify-center                  image | H3, paragraph, CTA
 *     (a single col-md-10 wrapper around a nested .columns row: the nested row gives the columns)
 *   #container-243ce8dfa4  band photo | H2, paragraph   (the band .cmp-container itself; the photo
 *   #container-b0aaa23735  H2, paragraph | band photo    `> .cmp-container__image img` is shown behind
 *     the empty grid column, so it fills that column and the source column order is preserved)
 * Model (xwalk, blocks/columns-media/_columns-media.json): columns block
 *   (no per-cell field hints). One row, one cell per source column.
 */
const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

const SOURCE_ORIGIN = 'https://www.amd.com';
// Pages migrated to this site: links to them become site-relative, other amd.com links stay absolute.
const MIGRATED_PATHS = ['/en', '/en/solutions/ai', '/en/solutions/ai/silo-ai', '/en/solutions/ai/advancing-science'];

function rewriteHref(href) {
  if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) return href;
  let url;
  try { url = new URL(href, `${SOURCE_ORIGIN}/`); } catch (e) { return href; }
  if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
  const path = url.pathname.replace(/\.html?$/i, '').replace(/\/$/, '');
  if (MIGRATED_PATHS.includes(path)) return `${path}${url.search}${url.hash}`;
  return url.href;
}

function collectColumnContent(column, document) {
  const content = [];
  // Each AEM component (text / image / button / title) is a direct child of the column grid.
  const components = Array.from(column.querySelectorAll('.aem-Grid > .aem-GridColumn'))
    .filter((comp) => !comp.parentElement.closest('.aem-GridColumn'));

  components.forEach((comp) => {
    if (comp.classList.contains('image')) {
      const img = comp.querySelector('img');
      if (img) content.push(img);
      return;
    }
    if (comp.classList.contains('button')) {
      const link = comp.querySelector('a[href]');
      const label = normalize(link ? link.textContent : '');
      if (link && label) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', link.getAttribute('href'));
        a.textContent = label;
        p.appendChild(a);
        content.push(p);
      }
      return;
    }
    // text / title components
    const eyebrow = comp.querySelector(':scope > .text-eyebrow');
    if (eyebrow && normalize(eyebrow.textContent)) {
      const p = document.createElement('p');
      p.textContent = normalize(eyebrow.textContent);
      content.push(p);
    }
    const textRoot = comp.querySelector('.cmp-text, .cmp-title') || comp;
    Array.from(textRoot.children).forEach((child) => {
      if (child.classList.contains('text-eyebrow')) return;
      if (!normalize(child.textContent) && !child.querySelector('img')) return;
      if (/^H[1-6]$/.test(child.tagName)) {
        const h = document.createElement(child.tagName.toLowerCase());
        h.textContent = normalize(child.textContent);
        content.push(h);
      } else {
        content.push(child);
      }
    });
  });

  // Fallback (the block's own wrapper is a grid column, so the components above are skipped):
  // semantic elements in document order; button components (silo-ai "Learn More") become
  // standalone links, decorated as buttons in EDS.
  if (!components.length) {
    column.querySelectorAll('img, h1, h2, h3, h4, h5, h6, p, ul, ol, .button a[href]').forEach((el) => {
      if (el.parentElement.closest('p, ul, ol, h1, h2, h3, h4, h5, h6')) return;
      if (el.tagName === 'A') {
        const label = normalize(el.textContent);
        if (!label) return;
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', el.getAttribute('href'));
        a.textContent = label;
        p.appendChild(a);
        content.push(p);
        return;
      }
      content.push(el);
    });
  }
  return content;
}

/** Source grid columns; descends through a single wrapper column around a nested .columns row. */
function findColumns(element) {
  const row = element.querySelector(':scope > .row') || element.querySelector('.columns > .row');
  let columns = row ? Array.from(row.querySelectorAll(':scope > div')) : [];
  while (columns.length === 1) {
    const nested = columns[0].querySelector('.columns > .row');
    if (!nested) break;
    columns = Array.from(nested.querySelectorAll(':scope > div'));
  }
  return columns;
}

export default function parse(element, { document }) {
  const columns = findColumns(element);
  // Band photo (silo-ai band containers): fills the grid column that is empty on the source.
  const bandImg = element.classList.contains('cmp-container')
    ? element.querySelector(':scope > .cmp-container__image img')
    : null;

  const contents = columns.map((column) => collectColumnContent(column, document));
  if (bandImg) {
    const empty = contents.findIndex((content) => !content.length);
    if (empty >= 0) contents[empty] = [bandImg];
    else contents.unshift([bandImg]);
  }
  const row = contents.map((content) => (content.length ? content : ''));

  const cells = [row];
  // silo-ai band containers (#container-243ce8dfa4 World-Class AI Lab, #container-b0aaa23735 AI
  // Platforms & Solutions): the photo is a full-width 1440x450 band behind / next to the text, not a
  // column image. Marked with the `band` block option (model field `classes`); styled in block CSS.
  const name = bandImg ? 'columns-media (band)' : 'columns-media';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  // The ai "The Path Is Complex." H2 is teal as a whole (source span.text-teal, turned into <em> by
  // amd-cleanup.js); the block renders a second consecutive heading teal, so it stays plain text.
  block.querySelectorAll('h1 em, h2 em, h3 em, h4 em, h5 em, h6 em').forEach((em) => em.replaceWith(...em.childNodes));
  element.replaceWith(block);
}
