/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-featured variant. Base: cards.
 * Source: https://www.amd.com/en.html
 * Selector: .heroShowcase .carousel.glide
 * Glide clones (.glide__slide--clone) are skipped so each news card appears once.
 * Also (static card grids, no carousel):
 *   silo-ai:           #container-a7367ad98e .columns.amd-flex-justify-center:has(.col-md-10)
 *                      3 component cards (image, H4, paragraph) in a nested .row.row-cols-md-3
 *   advancing-science: #container-9ff94c2e4c .row.row-cols-xl-3  3 teaser cards (image, H3, description, link)
 *                      #container-2128c7deed .row.row-cols-xl-5  5 product teasers (image, H3, 1-2 links)
 * Model (xwalk): container of cards-featured-item rows; cells: image | text | ctastyle (empty).
 */
const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

// Accessibility widget filler text (e.g. "Empty heading") that must not become content.
const NOISE_SELECTOR = '.data-uw-rm-autofix-hide, .sr-only, .visually-hidden';

function cleanText(el) {
  if (!el) return '';
  const clone = el.cloneNode(true);
  clone.querySelectorAll(NOISE_SELECTOR).forEach((n) => n.remove());
  return normalize(clone.textContent);
}

const isRealImg = (img) => img && !img.closest('.yt-play-button') && !/^data:/i.test(img.getAttribute('src') || '');

function linkParagraph(document, href, label) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.textContent = label;
  p.appendChild(a);
  return p;
}

/** One card row from an image and the text parts (heading, paragraphs, links). */
function cardRow(document, img, heading, paragraphs, links) {
  const imageFrag = document.createDocumentFragment();
  if (img) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
  }
  const textFrag = document.createDocumentFragment();
  if (heading || paragraphs.length || links.length) textFrag.appendChild(document.createComment(' field:text '));
  if (heading) {
    const h = document.createElement(heading.tag);
    if (heading.href) {
      const a = document.createElement('a');
      a.setAttribute('href', heading.href);
      a.textContent = heading.text;
      h.appendChild(a);
    } else {
      h.textContent = heading.text;
    }
    textFrag.appendChild(h);
  }
  paragraphs.forEach((t) => {
    const p = document.createElement('p');
    p.textContent = t;
    textFrag.appendChild(p);
  });
  links.forEach(({ href, label }) => textFrag.appendChild(linkParagraph(document, href, label)));
  // Column 3: ctastyle (no source equivalent; left empty)
  return [imageFrag, textFrag, ''];
}

/** Static grid card: AEM teaser (article.card) or image + text components. */
function gridCardRow(document, item) {
  const teaser = item.querySelector('article.card');
  const img = Array.from(item.querySelectorAll(teaser ? '.card-img-top img, .horzimage img' : '.image img, img'))
    .find(isRealImg);
  let heading = null;
  let paragraphs = [];
  let links = [];
  if (teaser) {
    const title = teaser.querySelector('.card-title');
    const titleText = cleanText(title);
    if (titleText) heading = { tag: title.tagName.toLowerCase(), text: titleText };
    const textEl = teaser.querySelector('.card-text');
    const paras = textEl ? Array.from(textEl.querySelectorAll('p')) : [];
    paragraphs = (paras.length ? paras : [textEl].filter(Boolean)).map(cleanText).filter(Boolean);
    links = Array.from(teaser.querySelectorAll('.card-links a[href]'))
      .map((a) => ({ href: a.getAttribute('href'), label: cleanText(a) }))
      .filter((l) => l.label);
    // Whole-card link: technology teasers link image + title (a.card-image-link / a.card-heading-link)
    // to the CTA target; product teasers have no card-level link, so their title takes the first CTA.
    // Only the title carries it: the image goes to the `image` reference field, which cannot hold a
    // link (md2jcr drops it).
    const cardLink = teaser.querySelector('.card-title a[href], a.card-heading-link[href], a.card-image-link[href]');
    const cardHref = cardLink ? cardLink.getAttribute('href') : (links[0] && links[0].href);
    if (heading && cardHref) heading.href = cardHref;
  } else {
    const headingEl = item.querySelector('.cmp-text h1, .cmp-text h2, .cmp-text h3, .cmp-text h4, .cmp-text h5, .cmp-text h6');
    const headingText = cleanText(headingEl);
    if (headingText) heading = { tag: headingEl.tagName.toLowerCase(), text: headingText };
    paragraphs = Array.from(item.querySelectorAll('.cmp-text p')).map(cleanText).filter(Boolean);
    links = Array.from(item.querySelectorAll('.button a[href]'))
      .map((a) => ({ href: a.getAttribute('href'), label: cleanText(a) }))
      .filter((l) => l.label);
  }
  if (!img && !heading && !paragraphs.length && !links.length) return null;
  return cardRow(document, img, heading, paragraphs, links);
}

/** Card items of a static grid: the matched .row itself, or the nested .row[class*=row-cols]. */
function gridItems(element) {
  if (element.classList.contains('row')) return Array.from(element.querySelectorAll(':scope > div'));
  const row = element.querySelector('.row[class*="row-cols"]') || element.querySelector('.row');
  return row ? Array.from(row.querySelectorAll(':scope > div')) : [];
}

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
  const slides = Array.from(element.querySelectorAll('.glide__slide:not(.glide__slide--clone)'));

  const cells = [];
  // Static card grids (silo-ai, advancing-science): no glide slides.
  if (!slides.length) {
    gridItems(element).forEach((item) => {
      const row = gridCardRow(document, item);
      if (row) cells.push(row);
    });
  }
  slides.forEach((slide) => {
    const card = slide.querySelector('.card') || slide;
    const img = card.querySelector('.cardMedia img');
    const title = card.querySelector('.cardContent .cardTitle');
    const desc = card.querySelector('.cardContent .cardDescription');
    const ctas = Array.from(card.querySelectorAll('.cardButtons a[href]'));

    // Column 1: image
    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    // Column 2: text (title, description, CTA)
    const textFrag = document.createDocumentFragment();
    const titleText = normalize(title ? title.textContent : '');
    const descText = normalize(desc ? desc.textContent : '');
    if (titleText || descText || ctas.length) {
      textFrag.appendChild(document.createComment(' field:text '));
    }
    if (titleText) {
      const h3 = document.createElement('h3');
      h3.textContent = titleText;
      textFrag.appendChild(h3);
    }
    if (descText) {
      const p = document.createElement('p');
      p.textContent = descText;
      textFrag.appendChild(p);
    }
    ctas.forEach((link) => {
      const label = normalize(link.textContent);
      if (!label) return;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', link.getAttribute('href'));
      a.textContent = label;
      p.appendChild(a);
      textFrag.appendChild(p);
    });

    // Column 3: ctastyle (no source equivalent; left empty)
    cells.push([imageFrag, textFrag, '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-featured', cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  element.replaceWith(block);
}
