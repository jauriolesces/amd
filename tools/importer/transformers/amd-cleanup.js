/* eslint-disable */
/* global WebImporter */

/**
 * AMD cleanup transformer.
 * Selectors derived from migration-work/cleaned.html for:
 *   - home:      https://www.amd.com/en.html
 *   - solutions: https://www.amd.com/en/solutions/ai.html
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Glide.js duplicates slides for infinite looping; drop clones so slides are not duplicated.
    WebImporter.DOMUtils.remove(element, [
      '.glide__slide--clone',
      '.glide-bullets',
      '.glide__arrow',
    ]);

    // Overlays / widgets that can interfere with block matching.
    WebImporter.DOMUtils.remove(element, [
      '#onetrust-consent-sdk',
      '.uw-sl',
      '.uwy',
      '[class^="uw-s10-"]',
      '.uw-s12-tooltip',
      '#youtube-embed-modal',
      '#html5-video-embed-modal',
      '#youtube-modal',
      // Announcement / hello bar and site feedback widget.
      '.helloBar',
      '.feedback',
      // Promotional popup ("AI DevDay World Tour") and the experience fragment that hosts it.
      '.cmp-experiencefragment:has(.customModal)',
      '.customModal',
      // Breadcrumb inside the solutions hero.
      '.breadcrumb',
      'nav.cmp-breadcrumb',
    ]);

    // Anchor bar: keep only the in-page link list; drop the mobile toggle chrome
    // ("ON THIS PAGE" label + chevrons) and the empty JS-driven "More" dropdown.
    element.querySelectorAll('.anchorBar').forEach((bar) => {
      WebImporter.DOMUtils.remove(bar, [
        '.navbar-anchor-bar',
        '.anchor-bar-toggle',
        '.anchor-bar-text',
        '.anchor-bar-more',
      ]);
    });

    // Decorative band backgrounds rendered as a picture directly under the band container:
    //   solutions: .cmp-container > .cmp-container__image.cover > picture
    //   home:      .cmp-container > .cmp-container__image.width > picture (bg-top / bg-bottom bands)
    //   advancing-science overview band: .cmp-container > .cmp-container__image.auto (abstract bg)
    // The home slab-middle hero image uses a plain .cmp-container__image (no cover/width) and is kept.
    // Band pictures that are block content are kept:
    //   - photo hero (hero-showcase): the band that contains .heroExpressive (silo-ai, advancing-science);
    //     its image also makes the rc3 section selector match;
    //   - silo-ai columns-media band photos and the hero-centered "Get Started" photo.
    //
    // Band-level backgrounds are authorable section backgrounds: before the layer is removed from the
    // content flow, its image URL, position and fixed-parallax flag are recorded as data-excat-bg-*
    // attributes on the band (.cmp-container). Only attributes survive the importer's body re-creation
    // between preprocess and transform; amd-sections.js turns them into Section Metadata rows
    // (Image / Bg Position / Bg Fixed). Card-level glows (a band nested inside another band that has
    // its own background layer, e.g. the silo-ai Compute-to-Impact / Enterprise AI cards) are block
    // styling and are just removed.
    const KEEP_BAND_IMAGE = '#container-243ce8dfa4, #container-b0aaa23735, #container-b7cca017eb';
    const BG_LAYER = ':scope > .cmp-container__image';
    const bgLayers = [...element.querySelectorAll([
      '.cmp-container > .cmp-container__image.cover',
      '.cmp-container > .cmp-container__image.width',
      '.cmp-container > .cmp-container__image.auto',
    ].join(', '))].filter((image) => {
      const band = image.parentElement;
      return !(band.matches(KEEP_BAND_IMAGE) || band.querySelector('.heroExpressive'));
    });

    // Position from the layer's object-position (inline style) or AMD's bg-top / bg-bottom band
    // classes, which set object-position 50% 0% / 50% 100% on the layer image.
    const bgPosition = (band, img) => {
      const style = `${img.getAttribute('style') || ''};${(img.closest('.cmp-container__image') || band).getAttribute('style') || ''}`;
      const m = style.match(/object-position\s*:\s*([^;]+)/i);
      if (m) {
        const v = m[1].trim().split(/\s+/);
        const y = (v.length > 1 ? v[1] : v[0]).toLowerCase();
        if (y === '0%' || y === 'top' || y === '0') return 'top';
        if (y === '100%' || y === 'bottom') return 'bottom';
        return 'center';
      }
      const parsys = band.closest('.container-parsys');
      if (band.matches('.bg-top') || (parsys && parsys.matches('.bg-top'))) return 'top';
      if (band.matches('.bg-bottom') || (parsys && parsys.matches('.bg-bottom'))) return 'bottom';
      return 'center';
    };
    const bgFixed = (band, img) => {
      const parsys = band.closest('.container-parsys');
      if (band.matches('.fixed-parallax') || (parsys && parsys.matches('.fixed-parallax'))) return true;
      const style = `${img.getAttribute('style') || ''};${(img.closest('.cmp-container__image') || band).getAttribute('style') || ''}`;
      return /position\s*:\s*fixed|background-attachment\s*:\s*fixed/i.test(style);
    };

    bgLayers.forEach((image) => {
      const band = image.parentElement;
      const outer = band.parentElement && band.parentElement.closest('.cmp-container');
      if (outer && outer.querySelector(BG_LAYER)) return; // card-level glow inside a band
      const img = image.querySelector('img');
      if (!img) return;
      let src = img.getAttribute('src') || '';
      if (!src) {
        const source = image.querySelector('source[srcset]');
        src = source ? source.getAttribute('srcset').split(/\s+/)[0] : '';
      }
      if (!src) return;
      band.setAttribute('data-excat-bg-src', src);
      band.setAttribute('data-excat-bg-alt', img.getAttribute('alt') || '');
      const position = bgPosition(band, img);
      if (position !== 'center') band.setAttribute('data-excat-bg-position', position);
      if (bgFixed(band, img)) band.setAttribute('data-excat-bg-fixed', 'true');
    });
    bgLayers.forEach((image) => image.remove());

    // Decorative curved "fade divider" images between bands (silo-ai news band, advancing-science
    // carousel bands): an .image component whose picture comes from /backgrounds/dividers/.
    // The alt-text match covers snapshots whose image URLs were rewritten to local files.
    // The divider edge (top / bottom) is recorded on the enclosing band as data-excat-divider so
    // amd-sections.js can emit a Section Metadata "Divider" row; CSS draws the divider itself.
    element.querySelectorAll('.image').forEach((image) => {
      const img = image.querySelector('img');
      if (!img) return;
      const src = img.getAttribute('src') || '';
      const alt = (img.getAttribute('alt') || '').toLowerCase();
      if (!(src.includes('/backgrounds/dividers/') || alt.includes('fade divider'))) return;
      const file = src.split('/').pop().toLowerCase();
      let edge = null;
      if (/-top[-.]/.test(file) || /\btop\b/.test(alt)) edge = 'top';
      else if (/-bottom[-.]/.test(file) || /\bbottom\b/.test(alt)) edge = 'bottom';
      const band = image.closest('.cmp-container');
      if (edge && band) {
        const edges = new Set((band.getAttribute('data-excat-divider') || '').split(' ').filter(Boolean));
        edges.add(edge);
        band.setAttribute('data-excat-divider', [...edges].join(' '));
      }
      image.remove();
    });

    // Teal heading highlights: the teal part of a heading is a span (solutions: span.text-teal,
    // home hero: span.hero-emphasis--teal). It becomes <em>, which the site CSS renders teal and
    // non-italic (h1 em, h2 em, h3 em). Leading / trailing spaces move outside the <em> so the
    // emphasis stays valid markdown (e.g. "Build AI That Performs at Scale<span> – Without ...</span>").
    // Parsers that rebuild headings from text either keep the <em> (hero-showcase) or flatten it.
    element.querySelectorAll([
      'h1 .text-teal', 'h2 .text-teal', 'h3 .text-teal', 'h4 .text-teal', 'h5 .text-teal', 'h6 .text-teal',
      '.hero-emphasis--teal',
    ].join(', ')).forEach((span) => {
      if (!span.textContent.trim()) return;
      const doc = span.ownerDocument;
      const em = doc.createElement('em');
      em.append(...span.childNodes);
      const lead = em.textContent.match(/^\s*/)[0];
      const trail = em.textContent.match(/\s*$/)[0];
      const first = em.firstChild;
      const last = em.lastChild;
      if (lead && first && first.nodeType === 3) first.textContent = first.textContent.replace(/^\s+/, '');
      if (trail && last && last.nodeType === 3) last.textContent = last.textContent.replace(/\s+$/, '');
      span.replaceWith(...[lead ? doc.createTextNode(' ') : null, em, trail ? doc.createTextNode(' ') : null]
        .filter(Boolean));
    });

    // The featured news carousel (cards-featured) is nested inside the hero (hero-showcase).
    // Move it right after the hero so both are found as separate, non-overlapping blocks;
    // it stays inside the outer .heroShowcase column, so its selector and section still match.
    element.querySelectorAll('.aem-GridColumn > .heroShowcase').forEach((hero) => {
      const featured = hero.querySelector('.carousel.glide');
      if (featured) hero.after(featured);
    });
  }

  if (hookName === 'afterTransform') {
    // Global header and footer experience fragments, plus remaining non-authorable chrome.
    // header/nav/footer removal is scoped to the global fragments so in-content navs
    // (e.g. the anchor bar's nav.navbar) survive.
    WebImporter.DOMUtils.remove(element, [
      '.cmp-experiencefragment--header',
      '.cmp-experiencefragment--footer',
      'header.common-header',
      'footer.common-footer',
      '#footer-8f9eca7dc1',
      '#skipToMain',
      '.helloBar',
      '.feedback',
      '.chatbot',
      '.chatbot-container',
      'iframe',
      'template',
      'link',
      'script',
      'style',
      'noscript',
      'input',
    ]);

    // Strip tracking / runtime attributes.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name;
        if (n === 'onclick' || n.startsWith('data-cmp-') || n.startsWith('data-glide') || n.startsWith('data-analytics') || n === 'data-and-label') {
          el.removeAttribute(n);
        }
      });
    });
  }
}
