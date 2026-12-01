/* eslint-disable */
/* global WebImporter */

import heroShowcaseParser from './parsers/hero-showcase.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsHighlightsParser from './parsers/cards-highlights.js';
import carouselCardsParser from './parsers/carousel-cards.js';
import cardsFeaturedParser from './parsers/cards-featured.js';
import heroCenteredParser from './parsers/hero-centered.js';
import cardsNewsSliderParser from './parsers/cards-news-slider.js';
import embedVideoModalParser from './parsers/embed-video-modal.js';
import accordionFootnotesParser from './parsers/accordion-footnotes.js';
import amdCleanupTransformer from './transformers/amd-cleanup.js';
import amdSectionsTransformer from './transformers/amd-sections.js';
import amdPageCorrectionsTransformer from './transformers/amd-page-corrections.js';

const PAGE_TEMPLATE = {
  "name": "solutions",
  "urls": [
    "https://www.amd.com/en/solutions/ai.html",
    "https://www.amd.com/en/solutions/ai/silo-ai.html",
    "https://www.amd.com/en/solutions/ai/advancing-science.html"
  ],
  "representativeUrl": "https://www.amd.com/en/solutions/ai.html",
  "description": "AMD solution landing pages: video hero, in-page anchor bar, challenge text+image columns, highlight/deployment/guide/resource card grids, customer stories carousel",
  "blocks": [
    {
      "name": "hero-showcase",
      "instances": [
        ".cmp-container:has(> .cmp-container__video)"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/silo-ai.html": [
          ".cmp-container:has(> .cmp-container__image):has(.heroExpressive)"
        ],
        "https://www.amd.com/en/solutions/ai/advancing-science.html": [
          ".cmp-container:has(> .cmp-container__image):has(.heroExpressive)"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "#challenge .columns.amd-flex-align-middle"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/silo-ai.html": [
          "#container-431f93a663 .columns.amd-flex-justify-center:has(.col-md-10)",
          "#container-243ce8dfa4",
          "#container-b0aaa23735",
          "#container-7bbb6bd58e .columns.amd-flex-justify-center"
        ]
      }
    },
    {
      "name": "cards-highlights",
      "instances": [
        ".fixed-parallax .columns.amd-flex-align-stretch-bg",
        ".fixed-parallax .columns.amd-flex-align-stretch"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/silo-ai.html": [
          "#container-431f93a663 .columns:has(> .row.row-cols-md-3)"
        ],
        "https://www.amd.com/en/solutions/ai/advancing-science.html": [
          "#container-40f409a497 .columns:has(> .row.row-cols-md-3)",
          "#container-cf75aeb659 .row.row-cols-xl-3"
        ]
      }
    },
    {
      "name": "carousel-cards",
      "instances": [
        ".fixed-parallax .carousel.carousel-btn-outside"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/advancing-science.html": [
          "#container-c34f39f4b8 .carousel.panelcontainer",
          "#container-6795579f27 .carousel.panelcontainer",
          "#container-3ef183dd31 .carousel.panelcontainer"
        ]
      }
    },
    {
      "name": "cards-featured",
      "instances": [
        "#container-a7367ad98e .columns.amd-flex-justify-center:has(.col-md-10)"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/silo-ai.html": [
          "#container-a7367ad98e .columns.amd-flex-justify-center:has(.col-md-10)"
        ],
        "https://www.amd.com/en/solutions/ai/advancing-science.html": [
          "#container-9ff94c2e4c .row.row-cols-xl-3",
          "#container-2128c7deed .row.row-cols-xl-5"
        ]
      }
    },
    {
      "name": "hero-centered",
      "instances": [
        "#container-b7cca017eb"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/silo-ai.html": [
          "#container-b7cca017eb"
        ]
      }
    },
    {
      "name": "cards-news-slider",
      "instances": [
        "#container-b23435be3b .relatedContent"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/silo-ai.html": [
          "#container-b23435be3b .relatedContent"
        ]
      }
    },
    {
      "name": "embed-video-modal",
      "instances": [
        "#container-40f409a497 .row.row-cols-lg-1"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/advancing-science.html": [
          "#container-40f409a497 .row.row-cols-lg-1"
        ]
      }
    },
    {
      "name": "accordion-footnotes",
      "instances": [
        ".footnotes .footnote-container"
      ],
      "pageInstances": {
        "https://www.amd.com/en/solutions/ai/advancing-science.html": [
          ".footnotes .footnote-container"
        ]
      }
    }
  ],
  "urlPattern": "/en/solutions/*",
  "sections": [
    {
      "id": "rc3",
      "name": "Hero",
      "selector": [
        ".cmp-container:has(> .cmp-container__video)",
        ".cmp-container:has(> .cmp-container__image):has(.heroExpressive)"
      ],
      "style": null,
      "blocks": [
        "hero-showcase"
      ],
      "defaultContent": []
    },
    {
      "id": "rc5",
      "name": "Anchor navigation",
      "selector": [
        ".anchorBar"
      ],
      "style": "dark-grey-gradient",
      "blocks": [],
      "defaultContent": [
        ".anchorBar .anchor-bar-menu ul"
      ]
    },
    {
      "id": "rc6a",
      "name": "The Challenge Ahead",
      "selector": [
        "#challenge"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc6b",
      "name": "Why AMD",
      "selector": [
        "#why-amd"
      ],
      "style": "centered",
      "blocks": [
        "cards-highlights"
      ],
      "defaultContent": [
        "#why-amd .text.text-light",
        "#why-amd .columns.amd-flex-justify-center"
      ]
    },
    {
      "id": "rc6c",
      "name": "Deployment Options",
      "selector": [
        "#development"
      ],
      "style": "centered",
      "blocks": [
        "cards-highlights"
      ],
      "defaultContent": [
        "#development .columns.amd-flex-justify-center"
      ]
    },
    {
      "id": "rc6d",
      "name": "Get Started",
      "selector": [
        ".fixed-parallax > .cmp-container#get-started"
      ],
      "style": "centered",
      "blocks": [
        "cards-highlights"
      ],
      "defaultContent": [
        ".fixed-parallax > .cmp-container#get-started .columns.amd-flex-justify-center"
      ]
    },
    {
      "id": "rc6e",
      "name": "Customer Success Stories",
      "selector": [
        "#container-08d197eeee"
      ],
      "style": "centered",
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": [
        "#container-08d197eeee .text.text-light",
        "#container-08d197eeee .columns.amd-flex-justify-center"
      ]
    },
    {
      "id": "rc7",
      "name": "Resources",
      "selector": [
        "#container-2f5a7b5724",
        ".content-wrapper .fixed-parallax:has(.row-cols-lg-4) > .cmp-container"
      ],
      "style": "centered",
      "blocks": [
        "cards-highlights"
      ],
      "defaultContent": [
        "#container-2f5a7b5724 .columns.amd-flex-justify-center"
      ]
    },
    {
      "id": "silo-rc6",
      "name": "Overview",
      "selector": [
        "#container-431f93a663"
      ],
      "style": "centered",
      "blocks": [
        "cards-highlights",
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "silo-rc7",
      "name": "Products & Services",
      "selector": [
        "#container-a7367ad98e"
      ],
      "style": "centered",
      "blocks": [
        "cards-featured"
      ],
      "defaultContent": []
    },
    {
      "id": "silo-rc8",
      "name": "World-Class AI Lab",
      "selector": [
        "#container-243ce8dfa4"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "silo-rc9",
      "name": "AI Platforms & Solutions",
      "selector": [
        "#container-b0aaa23735"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "silo-rc10",
      "name": "Enterprise AI Reference Stack",
      "selector": [
        "#container-7bbb6bd58e"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "silo-rc11",
      "name": "Get Started",
      "selector": [
        "#container-b7cca017eb"
      ],
      "style": null,
      "blocks": [
        "hero-centered"
      ],
      "defaultContent": []
    },
    {
      "id": "silo-rc12",
      "name": "Latest News",
      "selector": [
        "#container-b23435be3b"
      ],
      "style": "dark-grey",
      "blocks": [
        "cards-news-slider"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc6",
      "name": "Overview",
      "selector": [
        "#container-40f409a497"
      ],
      "style": "centered",
      "blocks": [
        "embed-video-modal",
        "cards-highlights"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc7",
      "name": "Health and Life Sciences",
      "selector": [
        "#container-c34f39f4b8"
      ],
      "style": "centered",
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc8",
      "name": "Earth and Planetary Sciences",
      "selector": [
        "#container-6795579f27"
      ],
      "style": "centered",
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc9",
      "name": "Physical AI and Autonomous Systems",
      "selector": [
        "#container-3ef183dd31"
      ],
      "style": "centered",
      "blocks": [
        "carousel-cards"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc10",
      "name": "Technologies",
      "selector": [
        "#container-9ff94c2e4c"
      ],
      "style": "centered",
      "blocks": [
        "cards-featured"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc11",
      "name": "Product Portfolio",
      "selector": [
        "#container-2128c7deed"
      ],
      "style": "centered",
      "blocks": [
        "cards-featured"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc12",
      "name": "Resources",
      "selector": [
        "#container-cf75aeb659"
      ],
      "style": "centered",
      "blocks": [
        "cards-highlights"
      ],
      "defaultContent": []
    },
    {
      "id": "sci-rc13",
      "name": "Footnotes",
      "selector": [
        ".footnotes"
      ],
      "style": "dark-grey",
      "blocks": [
        "accordion-footnotes"
      ],
      "defaultContent": []
    }
  ]
};

const parsers = {
  'hero-showcase': heroShowcaseParser,
  'columns-media': columnsMediaParser,
  'cards-highlights': cardsHighlightsParser,
  'carousel-cards': carouselCardsParser,
  'cards-featured': cardsFeaturedParser,
  'hero-centered': heroCenteredParser,
  'cards-news-slider': cardsNewsSliderParser,
  'embed-video-modal': embedVideoModalParser,
  'accordion-footnotes': accordionFootnotesParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [amdSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
const correctionTransformers = [amdPageCorrectionsTransformer];
const transformers = [amdCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
