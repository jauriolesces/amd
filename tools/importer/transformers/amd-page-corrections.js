/* eslint-disable */
/* global WebImporter */
// Persisted content edits (excat-persist-content-edit). Page corrections run on the page body for
// their URL; fragment corrections run on a fragment the import splits out, whichever page writes it.
// Keep `export default` the only export: the transformer save hook loads this file as a classic script.

// Section Metadata background images as links to their local /media-da copies: the AEM author
// conversion drops a section image written as a picture, but keeps a link. The import only rewrites
// <img> sources to /media-da, so each page maps its backgrounds' source file names to the copies.
const sectionBgLinks = (files) => (main, document) => {
  main.querySelectorAll('table').forEach((table) => {
    const rows = [...table.rows];
    if (!rows.length || rows[0].textContent.trim().toLowerCase() !== 'section metadata') return;
    rows.slice(1).forEach((row) => {
      const [key, value] = row.cells;
      if (!key || !value || key.textContent.trim().toLowerCase() !== 'image') return;
      const img = value.querySelector('img');
      if (!img) return;
      let name = '';
      try {
        name = decodeURIComponent(new URL(img.getAttribute('src'), 'https://www.amd.com/').pathname.split('/').pop());
      } catch (e) {
        return;
      }
      const dest = files[name];
      if (!dest) return;
      const a = document.createElement('a');
      a.setAttribute('href', dest);
      a.textContent = dest;
      value.replaceChildren(a);
    });
  });
};

const CORRECTIONS = {
  // '<page URL: origin and path, no trailing slash, query or hash>': [(main, document) => { ... }],
  'https://www.amd.com/en.html': [
    sectionBgLinks({
      '4956600-homepage-logo-wall-background-enterprise-amd.jpg': '/media-da/6ac4126c6209304b65d01680ba820d26.png',
      '4956600-homepage-bottom-background-enterprise-amd.jpg': '/media-da/d1067fec07a6ffb75ec3c34e2392304b.png',
    }),
  ],
  'https://www.amd.com/en/solutions/ai.html': [
    sectionBgLinks({
      '4997850-aai-fade-background-2026.jpg': '/media-da/60a92df7059b017911a248b54469a48f.png',
    }),
  ],
  'https://www.amd.com/en/solutions/ai/advancing-science.html': [
    sectionBgLinks({
      '4001153-ai-science-abstract-bg.jpg': '/media-da/470efc5c22b05aa8f6cae73efa51ccce.png',
      '2667050-transparent-teal-center-glow.png': '/media-da/490c2c20a14cd654d1018d76f0a1696e.png',
      '4001153-space-bg.jpg': '/media-da/c61f564b3e63388a1a81041e7d650f2d.png',
      'short-teal-bottom-glow-background.jpg': '/media-da/037f1e1f3ea49fb12ed926b90b19a320.jpg',
    }),
  ],
  'https://www.amd.com/en/solutions/ai/silo-ai.html': [
    sectionBgLinks({
      '2871450-solutions-background.jpg': '/media-da/f9dd1db7d8d06e21af63ddf1530b87e6.png',
      '3104743-silo-ai-background.jpg': '/media-da/0d545bb4003bb0f5ea417067840ef8f3.png',
    }),
  ],
};

const FRAGMENT_CORRECTIONS = {
  // '<fragment document path, e.g. fragments/authors/jane-doe>': [(fragment, document) => { ... }],
};

const pageKey = (u) => {
  try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
  catch { return u; }
};

// The fragment's document path as the import saves it: no `.`, empty or trailing segments.
const fragmentKey = (p) => String(p).replace(/\\/g, '/').replace(/\.plain\.html$/, '').split('/')
  .reduce((parts, part) => {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
    return parts;
  }, [])
  .join('/');

function applyCorrections(element, payload, pageCorrections, fragmentCorrections) {
  const { document, params } = payload || {};
  if (!document || !params) return;
  if (element === document.body) {
    if (!params.originalURL) return;
    (pageCorrections[pageKey(params.originalURL)] || []).forEach((fix) => fix(element, document));
    return;
  }
  const fragment = (params.fragments || []).find((f) => f.element === element);
  if (!fragment || typeof fragment.path !== 'string') return;
  (fragmentCorrections[fragmentKey(fragment.path)] || []).forEach((fix) => fix(element, document));
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  applyCorrections(element, payload, CORRECTIONS, FRAGMENT_CORRECTIONS);
}
