import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const PREFIX = 'carousel-cards';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, pic.querySelector('img'));
    img.closest('picture').replaceWith(pic);
  });
}

// A slide row has an image or at least two cells (image, text)
function isSlideRow(row) {
  return !!row.querySelector('picture, img') || row.children.length >= 2;
}

// Carousel-level config renders as single-cell rows (autoplay, autoplayInterval)
function extractConfig(block) {
  const config = { autoplay: false, interval: 5000 };
  [...block.children].forEach((row) => {
    if (isSlideRow(row)) return;
    const text = row.textContent.trim().toLowerCase();
    if (text === 'true' || text === 'false') {
      config.autoplay = text === 'true';
      row.remove();
    } else if (/^\d+$/.test(text)) {
      const n = parseInt(text, 10);
      if (n > 0) config.interval = n;
      row.remove();
    }
  });
  return config;
}

/**
 * Unwraps the authored image paragraph and, when the card title is a link, wraps the
 * picture in a copy of that link (hidden from assistive tech, like the source card-image-link).
 */
function linkImage(imageCell, titleLink) {
  const media = imageCell.querySelector('picture') || imageCell.querySelector('img');
  const para = media.closest('p');
  if (para && para.parentElement === imageCell) para.replaceWith(media);
  if (!titleLink) return;
  const link = titleLink.cloneNode(false);
  link.removeAttribute('id');
  link.className = `${PREFIX}-slide-image-link`;
  link.setAttribute('aria-hidden', 'true');
  link.tabIndex = -1;
  media.replaceWith(link);
  link.append(media);
}

function createButton(className, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  return button;
}

function initSlider(block, track, { autoplay, interval }) {
  const slides = [...track.children];
  const prev = createButton(`${PREFIX}-prev`, 'Previous slide');
  const next = createButton(`${PREFIX}-next`, 'Next slide');
  const dots = document.createElement('div');
  dots.className = `${PREFIX}-dots`;
  // Source Glide "slider" type: one dot per reachable scroll position (slides - perView + 1).
  // The `loop` variant mirrors the Glide "carousel" type: one dot per slide.
  const loop = block.classList.contains('loop');

  const step = () => (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth);
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const offset = (i) => slides[i].offsetLeft - slides[0].offsetLeft;
  const currentIndex = () => Math.round(track.scrollLeft / (step() || 1));
  // Slide requested via a dot/arrow; past the end of the scroll range it still marks its dot
  let requested = 0;
  const goTo = (i) => {
    const index = Math.max(0, Math.min(i, slides.length - 1));
    requested = index;
    track.scrollTo({ left: offset(index), behavior: 'smooth' });
  };

  const dotButtons = slides.map((_, i) => {
    const dot = createButton(`${PREFIX}-dot`, `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dots.append(dot);
    return dot;
  });

  const update = () => {
    const fits = maxScroll() <= 1;
    block.classList.toggle(`${PREFIX}-static`, fits);
    const atEnd = track.scrollLeft >= maxScroll() - 1;
    const index = currentIndex();
    let active;
    if (loop) {
      // With several cards per view the last slides cannot scroll to the start position:
      // at the end keep the requested dot active
      active = atEnd && requested > index ? requested : index;
    } else {
      const reachable = slides.filter((_, i) => i === 0 || offset(i) <= maxScroll() + 1).length;
      dotButtons.forEach((dot, i) => { dot.hidden = i >= reachable; });
      active = atEnd ? reachable - 1 : Math.min(index, reachable - 1);
    }
    dotButtons.forEach((dot, i) => dot.setAttribute('aria-current', i === active ? 'true' : 'false'));
  };

  // Like the source (Glide "carousel" type) the arrows never disable: they wrap around
  prev.addEventListener('click', () => {
    if (track.scrollLeft <= 1) goTo(slides.length - 1);
    else goTo(currentIndex() - 1);
  });
  next.addEventListener('click', () => {
    if (track.scrollLeft >= maxScroll() - 1) goTo(0);
    else goTo(currentIndex() + 1);
  });
  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);

  const controls = document.createElement('div');
  controls.className = `${PREFIX}-controls`;
  // Source DOM order: bullets, then the (absolutely positioned) arrows
  controls.append(dots, prev, next);
  block.append(controls);
  update();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (autoplay && !reduceMotion && slides.length > 1) {
    let paused = false;
    ['mouseenter', 'focusin'].forEach((e) => block.addEventListener(e, () => { paused = true; }));
    ['mouseleave', 'focusout'].forEach((e) => block.addEventListener(e, () => { paused = false; }));
    setInterval(() => {
      if (paused || block.classList.contains(`${PREFIX}-static`)) return;
      if (track.scrollLeft >= maxScroll() - 1) goTo(0);
      else goTo(currentIndex() + 1);
    }, interval);
  }
}

/**
 * Carousel Cards: multi-slide carousel of image-top cards (image, heading,
 * description, list of product links) with arrows and dot indicators.
 * Slide cells: 0 image, 1 text. A linked title also links the image.
 * Variant `loop`: one dot per slide (source Glide "carousel" type); default is one dot
 * per reachable scroll position (source Glide "slider" type).
 * @param {Element} block
 */
export default function decorate(block) {
  const config = extractConfig(block);

  const track = document.createElement('ul');
  track.className = `${PREFIX}-track`;

  [...block.children].forEach((row) => {
    if (!isSlideRow(row)) return;
    const li = document.createElement('li');
    li.className = `${PREFIX}-slide`;
    moveInstrumentation(row, li);
    const [imageCell, bodyCell, ...rest] = [...row.children];
    const titleLink = bodyCell?.querySelector('h1 a, h2 a, h3 a, h4 a, h5 a, h6 a');
    if (imageCell) {
      imageCell.className = `${PREFIX}-slide-image`;
      if (imageCell.querySelector('picture, img')) {
        linkImage(imageCell, titleLink);
        li.append(imageCell);
      }
    }
    if (bodyCell) {
      bodyCell.className = `${PREFIX}-slide-body`;
      li.append(bodyCell);
    }
    // source: article.card.has-link (accent border on hover)
    if (titleLink) li.classList.add(`${PREFIX}-slide-linked`);
    rest.forEach((cell) => cell.remove());
    track.append(li);
  });

  optimizeImages(track);

  const viewport = document.createElement('div');
  viewport.className = `${PREFIX}-viewport`;
  viewport.append(track);
  block.replaceChildren(viewport);

  initSlider(block, track, config);
}
