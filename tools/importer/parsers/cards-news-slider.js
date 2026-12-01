/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-news-slider variant. Base: cards.
 * Source: https://www.amd.com/en.html
 * Selector: .bg-bottom .relatedContentCoveo
 * Model (xwalk): container of cards-news-slider-item rows; cells: image | text | ctastyle (empty).
 * Also: https://www.amd.com/en/solutions/ai/silo-ai.html  selector: #container-b23435be3b .relatedContent
 *   (8 related-content cards with the same card markup).
 * Each card: image, linked title (H5), description, date. Glide clones are skipped.
 * The source also links the image to the article; that link is not emitted because the image
 * goes to the `image` reference field, which cannot hold a link (md2jcr keeps only the asset).
 * The title link carries the card target.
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
  const slides = Array.from(element.querySelectorAll('.glide__slide:not(.glide__slide--clone)'));
  const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

  const cells = [];
  slides.forEach((slide) => {
    const card = slide.querySelector('.related-content-card, .card') || slide;
    const img = card.querySelector('.card-img-top img, img.related-content-image');
    const body = card.querySelector('.card-body') || card;
    const title = body.querySelector('.card-title');
    const titleLink = title ? title.querySelector('a[href]') : null;
    // Fall back to any card link (image or overlay link) for the title href
    const anyLink = card.querySelector('a[href]');
    const href = (titleLink || anyLink) ? (titleLink || anyLink).getAttribute('href') : null;
    const desc = body.querySelector('.card-text');
    const date = body.querySelector('.card-date');

    // Column 1: image
    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    // Column 2: text (linked title, description, date)
    const textFrag = document.createDocumentFragment();
    const titleText = normalize(title ? title.textContent : '');
    const descText = normalize(desc ? desc.textContent : '');
    const dateText = normalize(date ? date.textContent : '');
    if (titleText || descText || dateText) {
      textFrag.appendChild(document.createComment(' field:text '));
    }
    if (titleText) {
      const h = document.createElement(title.tagName.toLowerCase());
      if (href) {
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = titleText;
        h.appendChild(a);
      } else {
        h.textContent = titleText;
      }
      textFrag.appendChild(h);
    }
    if (descText) {
      const p = document.createElement('p');
      p.textContent = descText;
      textFrag.appendChild(p);
    }
    if (dateText) {
      const p = document.createElement('p');
      p.textContent = dateText;
      textFrag.appendChild(p);
    }

    if (!img && !titleText && !descText) return;

    // Column 3: ctastyle (no source equivalent; left empty)
    cells.push([imageFrag, textFrag, '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-news-slider', cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  element.replaceWith(block);
}
