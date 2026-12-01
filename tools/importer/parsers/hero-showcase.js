/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-showcase variant. Base: hero.
 * Sources:
 *   home:      https://www.amd.com/en.html            selector: .aem-GridColumn > .heroShowcase
 *   solutions: https://www.amd.com/en/solutions/ai.html selector: .cmp-container:has(> .cmp-container__video)
 *              https://www.amd.com/en/solutions/ai/silo-ai.html, .../advancing-science.html
 *              selector: .cmp-container:has(> .cmp-container__image):has(.heroExpressive)
 * Teal title highlight (home "Advancing AI"): kept as <em> in the heading (see appendHeading).
 * Model (xwalk, blocks/hero-showcase/_hero-showcase.json):
 *   row 1 image (+ imageAlt collapsed), row 2 text (richtext),
 *   rows 3-5 ctalabel / ctalink / ctastyle (left empty; CTA lives in the text field).
 *
 * home: photo hero. The source element also contains the featured news carousel
 * (cards-featured). That carousel (or its already-built block table) is moved after
 * the hero block so the cards-featured parser still finds it inside the outer
 * .heroShowcase column.
 *
 * solutions: expressive hero (.heroExpressive).
 *   - ai: video background. The video has no poster/img, so the image row stays empty and the
 *     video URL is kept as a trailing link in the text field (eyebrow, h1, subtitle, video link).
 *   - silo-ai / advancing-science: photo background (band picture `> .cmp-container__image img`,
 *     kept by the cleanup transformer) as the image; eyebrow / h1 / subtitle as text; no video.
 *
 * Block option (model field `classes`): `no-scrim` for a photo band hero whose source has no dark
 * gradient scrim layer (`> .cmp-container__content.bkgGradient` absent): silo-ai gets it,
 * advancing-science (has the scrim) does not. The ai video hero and the home hero never get it.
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

function rewriteLinks(root) {
  root.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
}

const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

function absoluteUrl(src) {
  try {
    return new URL(src, SOURCE_ORIGIN).href;
  } catch (e) {
    return src;
  }
}

function appendParagraph(document, frag, text, tag = 'p') {
  if (!text) return;
  const el = document.createElement(tag);
  el.textContent = text;
  frag.appendChild(el);
}

/**
 * Heading rebuilt from the source title, keeping the teal highlight as <em> (the site CSS renders
 * h1 em teal): the teal span (home: span.hero-emphasis--teal; solutions: span.text-teal) or the <em>
 * that amd-cleanup.js already made of it. Other markup is flattened to text; accessibility-widget
 * filler is dropped.
 */
const TEAL = 'em, .hero-emphasis--teal, .text-teal';

function appendHeading(document, frag, source, fallbackText, tag) {
  if (!source || !source.querySelector(TEAL)) {
    appendParagraph(document, frag, fallbackText, tag);
    return;
  }
  const h = document.createElement(tag);
  const walk = (node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) h.append(document.createTextNode(child.textContent.replace(/\s+/g, ' ')));
      else if (child.nodeType !== 1 || child.matches('.data-uw-rm-autofix-hide, .sr-only')) return;
      else if (child.matches(TEAL)) {
        const em = document.createElement('em');
        em.textContent = normalize(child.textContent);
        if (!em.textContent) return;
        // spaces at the edge of the highlight stay outside the <em> (valid markdown emphasis)
        if (/^\s/.test(child.textContent)) h.append(document.createTextNode(' '));
        h.append(em);
        if (/\s$/.test(child.textContent)) h.append(document.createTextNode(' '));
      } else walk(child);
    });
  };
  walk(source);
  // trim outer whitespace
  while (h.firstChild && h.firstChild.nodeType === 3 && !h.firstChild.textContent.trim()) h.firstChild.remove();
  while (h.lastChild && h.lastChild.nodeType === 3 && !h.lastChild.textContent.trim()) h.lastChild.remove();
  if (h.firstChild && h.firstChild.nodeType === 3) h.firstChild.textContent = h.firstChild.textContent.replace(/^\s+/, '');
  if (h.lastChild && h.lastChild.nodeType === 3) h.lastChild.textContent = h.lastChild.textContent.replace(/\s+$/, '');
  frag.appendChild(h);
}

function appendLink(document, frag, href, label) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.textContent = label;
  p.appendChild(a);
  frag.appendChild(p);
}

function buildCells(imageFrag, textFrag) {
  return [
    [imageFrag],
    [textFrag],
    [''], // ctalabel
    [''], // ctalink
    [''], // ctastyle
  ];
}

/** solutions: expressive hero (.heroExpressive inside a video or photo band container). */
function parseVideoHero(element, document) {
  const video = element.querySelector(':scope > .cmp-container__video video');
  const sourceEl = video ? video.querySelector('source[src]') : null;
  const videoSrc = (sourceEl && sourceEl.getAttribute('src')) || (video && video.getAttribute('src')) || '';
  const poster = video ? video.getAttribute('poster') : '';
  const content = element.querySelector('.heroExpressive .hero-content') || element.querySelector('.hero-content') || element;
  // Inline hero image first, else the band background photo (silo-ai / advancing-science).
  const isRealImg = (el) => el && !/^data:/i.test(el.getAttribute('src') || '');
  const img = [content.querySelector('img'), element.querySelector(':scope > .cmp-container__image img')]
    .find(isRealImg);

  const eyebrow = normalize((content.querySelector('.pre-title') || {}).textContent);
  const titleEl = content.querySelector('h1, h2');
  const title = normalize(titleEl ? titleEl.textContent : '');
  const subtitle = normalize((content.querySelector('.sub-title') || {}).textContent);
  const ctaLinks = Array.from(content.querySelectorAll('.heroButtons a[href], .button a[href]'));

  // Row 1: image (inline/band image or video poster; none on the ai page)
  const imageFrag = document.createDocumentFragment();
  if (img) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
  } else if (poster) {
    const posterImg = document.createElement('img');
    posterImg.setAttribute('src', absoluteUrl(poster));
    posterImg.setAttribute('alt', '');
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(posterImg);
  }

  // Row 2: text (eyebrow, heading, subtitle, CTAs, background video link)
  const textFrag = document.createDocumentFragment();
  if (eyebrow || title || subtitle || ctaLinks.length || videoSrc) {
    textFrag.appendChild(document.createComment(' field:text '));
  }
  appendParagraph(document, textFrag, eyebrow);
  if (title) appendHeading(document, textFrag, titleEl, title, titleEl ? titleEl.tagName.toLowerCase() : 'h1');
  appendParagraph(document, textFrag, subtitle);
  ctaLinks.forEach((link) => {
    const label = normalize(link.textContent);
    if (label) appendLink(document, textFrag, link.getAttribute('href'), label);
  });
  if (videoSrc) {
    const href = absoluteUrl(videoSrc);
    appendLink(document, textFrag, href, href);
  }

  // Block option: photo band without the source scrim layer -> no-scrim.
  const isPhotoBand = !video && !!element.querySelector(':scope > .cmp-container__image');
  const hasScrim = !!element.querySelector(':scope > .bkgGradient');
  const block = WebImporter.Blocks.createBlock(document, {
    name: isPhotoBand && !hasScrim ? 'hero-showcase (no-scrim)' : 'hero-showcase',
    cells: buildCells(imageFrag, textFrag),
  });
  rewriteLinks(block);
  element.replaceWith(block);
}

/** home: photo hero (.heroShowcase) with the nested featured news carousel. */
function parsePhotoHero(element, document) {
  const img = element.querySelector(':scope > .primary .image img, :scope > .primary img');
  const content = element.querySelector(':scope > .content');
  const titleEl = content
    ? content.querySelector('.heroText .heroTitle, .heroTitle')
    : null;
  const seoTitle = content ? content.querySelector('h1.seoTitle') : null;
  const descEl = content ? content.querySelector('.heroText .heroDescription, .heroDescription') : null;
  const ctaLinks = content ? Array.from(content.querySelectorAll('.heroButtons a[href]')) : [];

  // Keep the nested featured cards carousel (raw or already parsed) out of the hero block.
  // It sits inside .content; keep only outermost matches so nothing is selected twice.
  const trailing = Array.from(element.querySelectorAll('.carousel.glide, table'))
    .filter((node) => !node.parentElement.closest('.carousel.glide, table'));
  trailing.forEach((node) => node.remove());

  // Row 1: background image
  const imageFrag = document.createDocumentFragment();
  if (img) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
  }

  // Row 2: text (heading, subheading, CTA)
  const textFrag = document.createDocumentFragment();
  const titleText = normalize(titleEl ? titleEl.textContent : '') || normalize(seoTitle ? seoTitle.textContent : '');
  const descText = normalize(descEl ? descEl.textContent : '');
  const hasText = titleText || descText || ctaLinks.length;
  if (hasText) textFrag.appendChild(document.createComment(' field:text '));
  if (titleText) appendHeading(document, textFrag, normalize(titleEl ? titleEl.textContent : '') ? titleEl : seoTitle, titleText, 'h1');
  appendParagraph(document, textFrag, descText);
  ctaLinks.forEach((link) => {
    const label = normalize(link.textContent);
    if (label) appendLink(document, textFrag, link.getAttribute('href'), label);
  });

  const block = WebImporter.Blocks.createBlock(document, {
    name: 'hero-showcase',
    cells: buildCells(imageFrag, textFrag),
  });
  rewriteLinks(block);
  element.replaceWith(block);
  let anchor = block;
  trailing.forEach((node) => {
    anchor.after(node);
    anchor = node;
  });
}

export default function parse(element, { document }) {
  const isVideoHero = !!element.querySelector(':scope > .cmp-container__video')
    || (!element.classList.contains('heroShowcase') && !!element.querySelector('.heroExpressive'));
  if (isVideoHero) {
    parseVideoHero(element, document);
  } else {
    parsePhotoHero(element, document);
  }
}
