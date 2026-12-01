import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const CTA_STYLES = ['button', 'button-secondary', 'button-dark'];

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

/**
 * Cards Highlights: text-only feature boxes (heading + paragraph) in a row.
 * Item cells: 0 image (optional, normally empty), 1 text, 2 ctastyle (optional).
 * An authored image is still rendered above the text.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-highlights-card';
    moveInstrumentation(row, li);

    const cells = [...row.children];
    // Single-cell rows carry only the text
    const [imageCell, bodyCell, styleCell] = cells.length === 1 ? [null, cells[0], null] : cells;
    const ctaStyle = styleCell?.textContent.trim();

    if (imageCell?.querySelector('picture, img')) {
      imageCell.className = 'cards-highlights-card-image';
      li.append(imageCell);
    }
    if (bodyCell) {
      bodyCell.className = 'cards-highlights-card-body';
      li.append(bodyCell);
    }

    if (ctaStyle && CTA_STYLES.includes(ctaStyle)) {
      li.querySelectorAll('p.button-container').forEach((p) => p.classList.add(ctaStyle));
    }

    ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);
}
