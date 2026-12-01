import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

function buildMarqueeRow(items, index) {
  const row = document.createElement('div');
  row.className = 'cards-logo-wall-row';
  // Alternate scroll direction per row
  if (index % 2 === 1) row.classList.add('cards-logo-wall-row-reverse');
  // Logo count drives the loop duration so every row scrolls at the same px/s
  row.style.setProperty('--cards-logo-wall-count', items.length);

  const track = document.createElement('div');
  track.className = 'cards-logo-wall-track';

  const list = document.createElement('ul');
  list.className = 'cards-logo-wall-list';
  items.forEach((li) => list.append(li));

  // A visual duplicate makes the loop seamless; hide it from assistive tech
  const clone = list.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('[data-aue-resource], [data-aue-type], [data-aue-prop]').forEach((el) => {
    [...el.attributes].forEach((attr) => {
      if (attr.name.startsWith('data-aue-') || attr.name.startsWith('data-richtext-')) el.removeAttribute(attr.name);
    });
  });
  [...clone.attributes].forEach((attr) => {
    if (attr.name.startsWith('data-aue-')) clone.removeAttribute(attr.name);
  });

  track.append(list, clone);
  row.append(track);
  return row;
}

/**
 * Cards Logo Wall: image-only partner logos in two auto-scrolling marquee rows.
 * Item cells: 0 image (logo), 1 text (optional, unused for display; kept for authoring notes).
 * @param {Element} block
 */
export default function decorate(block) {
  const items = [...block.children].map((row) => {
    const li = document.createElement('li');
    li.className = 'cards-logo-wall-logo';
    moveInstrumentation(row, li);
    const picture = row.querySelector('picture') || row.querySelector('img');
    if (picture) li.append(picture);
    else li.append(...row.childNodes);
    return li;
  }).filter((li) => li.querySelector('picture, img'));

  items.forEach((li) => optimizeImages(li));

  const half = Math.ceil(items.length / 2);
  const groups = items.length > 6 ? [items.slice(0, half), items.slice(half)] : [items];

  block.replaceChildren(...groups.map((group, i) => buildMarqueeRow(group, i)));

  // In the Universal Editor, keep logos static so they can be selected
  if (block.closest('[data-aue-resource]') || document.documentElement.classList.contains('adobe-ue-edit')) {
    block.classList.add('cards-logo-wall-static');
  }
}
