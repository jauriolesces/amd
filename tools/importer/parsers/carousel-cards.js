/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-cards variant. Base: carousel.
 * Sources:
 *   home:      https://www.amd.com/en.html            selector: .bg-top .carousel.carousel-btn-outside
 *   solutions: https://www.amd.com/en/solutions/ai.html selector: .fixed-parallax .carousel.carousel-btn-outside
 *              (slides are article.glide__slide wrapping teaser cards; description may be bare text)
 *   advancing-science: https://www.amd.com/en/solutions/ai/advancing-science.html
 *              selectors: #container-c34f39f4b8 / #container-6795579f27 / #container-3ef183dd31 .carousel.panelcontainer
 *              (13 / 9 / 5 teaser slides; authored duplicates are kept; YouTube slides carry a
 *              .yt-play-button SVG overlay before the thumbnail, which is not the card image)
 * Model (xwalk, blocks/carousel-cards/_carousel-cards.json):
 *   block rows: autoplay (boolean), autoplayInterval (only used when autoplay is on; left empty)
 *   item rows (carousel-cards-item): image (+ imageAlt collapsed) | text (heading, description, product links)
 * Glide clones (.glide__slide--clone) are skipped so each slide appears once.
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

  // solutions page: titles carry accessibility-widget filler ("Empty heading") that is not content.
  element.querySelectorAll('.data-uw-rm-autofix-hide').forEach((n) => n.remove());

  const cells = [];

  // Block property rows. The source slider does not auto-advance.
  const autoplayFrag = document.createDocumentFragment();
  autoplayFrag.appendChild(document.createComment(' field:autoplay '));
  autoplayFrag.appendChild(document.createTextNode('false'));
  cells.push([autoplayFrag]);
  cells.push(['']); // autoplayInterval

  slides.forEach((slide) => {
    // First real image: skip the YouTube play-button overlay (inline SVG data URI).
    const img = Array.from(slide.querySelectorAll('.card-img-top img, .horzimage img'))
      .find((i) => !i.closest('.yt-play-button') && !/^data:/i.test(i.getAttribute('src') || ''));
    const body = slide.querySelector('.card-body') || slide;
    const title = body.querySelector('.card-title');
    const descParas = Array.from(body.querySelectorAll('.card-text p'));
    const descFallback = descParas.length ? null : body.querySelector('.card-text');
    const links = Array.from(body.querySelectorAll('.card-links a[href]'));
    // Whole-card link: on teaser cards (ai, advancing-science) the image (a.card-image-link) and the
    // title (a.card-heading-link) link to the card's target. Only the title carries it here: the
    // image goes to the `image` reference field, which cannot hold a link (md2jcr drops it).
    // home product cards have no card-level link (several product links), so their title stays plain.
    const cardLink = slide.querySelector('.card-title a[href], a.card-heading-link[href], a.card-image-link[href]');
    const cardHref = cardLink ? cardLink.getAttribute('href') : null;

    // Column 1: image
    const imageFrag = document.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    // Column 2: text
    const textFrag = document.createDocumentFragment();
    const titleText = normalize(title ? title.textContent : '');
    const descTexts = (descParas.length ? descParas : [descFallback].filter(Boolean))
      .map((p) => normalize(p.textContent))
      .filter(Boolean);
    const linkItems = links
      .map((a) => ({ href: a.getAttribute('href'), label: normalize(a.textContent) }))
      .filter((l) => l.label);

    if (titleText || descTexts.length || linkItems.length) {
      textFrag.appendChild(document.createComment(' field:text '));
    }
    if (titleText) {
      const h3 = document.createElement('h3');
      if (cardHref) {
        const a = document.createElement('a');
        a.setAttribute('href', cardHref);
        a.textContent = titleText;
        h3.appendChild(a);
      } else {
        h3.textContent = titleText;
      }
      textFrag.appendChild(h3);
    }
    descTexts.forEach((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      textFrag.appendChild(p);
    });
    if (linkItems.length) {
      // A list keeps the product links as text links (not decorated as buttons)
      const ul = document.createElement('ul');
      linkItems.forEach(({ href, label }) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = label;
        li.appendChild(a);
        ul.appendChild(li);
      });
      textFrag.appendChild(ul);
    }

    cells.push([imageFrag, textFrag]);
  });

  // Block option (model field `classes`): `loop` when the source Glide carousel uses the looping
  // "carousel" type (data-cmp-type="carousel": home portfolio, ai customer stories); the
  // advancing-science panel carousels are data-cmp-type="slider" and keep the default.
  const loops = !!element.querySelector('[data-cmp-type="carousel"]');
  const block = WebImporter.Blocks.createBlock(document, { name: loops ? 'carousel-cards (loop)' : 'carousel-cards', cells });
  block.querySelectorAll('a[href]').forEach((a) => a.setAttribute('href', rewriteHref(a.getAttribute('href'))));
  element.replaceWith(block);
}
