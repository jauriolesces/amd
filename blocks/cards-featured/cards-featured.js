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
 * Below 1200px the source shows the cards in a swipeable slider with pill
 * indicators. The list scrolls horizontally (CSS scroll-snap); this adds the
 * indicators, one per scroll position, and keeps the active one in sync.
 * When everything fits (desktop row) there is a single position and the
 * indicators are hidden.
 * @param {Element} block
 * @param {HTMLUListElement} ul
 */
function decorateSlider(block, ul) {
  const nav = document.createElement('div');
  nav.className = 'cards-featured-dots';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Slides');
  block.append(nav);

  const cards = [...ul.children];
  let positions = [];

  const setActive = (index) => {
    [...nav.children].forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle('active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
  };

  const update = () => {
    const max = ul.scrollWidth - ul.clientWidth;
    const base = cards[0]?.offsetLeft || 0;
    positions = cards
      .map((card) => Math.min(card.offsetLeft - base, max))
      .filter((pos, i, all) => i === 0 || pos > all[i - 1] + 1);
    nav.hidden = positions.length < 2;
    if (nav.children.length !== positions.length) {
      nav.replaceChildren(...positions.map((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        return dot;
      }));
    }
    const { scrollLeft } = ul;
    let current = 0;
    positions.forEach((pos, i) => {
      if (Math.abs(pos - scrollLeft) < Math.abs(positions[current] - scrollLeft)) current = i;
    });
    setActive(current);
  };

  nav.addEventListener('click', (e) => {
    const dot = e.target.closest('button');
    if (!dot) return;
    const index = [...nav.children].indexOf(dot);
    ul.scrollTo({ left: positions[index], behavior: 'smooth' });
  });

  let frame;
  ul.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });
  new ResizeObserver(update).observe(ul);
}

const TITLE_LINK = ':is(h2, h3, h4, h5, h6) a[href]';

/**
 * The block renders three source looks, told apart by the authored content:
 * - linked: titles are links (teaser cards with a filled surface; the whole
 *   card links to the title's target)
 * - plain: no links at all (image-top text columns, no card surface)
 * - news: links but plain titles (homepage news cards, slider below 1200px)
 * @param {Element} block
 * @returns {'linked'|'plain'|'news'}
 */
function getLook(block) {
  if (block.querySelector(TITLE_LINK)) return 'linked';
  if (!block.querySelector('a[href]')) return 'plain';
  return 'news';
}

/**
 * Lets the image open the title link too, like the source teaser cards.
 * The clone is hidden from assistive tech and the tab order: the title
 * link already carries the name and focus.
 * @param {HTMLLIElement} li
 */
function linkImage(li) {
  const titleLink = li.querySelector(`.cards-featured-card-body ${TITLE_LINK}`);
  const picture = li.querySelector('.cards-featured-card-image picture');
  if (!titleLink || !picture) return;
  const a = document.createElement('a');
  a.href = titleLink.getAttribute('href');
  if (titleLink.target) a.target = titleLink.target;
  a.className = 'cards-featured-card-image-link';
  a.setAttribute('aria-hidden', 'true');
  a.tabIndex = -1;
  picture.replaceWith(a);
  a.append(picture);
}

/**
 * Cards Featured: row of image-top cards
 * (image, heading, description, optional links).
 * Item cells: 0 image, 1 text, 2 ctastyle (optional).
 * @param {Element} block
 */
export default function decorate(block) {
  const look = getLook(block);
  block.dataset.look = look;
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-featured-card';
    moveInstrumentation(row, li);

    const [imageCell, bodyCell, styleCell] = [...row.children];
    const ctaStyle = styleCell?.textContent.trim();

    if (imageCell) {
      imageCell.className = 'cards-featured-card-image';
      if (imageCell.querySelector('picture, img')) li.append(imageCell);
    }
    if (bodyCell) {
      bodyCell.className = 'cards-featured-card-body';
      li.append(bodyCell);
    }

    if (ctaStyle && CTA_STYLES.includes(ctaStyle)) {
      li.querySelectorAll('p.button-container').forEach((p) => p.classList.add(ctaStyle));
    }

    ul.append(li);
  });

  optimizeImages(ul);
  if (look === 'linked') [...ul.children].forEach(linkImage);
  block.replaceChildren(ul);
  if (look === 'news') decorateSlider(block, ul);
}
