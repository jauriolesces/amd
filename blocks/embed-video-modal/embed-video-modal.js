/*
 * Embed Video Modal Block
 * Poster image with a play button that opens the video (YouTube / Vimeo / generic URL)
 * in an accessible modal dialog. Derived from the block-collection Embed block.
 */

import { createOptimizedPicture } from '../../scripts/aem.js';

const FOCUSABLE = 'button, [href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Build the embeddable player URL for a link.
 * @param {string} href authored video link
 * @returns {{ src: string, provider: string }}
 */
function getEmbedSource(href) {
  const url = new URL(href, window.location.href);
  const host = url.hostname.replace(/^www\./, '');

  if (host === 'youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    let vid = url.searchParams.get('v') || '';
    if (!vid && host === 'youtu.be') [, vid] = url.pathname.split('/');
    if (!vid) {
      const match = url.pathname.match(/\/(?:embed|shorts|live)\/([^/?#]+)/);
      if (match) [, vid] = match;
    }
    if (vid) {
      const id = encodeURIComponent(vid);
      return { src: `https://www.youtube.com/embed/${id}?rel=0&autoplay=1&playsinline=1`, provider: 'youtube' };
    }
  }

  if (host.endsWith('vimeo.com')) {
    const id = url.pathname.split('/').filter(Boolean).pop();
    if (id) return { src: `https://player.vimeo.com/video/${encodeURIComponent(id)}?autoplay=1`, provider: 'vimeo' };
  }

  return { src: url.href, provider: 'default' };
}

function createDialog(label) {
  const dialog = document.createElement('dialog');
  dialog.className = 'embed-video-modal-dialog';
  dialog.setAttribute('aria-label', label);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'embed-video-modal-close';
  close.setAttribute('aria-label', 'Close video');

  const frame = document.createElement('div');
  frame.className = 'embed-video-modal-frame';

  dialog.append(close, frame);
  return { dialog, close, frame };
}

export default function decorate(block) {
  const link = block.querySelector('a[href]');
  const picture = block.querySelector('picture');
  if (!link) return;

  const { href } = link;
  const img = picture?.querySelector('img');
  const title = (img?.alt || link.title || link.textContent || '').trim() || 'Video';
  const { src, provider } = getEmbedSource(href);

  // optimize same-origin, non-SVG poster images only
  if (img) {
    const url = new URL(img.src, window.location.href);
    if (url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
      picture.replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }, { width: '1200' }]));
    }
  }
  const poster = block.querySelector('picture');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'embed-video-modal-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-label', `Play video: ${title}`);
  if (poster) trigger.append(poster);
  const play = document.createElement('span');
  play.className = 'embed-video-modal-play';
  play.setAttribute('aria-hidden', 'true');
  trigger.append(play);

  const { dialog, close, frame } = createDialog(title);

  const closeDialog = () => {
    if (dialog.open) dialog.close();
  };

  const onKeydown = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...dialog.querySelectorAll(FOCUSABLE)];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const openDialog = () => {
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = title;
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media; accelerometer; gyroscope';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
    dialog.showModal();
    document.body.classList.add('embed-video-modal-open');
    close.focus();
  };

  trigger.addEventListener('click', openDialog);
  close.addEventListener('click', closeDialog);
  // click on the backdrop (the dialog element itself, outside the frame) closes
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeDialog();
  });
  dialog.addEventListener('keydown', onKeydown);
  // Escape fires 'cancel' then 'close'; all paths converge on 'close'
  dialog.addEventListener('close', () => {
    frame.replaceChildren();
    document.body.classList.remove('embed-video-modal-open');
    trigger.focus();
  });

  block.replaceChildren(trigger, dialog);
  block.classList.add(`embed-video-modal-${provider}`);
}
