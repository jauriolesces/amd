/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-logo-wall variant. Base: cards.
 * Source: https://www.amd.com/en.html
 * Selector: .bg-top .col-xl-12 .container-parsys
 * Model (xwalk): container of cards-logo-wall-item rows; cells: image (+ imageAlt collapsed) | text (empty).
 *
 * The source repeats every logo many times (marquee clones). Logos are
 * de-duplicated by image src, taking originals (non-.cloned items) first in
 * document order so the two marquee rows keep their order.
 */
export default function parse(element, { document }) {
  const originals = Array.from(element.querySelectorAll('.animatedImages-item:not(.cloned) img'));
  const all = Array.from(element.querySelectorAll('.animatedImages-item img'));
  const fallback = all.length ? [] : Array.from(element.querySelectorAll('img'));

  const seen = new Set();
  const logos = [];
  [...originals, ...all, ...fallback].forEach((img) => {
    const src = img.getAttribute('src') || img.src;
    if (!src || seen.has(src)) return;
    seen.add(src);
    logos.push(img);
  });

  const cells = [];
  logos.forEach((img) => {
    const imageFrag = document.createDocumentFragment();
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
    // Column 2: text (logos carry no text; left empty)
    cells.push([imageFrag, '']);
  });

  // The matched container also holds the "See How" CTA below the logos. It is
  // default content, so keep it as a paragraph link after the block.
  const trailingLinks = Array.from(element.querySelectorAll('.button a[href]'))
    .filter((a) => !a.closest('.animatedImages'))
    .map((a) => {
      const label = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!label) return null;
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.setAttribute('href', a.getAttribute('href'));
      link.textContent = label;
      p.appendChild(link);
      return p;
    })
    .filter(Boolean);

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-logo-wall', cells });
  element.replaceWith(block);
  let anchor = block;
  trailingLinks.forEach((p) => {
    anchor.after(p);
    anchor = p;
  });
}
