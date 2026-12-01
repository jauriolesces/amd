/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-highlights variant. Base: cards.
 * Sources:
 *   home:      https://www.amd.com/en.html
 *              .bg-top .columns.amd-flex-align-stretch-bg (3 text-only boxes: H3 + paragraph)
 *   solutions: https://www.amd.com/en/solutions/ai.html
 *              .fixed-parallax .columns.amd-flex-align-stretch-bg (Why AMD: eyebrow, H4, paragraph)
 *              .fixed-parallax .columns.amd-flex-align-stretch   (Deployment Options: icon, eyebrow, H4,
 *                paragraph, button; Get Started: cover image, eyebrow, H4, paragraph, button;
 *                Resources: teaser cards with title, description, link)
 *   silo-ai:   #container-431f93a663 .columns:has(> .row.row-cols-md-3) (3 text boxes: H4 + paragraph)
 *   advancing-science:
 *              #container-40f409a497 .columns:has(> .row.row-cols-md-3) (3 text boxes: H4 + paragraph
 *                with inline links)
 *              #container-cf75aeb659 .row.row-cols-xl-3 (2 teaser cards: H3, paragraph, link; the
 *                selector matches the .row itself)
 * Model (xwalk): container of cards-highlights-item rows; cells: image | text | ctastyle (empty).
 * The image cell is filled only when the card has a real <img>; Font Awesome icon glyphs
 * (<i class="fa-...">) have no image asset and are not migrated.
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

// Accessibility widget filler text (e.g. "Empty heading") that must not become content.
const NOISE_SELECTOR = '.data-uw-rm-autofix-hide, .sr-only';

function cleanText(el) {
  if (!el) return '';
  const clone = el.cloneNode(true);
  clone.querySelectorAll(NOISE_SELECTOR).forEach((n) => n.remove());
  return normalize(clone.textContent);
}

function makeEl(document, tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

function makeLinkParagraph(document, href, label) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.textContent = label;
  p.appendChild(a);
  return p;
}

// Trailing <br> (often wrapped in empty <b>) leaves stray line breaks.
function trimParagraph(p) {
  p.querySelectorAll(NOISE_SELECTOR).forEach((n) => n.remove());
  // Inline links (advancing-science): drop the Font Awesome glyph and the <u> wrapper inside the link.
  p.querySelectorAll('a [class*="fa-"]').forEach((n) => n.remove());
  p.querySelectorAll('a u').forEach((u) => u.replaceWith(...u.childNodes));
  p.querySelectorAll('a').forEach((a) => { if (!a.children.length) a.textContent = normalize(a.textContent); });
  let last = p.lastChild;
  while (last && (
    (last.nodeType === 3 && !normalize(last.textContent))
    || (last.nodeType === 1 && (last.tagName === 'BR' || (!normalize(last.textContent) && !last.querySelector('img'))))
  )) {
    last.remove();
    last = p.lastChild;
  }
  return p;
}

/** Teaser card (solutions Resources): article.card with .card-title / .card-text / .card-links. */
function teaserText(card, document) {
  const nodes = [];
  const title = card.querySelector('.card-title');
  const titleText = cleanText(title);
  if (titleText) {
    // Whole-card link (ai / advancing-science Resources): the title (a.card-heading-link) links to
    // the card's CTA target, so it stays a link. The card-image-link has no image on these cards.
    const cardLink = card.querySelector('.card-title a[href], a.card-heading-link[href], a.card-image-link[href]');
    const heading = document.createElement(title.tagName.toLowerCase());
    if (cardLink) {
      heading.appendChild(makeEl(document, 'a', titleText));
      heading.firstChild.setAttribute('href', cardLink.getAttribute('href'));
    } else {
      heading.textContent = titleText;
    }
    nodes.push(heading);
  }
  const textEl = card.querySelector('.card-text');
  if (textEl) {
    const paras = Array.from(textEl.querySelectorAll(':scope > p')).filter((p) => normalize(p.textContent));
    if (paras.length) paras.forEach((p) => nodes.push(trimParagraph(p)));
    else if (cleanText(textEl)) nodes.push(makeEl(document, 'p', cleanText(textEl)));
  }
  const links = Array.from(card.querySelectorAll('.card-links a[href]'))
    .map((a) => ({ href: a.getAttribute('href'), label: cleanText(a) }))
    .filter((l) => l.label);
  if (links.length) {
    // A list keeps the card links as text links (not decorated as buttons), as in carousel-cards.
    const ul = document.createElement('ul');
    links.forEach(({ href, label }) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.textContent = label;
      li.appendChild(a);
      ul.appendChild(li);
    });
    nodes.push(ul);
  }
  return nodes;
}

/** Text box (home Why AMD, solutions Why AMD / Deployment Options / Get Started). */
function boxText(item, document) {
  const nodes = [];
  const eyebrow = item.querySelector('.text-eyebrow');
  const eyebrowText = cleanText(eyebrow);
  if (eyebrowText) nodes.push(makeEl(document, 'p', eyebrowText));

  const textRoot = item.querySelector('.cmp-text') || item;
  const heading = textRoot.querySelector('h1, h2, h3, h4, h5, h6');
  const headingText = cleanText(heading);
  if (headingText) nodes.push(makeEl(document, heading.tagName.toLowerCase(), headingText));

  Array.from(textRoot.querySelectorAll(':scope > p, :scope > ul, :scope > ol'))
    .filter((el) => el !== eyebrow && normalize(el.textContent))
    .forEach((el) => nodes.push(el.tagName === 'P' ? trimParagraph(el) : el));

  // Buttons (outlined CTA components) become standalone links, decorated as buttons in EDS.
  item.querySelectorAll('.button a[href], a.btn[href]').forEach((a) => {
    const label = cleanText(a);
    if (label) nodes.push(makeLinkParagraph(document, a.getAttribute('href'), label));
  });
  return nodes;
}

export default function parse(element, { document }) {
  // Most instances match the .columns wrapper; advancing-science "More Ways" matches the .row itself.
  const items = element.classList.contains('row')
    ? Array.from(element.querySelectorAll(':scope > div'))
    : Array.from(element.querySelectorAll(':scope > .row > div'));

  const cells = [];
  items.forEach((item) => {
    const card = item.querySelector('article.card, .cmp-teaser');
    const img = item.querySelector('.cmp-image img, .card-img-top img, img');

    const textNodes = card ? teaserText(card, document) : boxText(item, document);
    if (!textNodes.length && !img) return;

    // Column 1: image (only when the card has a real image)
    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    // Column 2: text
    const textFrag = document.createDocumentFragment();
    if (textNodes.length) {
      textFrag.appendChild(document.createComment(' field:text '));
      textNodes.forEach((n) => textFrag.appendChild(n));
    }

    // Column 3: ctastyle (no source equivalent; left empty -> model default)
    cells.push([imageFrag, textFrag, '']);
  });

  // Block option (model field `classes`): `flush` for text boxes authored without the
  // Bootstrap `.container-fluid` wrapper (the padded inner box) inside each column container.
  // Only advancing-science Overview (#container-40f409a497) is built that way; the silo-ai Overview
  // and the home / ai text boxes wrap every column in .container-fluid, and teaser cards
  // (article.card) are a different look, so they never get the option.
  const flush = items.length > 0 && items.every((item) => !item.querySelector('article.card, .cmp-teaser')
    && !!item.querySelector('.cmp-container__content') && !item.querySelector('.container-fluid'));
  const block = WebImporter.Blocks.createBlock(document, { name: flush ? 'cards-highlights (flush)' : 'cards-highlights', cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  element.replaceWith(block);
}
