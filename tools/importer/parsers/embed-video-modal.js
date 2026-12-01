/* eslint-disable */
/* global WebImporter */

/**
 * Parser for embed-video-modal variant. Base: embed.
 * Source: https://www.amd.com/en/solutions/ai/advancing-science.html
 * Selector: #container-40f409a497 .row.row-cols-lg-1
 * Model (xwalk, blocks/embed-video-modal/_embed-video-modal.json): simple block, one row, one cell
 *   holding the "embed" field group: embed_placeholder (poster image, + embed_placeholderAlt
 *   collapsed) above embed_uri (video URL).
 * Source: a YouTube poster image inside a.cmp-image__link (live page: a[data-modal-type=youtube]
 *   with data-bs-yt-video-id) and a decorative .yt-play-button SVG overlay (not migrated).
 * Output: poster <img> + https://www.youtube.com/watch?v=<id> link, as embed-video-modal.js expects
 *   (it reads the first picture and the first a[href] in the block).
 */
const normalize = (text) => (text || '').replace(/\s+/g, ' ').trim();

/** YouTube video id from data-bs-yt-video-id or an embed / watch / youtu.be / shorts URL. */
function youtubeId(link) {
  if (!link) return '';
  const dataId = normalize(link.getAttribute('data-bs-yt-video-id') || link.getAttribute('data-video-id'));
  if (dataId) return dataId;
  const href = link.getAttribute('href') || '';
  try {
    const url = new URL(href, 'https://www.amd.com/');
    if (!/(^|\.)youtube(-nocookie)?\.com$|^youtu\.be$/i.test(url.hostname)) return '';
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    if (/^youtu\.be$/i.test(url.hostname)) return url.pathname.split('/').filter(Boolean)[0] || '';
    const match = url.pathname.match(/\/(?:embed|shorts|live|v)\/([^/?#]+)/);
    return match ? match[1] : '';
  } catch (e) {
    return '';
  }
}

export default function parse(element, { document }) {
  const link = element.querySelector('a[data-modal-type="youtube"]')
    || element.querySelector('a[data-bs-yt-video-id]')
    || Array.from(element.querySelectorAll('a[href]')).find((a) => youtubeId(a))
    || null;
  const id = youtubeId(link);
  const videoUrl = id ? `https://www.youtube.com/watch?v=${id}` : (link ? link.getAttribute('href') : '');

  // Poster: the real image, not the play-button overlay (inline SVG data URI).
  const poster = Array.from(element.querySelectorAll('img'))
    .find((img) => !img.closest('.yt-play-button') && !/^data:/i.test(img.getAttribute('src') || ''));

  const cell = document.createDocumentFragment();
  if (poster) {
    cell.appendChild(document.createComment(' field:embed_placeholder '));
    const img = document.createElement('img');
    img.setAttribute('src', poster.getAttribute('src'));
    img.setAttribute('alt', poster.getAttribute('alt') || '');
    const p = document.createElement('p');
    p.appendChild(img);
    cell.appendChild(p);
  }
  if (videoUrl) {
    cell.appendChild(document.createComment(' field:embed_uri '));
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', videoUrl);
    a.textContent = videoUrl;
    p.appendChild(a);
    cell.appendChild(p);
  }

  const cells = [[cell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'embed-video-modal', cells });
  element.replaceWith(block);
}
