/**
 * Hero Showcase: full-height, left-aligned hero over a background image.
 *
 * Rows (model field order, positional fallback on publish):
 *   0  image (+ imageAlt)  background picture
 *   1  text                richtext: optional eyebrow paragraph, heading, subheading, CTA link
 *   2  ctalabel            optional explicit CTA label
 *   3  ctalink             optional explicit CTA link
 *   4  ctastyle            optional CTA style class
 *
 * A text paragraph that only holds a link to an .mp4/.webm file is turned into a
 * muted, looping background video (poster = the block image) with a pause control.
 * Without a video or a CTA the block gets .hero-showcase-photo (short title banner).
 */
const VIDEO_RE = /\.(mp4|webm)(\?.*)?$/i;

/**
 * @param {Element} block
 * @param {Element} media container the video is appended to
 * @param {string} src video URL
 * @param {HTMLImageElement} [poster]
 */
function buildVideo(block, media, src, poster) {
  const video = document.createElement('video');
  video.className = 'hero-showcase-video';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  if (poster) video.poster = poster.currentSrc || poster.src;
  const source = document.createElement('source');
  source.src = src;
  source.type = src.toLowerCase().includes('.webm') ? 'video/webm' : 'video/mp4';
  video.append(source);
  media.append(video);
  block.classList.add('hero-showcase-has-video');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hero-showcase-video-toggle';
  const setState = (playing) => {
    button.classList.toggle('is-paused', !playing);
    button.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    button.setAttribute('aria-pressed', String(!playing));
  };
  button.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => setState(false));
    else video.pause();
  });
  video.addEventListener('play', () => setState(true));
  video.addEventListener('pause', () => setState(false));
  setState(false);
  block.append(button);

  // Autoplay unless the visitor prefers reduced motion; the poster shows otherwise
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.preload = 'none';
  } else {
    video.autoplay = true;
    video.setAttribute('autoplay', '');
  }
}

/**
 * @param {Element} block
 */
export default function decorate(block) {
  const rows = [...block.querySelectorAll(':scope > div')];
  const mediaRow = rows[0];
  const textRow = rows[1];
  const configRows = rows.slice(2);

  const readProp = (prop, index) => {
    const authored = block.querySelector(`:scope > div [data-aue-prop="${prop}"]`);
    if (authored) return authored.textContent.trim();
    return rows[index]?.textContent.trim() || '';
  };

  const ctaLabel = readProp('ctalabel', 2);
  const ctaStyle = readProp('ctastyle', 4);
  const ctaLinkRow = rows[3];
  const ctaHref = ctaLinkRow?.querySelector('a')?.getAttribute('href')
    || ctaLinkRow?.textContent.trim()
    || '';

  if (mediaRow) {
    mediaRow.className = 'hero-showcase-media';
    const img = mediaRow.querySelector('img');
    if (img) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    } else {
      mediaRow.remove();
    }
  }

  if (textRow) {
    textRow.className = 'hero-showcase-content';

    // A paragraph holding only a video link becomes the background video
    const videoLink = [...textRow.querySelectorAll('p > a[href]')].find((a) => VIDEO_RE.test(a.getAttribute('href'))
      && a.parentElement.textContent.trim() === a.textContent.trim());
    if (videoLink) {
      let media = block.querySelector(':scope > .hero-showcase-media');
      if (!media) {
        media = document.createElement('div');
        media.className = 'hero-showcase-media';
        block.prepend(media);
      }
      buildVideo(block, media, videoLink.href, media.querySelector('img'));
      videoLink.parentElement.remove();
    }

    const heading = textRow.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      heading.classList.add('hero-showcase-title');
      // A paragraph authored above the heading is the eyebrow
      let prev = heading.previousElementSibling;
      while (prev) {
        if (prev.tagName === 'P' && !prev.querySelector('a, picture')) prev.classList.add('hero-showcase-eyebrow');
        prev = prev.previousElementSibling;
      }
      // The first plain paragraph after the heading is the description
      let next = heading.nextElementSibling;
      while (next && !(next.tagName === 'P' && !next.querySelector('a, picture'))) next = next.nextElementSibling;
      next?.classList.add('hero-showcase-description');
    }

    if (ctaLabel && ctaHref) {
      const p = document.createElement('p');
      p.className = 'button-container';
      if (ctaStyle) p.classList.add(ctaStyle);
      const a = document.createElement('a');
      a.className = 'button';
      a.href = ctaHref;
      a.title = ctaLabel;
      a.textContent = ctaLabel;
      p.append(a);
      // Inside the text cell, so the button follows the copy's column
      (textRow.querySelector(':scope > div') || textRow).append(p);
    }
  }

  // Configuration rows are data only
  configRows.forEach((row) => row.remove());

  // A photo-only hero (no video, no CTA) is the short page-title banner
  if (!block.classList.contains('hero-showcase-has-video') && !block.querySelector('a[href]')) {
    block.classList.add('hero-showcase-photo');
  }
}
