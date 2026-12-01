/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-centered variant. Base: hero.
 * Source: https://www.amd.com/en.html
 * Selector: .container-parsys.slab-middle
 * Also: https://www.amd.com/en/solutions/ai/silo-ai.html  selector: #container-b7cca017eb
 *   (the band container itself: background photo `> .cmp-container__image img` kept by the cleanup
 *   transformer; centered H2 "together we advance_AI" and a paragraph in separate text components).
 * Model (xwalk, blocks/hero-centered/_hero-centered.json):
 *   row 1 image (+ imageAlt collapsed), row 2 text (eyebrow, heading, paragraph, CTA),
 *   rows 3-5 ctalabel / ctalink / ctastyle (left empty; CTA lives in the text field).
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

export default function parse(element, { document }) {
  const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

  // silo-ai: the selector matches the band .cmp-container itself (home: its .container-parsys wrapper).
  const isBand = element.classList.contains('cmp-container');
  const img = isBand
    ? element.querySelector(':scope > .cmp-container__image img')
    : (element.querySelector(':scope > .cmp-container > .cmp-container__image img')
      || element.querySelector('.cmp-container__image img'));
  const content = (isBand
    ? element.querySelector(':scope > .cmp-container__content')
    : element.querySelector(':scope > .cmp-container > .cmp-container__content')) || element;
  // home: one text component holds eyebrow, heading and paragraph; silo-ai splits heading and
  // paragraph across text components, so the whole band content is the text scope.
  const textCol = isBand ? content : (content.querySelector('.text') || content);
  const eyebrow = textCol.querySelector('.text-eyebrow');
  const heading = textCol.querySelector('.cmp-text h1, .cmp-text h2, .cmp-text h3')
    || textCol.querySelector('h1, h2, h3');
  const paragraphs = Array.from(textCol.querySelectorAll('.cmp-text p'));
  const ctas = Array.from(content.querySelectorAll('.button a[href]'));

  // Row 1: background image
  const imageFrag = document.createDocumentFragment();
  if (img) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
  }

  // Row 2: text
  const textFrag = document.createDocumentFragment();
  const eyebrowText = normalize(eyebrow ? eyebrow.textContent : '');
  const headingText = normalize(heading ? heading.textContent : '');
  const paraTexts = paragraphs.map((p) => normalize(p.textContent)).filter(Boolean);
  const ctaItems = ctas
    .map((a) => ({ href: a.getAttribute('href'), label: normalize(a.textContent) }))
    .filter((c) => c.label);

  if (eyebrowText || headingText || paraTexts.length || ctaItems.length) {
    textFrag.appendChild(document.createComment(' field:text '));
  }
  if (eyebrowText) {
    const p = document.createElement('p');
    p.textContent = eyebrowText;
    textFrag.appendChild(p);
  }
  if (headingText) {
    const h2 = document.createElement(heading.tagName.toLowerCase());
    h2.textContent = headingText;
    textFrag.appendChild(h2);
  }
  paraTexts.forEach((t) => {
    const p = document.createElement('p');
    p.textContent = t;
    textFrag.appendChild(p);
  });
  ctaItems.forEach(({ href, label }) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', href);
    a.textContent = label;
    p.appendChild(a);
    textFrag.appendChild(p);
  });

  const cells = [
    [imageFrag],
    [textFrag],
    [''], // ctalabel
    [''], // ctalink
    [''], // ctastyle
  ];

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-centered', cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  element.replaceWith(block);
}
