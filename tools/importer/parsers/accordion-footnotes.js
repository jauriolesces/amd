/* eslint-disable */
/* global WebImporter */

/**
 * Parser for accordion-footnotes variant. Base: accordion.
 * Source: https://www.amd.com/en/solutions/ai/advancing-science.html
 * Selector: .footnotes .footnote-container
 * Model (xwalk, blocks/accordion-footnotes/_accordion-footnotes.json):
 *   container of accordion-footnotes-item rows; cells: summary (text) | text (richtext).
 * Source: <details><summary>...<span class="label">Footnotes</span>...</summary>
 *   <div class="footnote-details-container">...<ol><li>...</li></ol></div></details>
 */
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

const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll('details'))
    .filter((d) => !d.parentElement.closest('details'));

  const cells = [];
  items.forEach((item) => {
    const summaryEl = item.querySelector(':scope > summary');
    const labelEl = summaryEl ? (summaryEl.querySelector('.label') || summaryEl) : null;
    const summaryText = normalize(labelEl ? labelEl.textContent : '') || 'Footnotes';

    // Column 1: title (summary field)
    const summaryFrag = document.createDocumentFragment();
    summaryFrag.appendChild(document.createComment(' field:summary '));
    summaryFrag.appendChild(document.createTextNode(summaryText));

    // Column 2: content (text field: the footnote list and any notes)
    const body = item.querySelector(':scope > .footnote-details-container') || item;
    const content = Array.from(body.querySelectorAll('ol, ul, p'))
      .filter((el) => !el.parentElement.closest('ol, ul, p, summary'))
      .filter((el) => normalize(el.textContent));
    content.forEach((el) => el.querySelectorAll('i[class*="fa-"], span[class*="fa-"]').forEach((icon) => icon.remove()));

    const textFrag = document.createDocumentFragment();
    if (content.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      content.forEach((el) => textFrag.appendChild(el));
    }

    cells.push([summaryFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-footnotes', cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  element.replaceWith(block);
}
