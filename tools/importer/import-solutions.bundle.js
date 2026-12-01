/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-solutions.js
  var import_solutions_exports = {};
  __export(import_solutions_exports, {
    default: () => import_solutions_default
  });

  // tools/importer/parsers/hero-showcase.js
  var SOURCE_ORIGIN = "https://www.amd.com";
  var MIGRATED_PATHS = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  function rewriteLinks(root) {
    root.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref(a.getAttribute("href"))));
  }
  var normalize = (text) => (text || "").replace(/\s+/g, " ").trim();
  function absoluteUrl(src) {
    try {
      return new URL(src, SOURCE_ORIGIN).href;
    } catch (e) {
      return src;
    }
  }
  function appendParagraph(document2, frag, text, tag = "p") {
    if (!text) return;
    const el = document2.createElement(tag);
    el.textContent = text;
    frag.appendChild(el);
  }
  var TEAL = "em, .hero-emphasis--teal, .text-teal";
  function appendHeading(document2, frag, source, fallbackText, tag) {
    if (!source || !source.querySelector(TEAL)) {
      appendParagraph(document2, frag, fallbackText, tag);
      return;
    }
    const h = document2.createElement(tag);
    const walk = (node) => {
      node.childNodes.forEach((child) => {
        if (child.nodeType === 3) h.append(document2.createTextNode(child.textContent.replace(/\s+/g, " ")));
        else if (child.nodeType !== 1 || child.matches(".data-uw-rm-autofix-hide, .sr-only")) return;
        else if (child.matches(TEAL)) {
          const em = document2.createElement("em");
          em.textContent = normalize(child.textContent);
          if (!em.textContent) return;
          if (/^\s/.test(child.textContent)) h.append(document2.createTextNode(" "));
          h.append(em);
          if (/\s$/.test(child.textContent)) h.append(document2.createTextNode(" "));
        } else walk(child);
      });
    };
    walk(source);
    while (h.firstChild && h.firstChild.nodeType === 3 && !h.firstChild.textContent.trim()) h.firstChild.remove();
    while (h.lastChild && h.lastChild.nodeType === 3 && !h.lastChild.textContent.trim()) h.lastChild.remove();
    if (h.firstChild && h.firstChild.nodeType === 3) h.firstChild.textContent = h.firstChild.textContent.replace(/^\s+/, "");
    if (h.lastChild && h.lastChild.nodeType === 3) h.lastChild.textContent = h.lastChild.textContent.replace(/\s+$/, "");
    frag.appendChild(h);
  }
  function appendLink(document2, frag, href, label) {
    const p = document2.createElement("p");
    const a = document2.createElement("a");
    a.setAttribute("href", href);
    a.textContent = label;
    p.appendChild(a);
    frag.appendChild(p);
  }
  function buildCells(imageFrag, textFrag) {
    return [
      [imageFrag],
      [textFrag],
      [""],
      // ctalabel
      [""],
      // ctalink
      [""]
      // ctastyle
    ];
  }
  function parseVideoHero(element, document2) {
    const video = element.querySelector(":scope > .cmp-container__video video");
    const sourceEl = video ? video.querySelector("source[src]") : null;
    const videoSrc = sourceEl && sourceEl.getAttribute("src") || video && video.getAttribute("src") || "";
    const poster = video ? video.getAttribute("poster") : "";
    const content = element.querySelector(".heroExpressive .hero-content") || element.querySelector(".hero-content") || element;
    const isRealImg2 = (el) => el && !/^data:/i.test(el.getAttribute("src") || "");
    const img = [content.querySelector("img"), element.querySelector(":scope > .cmp-container__image img")].find(isRealImg2);
    const eyebrow = normalize((content.querySelector(".pre-title") || {}).textContent);
    const titleEl = content.querySelector("h1, h2");
    const title = normalize(titleEl ? titleEl.textContent : "");
    const subtitle = normalize((content.querySelector(".sub-title") || {}).textContent);
    const ctaLinks = Array.from(content.querySelectorAll(".heroButtons a[href], .button a[href]"));
    const imageFrag = document2.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(img);
    } else if (poster) {
      const posterImg = document2.createElement("img");
      posterImg.setAttribute("src", absoluteUrl(poster));
      posterImg.setAttribute("alt", "");
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(posterImg);
    }
    const textFrag = document2.createDocumentFragment();
    if (eyebrow || title || subtitle || ctaLinks.length || videoSrc) {
      textFrag.appendChild(document2.createComment(" field:text "));
    }
    appendParagraph(document2, textFrag, eyebrow);
    if (title) appendHeading(document2, textFrag, titleEl, title, titleEl ? titleEl.tagName.toLowerCase() : "h1");
    appendParagraph(document2, textFrag, subtitle);
    ctaLinks.forEach((link) => {
      const label = normalize(link.textContent);
      if (label) appendLink(document2, textFrag, link.getAttribute("href"), label);
    });
    if (videoSrc) {
      const href = absoluteUrl(videoSrc);
      appendLink(document2, textFrag, href, href);
    }
    const isPhotoBand = !video && !!element.querySelector(":scope > .cmp-container__image");
    const hasScrim = !!element.querySelector(":scope > .bkgGradient");
    const block = WebImporter.Blocks.createBlock(document2, {
      name: isPhotoBand && !hasScrim ? "hero-showcase (no-scrim)" : "hero-showcase",
      cells: buildCells(imageFrag, textFrag)
    });
    rewriteLinks(block);
    element.replaceWith(block);
  }
  function parsePhotoHero(element, document2) {
    const img = element.querySelector(":scope > .primary .image img, :scope > .primary img");
    const content = element.querySelector(":scope > .content");
    const titleEl = content ? content.querySelector(".heroText .heroTitle, .heroTitle") : null;
    const seoTitle = content ? content.querySelector("h1.seoTitle") : null;
    const descEl = content ? content.querySelector(".heroText .heroDescription, .heroDescription") : null;
    const ctaLinks = content ? Array.from(content.querySelectorAll(".heroButtons a[href]")) : [];
    const trailing = Array.from(element.querySelectorAll(".carousel.glide, table")).filter((node) => !node.parentElement.closest(".carousel.glide, table"));
    trailing.forEach((node) => node.remove());
    const imageFrag = document2.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(img);
    }
    const textFrag = document2.createDocumentFragment();
    const titleText = normalize(titleEl ? titleEl.textContent : "") || normalize(seoTitle ? seoTitle.textContent : "");
    const descText = normalize(descEl ? descEl.textContent : "");
    const hasText = titleText || descText || ctaLinks.length;
    if (hasText) textFrag.appendChild(document2.createComment(" field:text "));
    if (titleText) appendHeading(document2, textFrag, normalize(titleEl ? titleEl.textContent : "") ? titleEl : seoTitle, titleText, "h1");
    appendParagraph(document2, textFrag, descText);
    ctaLinks.forEach((link) => {
      const label = normalize(link.textContent);
      if (label) appendLink(document2, textFrag, link.getAttribute("href"), label);
    });
    const block = WebImporter.Blocks.createBlock(document2, {
      name: "hero-showcase",
      cells: buildCells(imageFrag, textFrag)
    });
    rewriteLinks(block);
    element.replaceWith(block);
    let anchor = block;
    trailing.forEach((node) => {
      anchor.after(node);
      anchor = node;
    });
  }
  function parse(element, { document: document2 }) {
    const isVideoHero = !!element.querySelector(":scope > .cmp-container__video") || !element.classList.contains("heroShowcase") && !!element.querySelector(".heroExpressive");
    if (isVideoHero) {
      parseVideoHero(element, document2);
    } else {
      parsePhotoHero(element, document2);
    }
  }

  // tools/importer/parsers/columns-media.js
  var normalize2 = (text) => (text || "").replace(/\s+/g, " ").trim();
  var SOURCE_ORIGIN2 = "https://www.amd.com";
  var MIGRATED_PATHS2 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref2(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN2}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS2.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  function collectColumnContent(column, document2) {
    const content = [];
    const components = Array.from(column.querySelectorAll(".aem-Grid > .aem-GridColumn")).filter((comp) => !comp.parentElement.closest(".aem-GridColumn"));
    components.forEach((comp) => {
      if (comp.classList.contains("image")) {
        const img = comp.querySelector("img");
        if (img) content.push(img);
        return;
      }
      if (comp.classList.contains("button")) {
        const link = comp.querySelector("a[href]");
        const label = normalize2(link ? link.textContent : "");
        if (link && label) {
          const p = document2.createElement("p");
          const a = document2.createElement("a");
          a.setAttribute("href", link.getAttribute("href"));
          a.textContent = label;
          p.appendChild(a);
          content.push(p);
        }
        return;
      }
      const eyebrow = comp.querySelector(":scope > .text-eyebrow");
      if (eyebrow && normalize2(eyebrow.textContent)) {
        const p = document2.createElement("p");
        p.textContent = normalize2(eyebrow.textContent);
        content.push(p);
      }
      const textRoot = comp.querySelector(".cmp-text, .cmp-title") || comp;
      Array.from(textRoot.children).forEach((child) => {
        if (child.classList.contains("text-eyebrow")) return;
        if (!normalize2(child.textContent) && !child.querySelector("img")) return;
        if (/^H[1-6]$/.test(child.tagName)) {
          const h = document2.createElement(child.tagName.toLowerCase());
          h.textContent = normalize2(child.textContent);
          content.push(h);
        } else {
          content.push(child);
        }
      });
    });
    if (!components.length) {
      column.querySelectorAll("img, h1, h2, h3, h4, h5, h6, p, ul, ol, .button a[href]").forEach((el) => {
        if (el.parentElement.closest("p, ul, ol, h1, h2, h3, h4, h5, h6")) return;
        if (el.tagName === "A") {
          const label = normalize2(el.textContent);
          if (!label) return;
          const p = document2.createElement("p");
          const a = document2.createElement("a");
          a.setAttribute("href", el.getAttribute("href"));
          a.textContent = label;
          p.appendChild(a);
          content.push(p);
          return;
        }
        content.push(el);
      });
    }
    return content;
  }
  function findColumns(element) {
    const row = element.querySelector(":scope > .row") || element.querySelector(".columns > .row");
    let columns = row ? Array.from(row.querySelectorAll(":scope > div")) : [];
    while (columns.length === 1) {
      const nested = columns[0].querySelector(".columns > .row");
      if (!nested) break;
      columns = Array.from(nested.querySelectorAll(":scope > div"));
    }
    return columns;
  }
  function parse2(element, { document: document2 }) {
    const columns = findColumns(element);
    const bandImg = element.classList.contains("cmp-container") ? element.querySelector(":scope > .cmp-container__image img") : null;
    const contents = columns.map((column) => collectColumnContent(column, document2));
    if (bandImg) {
      const empty = contents.findIndex((content) => !content.length);
      if (empty >= 0) contents[empty] = [bandImg];
      else contents.unshift([bandImg]);
    }
    const row = contents.map((content) => content.length ? content : "");
    const cells = [row];
    const name = bandImg ? "columns-media (band)" : "columns-media";
    const block = WebImporter.Blocks.createBlock(document2, { name, cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref2(a.getAttribute("href"))));
    block.querySelectorAll("h1 em, h2 em, h3 em, h4 em, h5 em, h6 em").forEach((em) => em.replaceWith(...em.childNodes));
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-highlights.js
  var normalize3 = (text) => (text || "").replace(/\s+/g, " ").trim();
  var SOURCE_ORIGIN3 = "https://www.amd.com";
  var MIGRATED_PATHS3 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref3(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN3}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS3.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  var NOISE_SELECTOR = ".data-uw-rm-autofix-hide, .sr-only";
  function cleanText(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll(NOISE_SELECTOR).forEach((n) => n.remove());
    return normalize3(clone.textContent);
  }
  function makeEl(document2, tag, text) {
    const el = document2.createElement(tag);
    el.textContent = text;
    return el;
  }
  function makeLinkParagraph(document2, href, label) {
    const p = document2.createElement("p");
    const a = document2.createElement("a");
    a.setAttribute("href", href);
    a.textContent = label;
    p.appendChild(a);
    return p;
  }
  function trimParagraph(p) {
    p.querySelectorAll(NOISE_SELECTOR).forEach((n) => n.remove());
    p.querySelectorAll('a [class*="fa-"]').forEach((n) => n.remove());
    p.querySelectorAll("a u").forEach((u) => u.replaceWith(...u.childNodes));
    p.querySelectorAll("a").forEach((a) => {
      if (!a.children.length) a.textContent = normalize3(a.textContent);
    });
    let last = p.lastChild;
    while (last && (last.nodeType === 3 && !normalize3(last.textContent) || last.nodeType === 1 && (last.tagName === "BR" || !normalize3(last.textContent) && !last.querySelector("img")))) {
      last.remove();
      last = p.lastChild;
    }
    return p;
  }
  function teaserText(card, document2) {
    const nodes = [];
    const title = card.querySelector(".card-title");
    const titleText = cleanText(title);
    if (titleText) {
      const cardLink = card.querySelector(".card-title a[href], a.card-heading-link[href], a.card-image-link[href]");
      const heading = document2.createElement(title.tagName.toLowerCase());
      if (cardLink) {
        heading.appendChild(makeEl(document2, "a", titleText));
        heading.firstChild.setAttribute("href", cardLink.getAttribute("href"));
      } else {
        heading.textContent = titleText;
      }
      nodes.push(heading);
    }
    const textEl = card.querySelector(".card-text");
    if (textEl) {
      const paras = Array.from(textEl.querySelectorAll(":scope > p")).filter((p) => normalize3(p.textContent));
      if (paras.length) paras.forEach((p) => nodes.push(trimParagraph(p)));
      else if (cleanText(textEl)) nodes.push(makeEl(document2, "p", cleanText(textEl)));
    }
    const links = Array.from(card.querySelectorAll(".card-links a[href]")).map((a) => ({ href: a.getAttribute("href"), label: cleanText(a) })).filter((l) => l.label);
    if (links.length) {
      const ul = document2.createElement("ul");
      links.forEach(({ href, label }) => {
        const li = document2.createElement("li");
        const a = document2.createElement("a");
        a.setAttribute("href", href);
        a.textContent = label;
        li.appendChild(a);
        ul.appendChild(li);
      });
      nodes.push(ul);
    }
    return nodes;
  }
  function boxText(item, document2) {
    const nodes = [];
    const eyebrow = item.querySelector(".text-eyebrow");
    const eyebrowText = cleanText(eyebrow);
    if (eyebrowText) nodes.push(makeEl(document2, "p", eyebrowText));
    const textRoot = item.querySelector(".cmp-text") || item;
    const heading = textRoot.querySelector("h1, h2, h3, h4, h5, h6");
    const headingText = cleanText(heading);
    if (headingText) nodes.push(makeEl(document2, heading.tagName.toLowerCase(), headingText));
    Array.from(textRoot.querySelectorAll(":scope > p, :scope > ul, :scope > ol")).filter((el) => el !== eyebrow && normalize3(el.textContent)).forEach((el) => nodes.push(el.tagName === "P" ? trimParagraph(el) : el));
    item.querySelectorAll(".button a[href], a.btn[href]").forEach((a) => {
      const label = cleanText(a);
      if (label) nodes.push(makeLinkParagraph(document2, a.getAttribute("href"), label));
    });
    return nodes;
  }
  function parse3(element, { document: document2 }) {
    const items = element.classList.contains("row") ? Array.from(element.querySelectorAll(":scope > div")) : Array.from(element.querySelectorAll(":scope > .row > div"));
    const cells = [];
    items.forEach((item) => {
      const card = item.querySelector("article.card, .cmp-teaser");
      const img = item.querySelector(".cmp-image img, .card-img-top img, img");
      const textNodes = card ? teaserText(card, document2) : boxText(item, document2);
      if (!textNodes.length && !img) return;
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      if (textNodes.length) {
        textFrag.appendChild(document2.createComment(" field:text "));
        textNodes.forEach((n) => textFrag.appendChild(n));
      }
      cells.push([imageFrag, textFrag, ""]);
    });
    const flush = items.length > 0 && items.every((item) => !item.querySelector("article.card, .cmp-teaser") && !!item.querySelector(".cmp-container__content") && !item.querySelector(".container-fluid"));
    const block = WebImporter.Blocks.createBlock(document2, { name: flush ? "cards-highlights (flush)" : "cards-highlights", cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref3(a.getAttribute("href"))));
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-cards.js
  var SOURCE_ORIGIN4 = "https://www.amd.com";
  var MIGRATED_PATHS4 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref4(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN4}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS4.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  function parse4(element, { document: document2 }) {
    const slides = Array.from(element.querySelectorAll(".glide__slide:not(.glide__slide--clone)"));
    const normalize7 = (text) => (text || "").replace(/\s+/g, " ").trim();
    element.querySelectorAll(".data-uw-rm-autofix-hide").forEach((n) => n.remove());
    const cells = [];
    const autoplayFrag = document2.createDocumentFragment();
    autoplayFrag.appendChild(document2.createComment(" field:autoplay "));
    autoplayFrag.appendChild(document2.createTextNode("false"));
    cells.push([autoplayFrag]);
    cells.push([""]);
    slides.forEach((slide) => {
      const img = Array.from(slide.querySelectorAll(".card-img-top img, .horzimage img")).find((i) => !i.closest(".yt-play-button") && !/^data:/i.test(i.getAttribute("src") || ""));
      const body = slide.querySelector(".card-body") || slide;
      const title = body.querySelector(".card-title");
      const descParas = Array.from(body.querySelectorAll(".card-text p"));
      const descFallback = descParas.length ? null : body.querySelector(".card-text");
      const links = Array.from(body.querySelectorAll(".card-links a[href]"));
      const cardLink = slide.querySelector(".card-title a[href], a.card-heading-link[href], a.card-image-link[href]");
      const cardHref = cardLink ? cardLink.getAttribute("href") : null;
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      const titleText = normalize7(title ? title.textContent : "");
      const descTexts = (descParas.length ? descParas : [descFallback].filter(Boolean)).map((p) => normalize7(p.textContent)).filter(Boolean);
      const linkItems = links.map((a) => ({ href: a.getAttribute("href"), label: normalize7(a.textContent) })).filter((l) => l.label);
      if (titleText || descTexts.length || linkItems.length) {
        textFrag.appendChild(document2.createComment(" field:text "));
      }
      if (titleText) {
        const h3 = document2.createElement("h3");
        if (cardHref) {
          const a = document2.createElement("a");
          a.setAttribute("href", cardHref);
          a.textContent = titleText;
          h3.appendChild(a);
        } else {
          h3.textContent = titleText;
        }
        textFrag.appendChild(h3);
      }
      descTexts.forEach((t) => {
        const p = document2.createElement("p");
        p.textContent = t;
        textFrag.appendChild(p);
      });
      if (linkItems.length) {
        const ul = document2.createElement("ul");
        linkItems.forEach(({ href, label }) => {
          const li = document2.createElement("li");
          const a = document2.createElement("a");
          a.setAttribute("href", href);
          a.textContent = label;
          li.appendChild(a);
          ul.appendChild(li);
        });
        textFrag.appendChild(ul);
      }
      cells.push([imageFrag, textFrag]);
    });
    const loops = !!element.querySelector('[data-cmp-type="carousel"]');
    const block = WebImporter.Blocks.createBlock(document2, { name: loops ? "carousel-cards (loop)" : "carousel-cards", cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref4(a.getAttribute("href"))));
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-featured.js
  var normalize4 = (text) => (text || "").replace(/\s+/g, " ").trim();
  var NOISE_SELECTOR2 = ".data-uw-rm-autofix-hide, .sr-only, .visually-hidden";
  function cleanText2(el) {
    if (!el) return "";
    const clone = el.cloneNode(true);
    clone.querySelectorAll(NOISE_SELECTOR2).forEach((n) => n.remove());
    return normalize4(clone.textContent);
  }
  var isRealImg = (img) => img && !img.closest(".yt-play-button") && !/^data:/i.test(img.getAttribute("src") || "");
  function linkParagraph(document2, href, label) {
    const p = document2.createElement("p");
    const a = document2.createElement("a");
    a.setAttribute("href", href);
    a.textContent = label;
    p.appendChild(a);
    return p;
  }
  function cardRow(document2, img, heading, paragraphs, links) {
    const imageFrag = document2.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(img);
    }
    const textFrag = document2.createDocumentFragment();
    if (heading || paragraphs.length || links.length) textFrag.appendChild(document2.createComment(" field:text "));
    if (heading) {
      const h = document2.createElement(heading.tag);
      if (heading.href) {
        const a = document2.createElement("a");
        a.setAttribute("href", heading.href);
        a.textContent = heading.text;
        h.appendChild(a);
      } else {
        h.textContent = heading.text;
      }
      textFrag.appendChild(h);
    }
    paragraphs.forEach((t) => {
      const p = document2.createElement("p");
      p.textContent = t;
      textFrag.appendChild(p);
    });
    links.forEach(({ href, label }) => textFrag.appendChild(linkParagraph(document2, href, label)));
    return [imageFrag, textFrag, ""];
  }
  function gridCardRow(document2, item) {
    const teaser = item.querySelector("article.card");
    const img = Array.from(item.querySelectorAll(teaser ? ".card-img-top img, .horzimage img" : ".image img, img")).find(isRealImg);
    let heading = null;
    let paragraphs = [];
    let links = [];
    if (teaser) {
      const title = teaser.querySelector(".card-title");
      const titleText = cleanText2(title);
      if (titleText) heading = { tag: title.tagName.toLowerCase(), text: titleText };
      const textEl = teaser.querySelector(".card-text");
      const paras = textEl ? Array.from(textEl.querySelectorAll("p")) : [];
      paragraphs = (paras.length ? paras : [textEl].filter(Boolean)).map(cleanText2).filter(Boolean);
      links = Array.from(teaser.querySelectorAll(".card-links a[href]")).map((a) => ({ href: a.getAttribute("href"), label: cleanText2(a) })).filter((l) => l.label);
      const cardLink = teaser.querySelector(".card-title a[href], a.card-heading-link[href], a.card-image-link[href]");
      const cardHref = cardLink ? cardLink.getAttribute("href") : links[0] && links[0].href;
      if (heading && cardHref) heading.href = cardHref;
    } else {
      const headingEl = item.querySelector(".cmp-text h1, .cmp-text h2, .cmp-text h3, .cmp-text h4, .cmp-text h5, .cmp-text h6");
      const headingText = cleanText2(headingEl);
      if (headingText) heading = { tag: headingEl.tagName.toLowerCase(), text: headingText };
      paragraphs = Array.from(item.querySelectorAll(".cmp-text p")).map(cleanText2).filter(Boolean);
      links = Array.from(item.querySelectorAll(".button a[href]")).map((a) => ({ href: a.getAttribute("href"), label: cleanText2(a) })).filter((l) => l.label);
    }
    if (!img && !heading && !paragraphs.length && !links.length) return null;
    return cardRow(document2, img, heading, paragraphs, links);
  }
  function gridItems(element) {
    if (element.classList.contains("row")) return Array.from(element.querySelectorAll(":scope > div"));
    const row = element.querySelector('.row[class*="row-cols"]') || element.querySelector(".row");
    return row ? Array.from(row.querySelectorAll(":scope > div")) : [];
  }
  var SOURCE_ORIGIN5 = "https://www.amd.com";
  var MIGRATED_PATHS5 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref5(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN5}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS5.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  function parse5(element, { document: document2 }) {
    const slides = Array.from(element.querySelectorAll(".glide__slide:not(.glide__slide--clone)"));
    const cells = [];
    if (!slides.length) {
      gridItems(element).forEach((item) => {
        const row = gridCardRow(document2, item);
        if (row) cells.push(row);
      });
    }
    slides.forEach((slide) => {
      const card = slide.querySelector(".card") || slide;
      const img = card.querySelector(".cardMedia img");
      const title = card.querySelector(".cardContent .cardTitle");
      const desc = card.querySelector(".cardContent .cardDescription");
      const ctas = Array.from(card.querySelectorAll(".cardButtons a[href]"));
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      const titleText = normalize4(title ? title.textContent : "");
      const descText = normalize4(desc ? desc.textContent : "");
      if (titleText || descText || ctas.length) {
        textFrag.appendChild(document2.createComment(" field:text "));
      }
      if (titleText) {
        const h3 = document2.createElement("h3");
        h3.textContent = titleText;
        textFrag.appendChild(h3);
      }
      if (descText) {
        const p = document2.createElement("p");
        p.textContent = descText;
        textFrag.appendChild(p);
      }
      ctas.forEach((link) => {
        const label = normalize4(link.textContent);
        if (!label) return;
        const p = document2.createElement("p");
        const a = document2.createElement("a");
        a.setAttribute("href", link.getAttribute("href"));
        a.textContent = label;
        p.appendChild(a);
        textFrag.appendChild(p);
      });
      cells.push([imageFrag, textFrag, ""]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-featured", cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref5(a.getAttribute("href"))));
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-centered.js
  var SOURCE_ORIGIN6 = "https://www.amd.com";
  var MIGRATED_PATHS6 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref6(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN6}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS6.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  function parse6(element, { document: document2 }) {
    const normalize7 = (text) => (text || "").replace(/\s+/g, " ").trim();
    const isBand = element.classList.contains("cmp-container");
    const img = isBand ? element.querySelector(":scope > .cmp-container__image img") : element.querySelector(":scope > .cmp-container > .cmp-container__image img") || element.querySelector(".cmp-container__image img");
    const content = (isBand ? element.querySelector(":scope > .cmp-container__content") : element.querySelector(":scope > .cmp-container > .cmp-container__content")) || element;
    const textCol = isBand ? content : content.querySelector(".text") || content;
    const eyebrow = textCol.querySelector(".text-eyebrow");
    const heading = textCol.querySelector(".cmp-text h1, .cmp-text h2, .cmp-text h3") || textCol.querySelector("h1, h2, h3");
    const paragraphs = Array.from(textCol.querySelectorAll(".cmp-text p"));
    const ctas = Array.from(content.querySelectorAll(".button a[href]"));
    const imageFrag = document2.createDocumentFragment();
    if (img) {
      imageFrag.appendChild(document2.createComment(" field:image "));
      imageFrag.appendChild(img);
    }
    const textFrag = document2.createDocumentFragment();
    const eyebrowText = normalize7(eyebrow ? eyebrow.textContent : "");
    const headingText = normalize7(heading ? heading.textContent : "");
    const paraTexts = paragraphs.map((p) => normalize7(p.textContent)).filter(Boolean);
    const ctaItems = ctas.map((a) => ({ href: a.getAttribute("href"), label: normalize7(a.textContent) })).filter((c) => c.label);
    if (eyebrowText || headingText || paraTexts.length || ctaItems.length) {
      textFrag.appendChild(document2.createComment(" field:text "));
    }
    if (eyebrowText) {
      const p = document2.createElement("p");
      p.textContent = eyebrowText;
      textFrag.appendChild(p);
    }
    if (headingText) {
      const h2 = document2.createElement(heading.tagName.toLowerCase());
      h2.textContent = headingText;
      textFrag.appendChild(h2);
    }
    paraTexts.forEach((t) => {
      const p = document2.createElement("p");
      p.textContent = t;
      textFrag.appendChild(p);
    });
    ctaItems.forEach(({ href, label }) => {
      const p = document2.createElement("p");
      const a = document2.createElement("a");
      a.setAttribute("href", href);
      a.textContent = label;
      p.appendChild(a);
      textFrag.appendChild(p);
    });
    const cells = [
      [imageFrag],
      [textFrag],
      [""],
      // ctalabel
      [""],
      // ctalink
      [""]
      // ctastyle
    ];
    const block = WebImporter.Blocks.createBlock(document2, { name: "hero-centered", cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref6(a.getAttribute("href"))));
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-news-slider.js
  var SOURCE_ORIGIN7 = "https://www.amd.com";
  var MIGRATED_PATHS7 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref7(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN7}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS7.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  function parse7(element, { document: document2 }) {
    const slides = Array.from(element.querySelectorAll(".glide__slide:not(.glide__slide--clone)"));
    const normalize7 = (text) => (text || "").replace(/\s+/g, " ").trim();
    const cells = [];
    slides.forEach((slide) => {
      const card = slide.querySelector(".related-content-card, .card") || slide;
      const img = card.querySelector(".card-img-top img, img.related-content-image");
      const body = card.querySelector(".card-body") || card;
      const title = body.querySelector(".card-title");
      const titleLink = title ? title.querySelector("a[href]") : null;
      const anyLink = card.querySelector("a[href]");
      const href = titleLink || anyLink ? (titleLink || anyLink).getAttribute("href") : null;
      const desc = body.querySelector(".card-text");
      const date = body.querySelector(".card-date");
      const imageFrag = document2.createDocumentFragment();
      if (img) {
        imageFrag.appendChild(document2.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document2.createDocumentFragment();
      const titleText = normalize7(title ? title.textContent : "");
      const descText = normalize7(desc ? desc.textContent : "");
      const dateText = normalize7(date ? date.textContent : "");
      if (titleText || descText || dateText) {
        textFrag.appendChild(document2.createComment(" field:text "));
      }
      if (titleText) {
        const h = document2.createElement(title.tagName.toLowerCase());
        if (href) {
          const a = document2.createElement("a");
          a.setAttribute("href", href);
          a.textContent = titleText;
          h.appendChild(a);
        } else {
          h.textContent = titleText;
        }
        textFrag.appendChild(h);
      }
      if (descText) {
        const p = document2.createElement("p");
        p.textContent = descText;
        textFrag.appendChild(p);
      }
      if (dateText) {
        const p = document2.createElement("p");
        p.textContent = dateText;
        textFrag.appendChild(p);
      }
      if (!img && !titleText && !descText) return;
      cells.push([imageFrag, textFrag, ""]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-news-slider", cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref7(a.getAttribute("href"))));
    element.replaceWith(block);
  }

  // tools/importer/parsers/embed-video-modal.js
  var normalize5 = (text) => (text || "").replace(/\s+/g, " ").trim();
  function youtubeId(link) {
    if (!link) return "";
    const dataId = normalize5(link.getAttribute("data-bs-yt-video-id") || link.getAttribute("data-video-id"));
    if (dataId) return dataId;
    const href = link.getAttribute("href") || "";
    try {
      const url = new URL(href, "https://www.amd.com/");
      if (!/(^|\.)youtube(-nocookie)?\.com$|^youtu\.be$/i.test(url.hostname)) return "";
      if (url.searchParams.get("v")) return url.searchParams.get("v");
      if (/^youtu\.be$/i.test(url.hostname)) return url.pathname.split("/").filter(Boolean)[0] || "";
      const match = url.pathname.match(/\/(?:embed|shorts|live|v)\/([^/?#]+)/);
      return match ? match[1] : "";
    } catch (e) {
      return "";
    }
  }
  function parse8(element, { document: document2 }) {
    const link = element.querySelector('a[data-modal-type="youtube"]') || element.querySelector("a[data-bs-yt-video-id]") || Array.from(element.querySelectorAll("a[href]")).find((a) => youtubeId(a)) || null;
    const id = youtubeId(link);
    const videoUrl = id ? `https://www.youtube.com/watch?v=${id}` : link ? link.getAttribute("href") : "";
    const poster = Array.from(element.querySelectorAll("img")).find((img) => !img.closest(".yt-play-button") && !/^data:/i.test(img.getAttribute("src") || ""));
    const cell = document2.createDocumentFragment();
    if (poster) {
      cell.appendChild(document2.createComment(" field:embed_placeholder "));
      const img = document2.createElement("img");
      img.setAttribute("src", poster.getAttribute("src"));
      img.setAttribute("alt", poster.getAttribute("alt") || "");
      const p = document2.createElement("p");
      p.appendChild(img);
      cell.appendChild(p);
    }
    if (videoUrl) {
      cell.appendChild(document2.createComment(" field:embed_uri "));
      const p = document2.createElement("p");
      const a = document2.createElement("a");
      a.setAttribute("href", videoUrl);
      a.textContent = videoUrl;
      p.appendChild(a);
      cell.appendChild(p);
    }
    const cells = [[cell]];
    const block = WebImporter.Blocks.createBlock(document2, { name: "embed-video-modal", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion-footnotes.js
  var SOURCE_ORIGIN8 = "https://www.amd.com";
  var MIGRATED_PATHS8 = ["/en", "/en/solutions/ai", "/en/solutions/ai/silo-ai", "/en/solutions/ai/advancing-science"];
  function rewriteHref8(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return href;
    let url;
    try {
      url = new URL(href, `${SOURCE_ORIGIN8}/`);
    } catch (e) {
      return href;
    }
    if (!/^(www\.)?amd\.com$/i.test(url.hostname)) return href;
    const path = url.pathname.replace(/\.html?$/i, "").replace(/\/$/, "");
    if (MIGRATED_PATHS8.includes(path)) return `${path}${url.search}${url.hash}`;
    return url.href;
  }
  var normalize6 = (text) => (text || "").replace(/\s+/g, " ").trim();
  function parse9(element, { document: document2 }) {
    const items = Array.from(element.querySelectorAll("details")).filter((d) => !d.parentElement.closest("details"));
    const cells = [];
    items.forEach((item) => {
      const summaryEl = item.querySelector(":scope > summary");
      const labelEl = summaryEl ? summaryEl.querySelector(".label") || summaryEl : null;
      const summaryText = normalize6(labelEl ? labelEl.textContent : "") || "Footnotes";
      const summaryFrag = document2.createDocumentFragment();
      summaryFrag.appendChild(document2.createComment(" field:summary "));
      summaryFrag.appendChild(document2.createTextNode(summaryText));
      const body = item.querySelector(":scope > .footnote-details-container") || item;
      const content = Array.from(body.querySelectorAll("ol, ul, p")).filter((el) => !el.parentElement.closest("ol, ul, p, summary")).filter((el) => normalize6(el.textContent));
      content.forEach((el) => el.querySelectorAll('i[class*="fa-"], span[class*="fa-"]').forEach((icon) => icon.remove()));
      const textFrag = document2.createDocumentFragment();
      if (content.length) {
        textFrag.appendChild(document2.createComment(" field:text "));
        content.forEach((el) => textFrag.appendChild(el));
      }
      cells.push([summaryFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "accordion-footnotes", cells });
    block.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", rewriteHref8(a.getAttribute("href"))));
    element.replaceWith(block);
  }

  // tools/importer/transformers/amd-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        ".glide__slide--clone",
        ".glide-bullets",
        ".glide__arrow"
      ]);
      WebImporter.DOMUtils.remove(element, [
        "#onetrust-consent-sdk",
        ".uw-sl",
        ".uwy",
        '[class^="uw-s10-"]',
        ".uw-s12-tooltip",
        "#youtube-embed-modal",
        "#html5-video-embed-modal",
        "#youtube-modal",
        // Announcement / hello bar and site feedback widget.
        ".helloBar",
        ".feedback",
        // Promotional popup ("AI DevDay World Tour") and the experience fragment that hosts it.
        ".cmp-experiencefragment:has(.customModal)",
        ".customModal",
        // Breadcrumb inside the solutions hero.
        ".breadcrumb",
        "nav.cmp-breadcrumb"
      ]);
      element.querySelectorAll(".anchorBar").forEach((bar) => {
        WebImporter.DOMUtils.remove(bar, [
          ".navbar-anchor-bar",
          ".anchor-bar-toggle",
          ".anchor-bar-text",
          ".anchor-bar-more"
        ]);
      });
      const KEEP_BAND_IMAGE = "#container-243ce8dfa4, #container-b0aaa23735, #container-b7cca017eb";
      const BG_LAYER = ":scope > .cmp-container__image";
      const bgLayers = [...element.querySelectorAll([
        ".cmp-container > .cmp-container__image.cover",
        ".cmp-container > .cmp-container__image.width",
        ".cmp-container > .cmp-container__image.auto"
      ].join(", "))].filter((image) => {
        const band = image.parentElement;
        return !(band.matches(KEEP_BAND_IMAGE) || band.querySelector(".heroExpressive"));
      });
      const bgPosition = (band, img) => {
        const style = `${img.getAttribute("style") || ""};${(img.closest(".cmp-container__image") || band).getAttribute("style") || ""}`;
        const m = style.match(/object-position\s*:\s*([^;]+)/i);
        if (m) {
          const v = m[1].trim().split(/\s+/);
          const y = (v.length > 1 ? v[1] : v[0]).toLowerCase();
          if (y === "0%" || y === "top" || y === "0") return "top";
          if (y === "100%" || y === "bottom") return "bottom";
          return "center";
        }
        const parsys = band.closest(".container-parsys");
        if (band.matches(".bg-top") || parsys && parsys.matches(".bg-top")) return "top";
        if (band.matches(".bg-bottom") || parsys && parsys.matches(".bg-bottom")) return "bottom";
        return "center";
      };
      const bgFixed = (band, img) => {
        const parsys = band.closest(".container-parsys");
        if (band.matches(".fixed-parallax") || parsys && parsys.matches(".fixed-parallax")) return true;
        const style = `${img.getAttribute("style") || ""};${(img.closest(".cmp-container__image") || band).getAttribute("style") || ""}`;
        return /position\s*:\s*fixed|background-attachment\s*:\s*fixed/i.test(style);
      };
      bgLayers.forEach((image) => {
        const band = image.parentElement;
        const outer = band.parentElement && band.parentElement.closest(".cmp-container");
        if (outer && outer.querySelector(BG_LAYER)) return;
        const img = image.querySelector("img");
        if (!img) return;
        let src = img.getAttribute("src") || "";
        if (!src) {
          const source = image.querySelector("source[srcset]");
          src = source ? source.getAttribute("srcset").split(/\s+/)[0] : "";
        }
        if (!src) return;
        band.setAttribute("data-excat-bg-src", src);
        band.setAttribute("data-excat-bg-alt", img.getAttribute("alt") || "");
        const position = bgPosition(band, img);
        if (position !== "center") band.setAttribute("data-excat-bg-position", position);
        if (bgFixed(band, img)) band.setAttribute("data-excat-bg-fixed", "true");
      });
      bgLayers.forEach((image) => image.remove());
      element.querySelectorAll(".image").forEach((image) => {
        const img = image.querySelector("img");
        if (!img) return;
        const src = img.getAttribute("src") || "";
        const alt = (img.getAttribute("alt") || "").toLowerCase();
        if (!(src.includes("/backgrounds/dividers/") || alt.includes("fade divider"))) return;
        const file = src.split("/").pop().toLowerCase();
        let edge = null;
        if (/-top[-.]/.test(file) || /\btop\b/.test(alt)) edge = "top";
        else if (/-bottom[-.]/.test(file) || /\bbottom\b/.test(alt)) edge = "bottom";
        const band = image.closest(".cmp-container");
        if (edge && band) {
          const edges = new Set((band.getAttribute("data-excat-divider") || "").split(" ").filter(Boolean));
          edges.add(edge);
          band.setAttribute("data-excat-divider", [...edges].join(" "));
        }
        image.remove();
      });
      element.querySelectorAll([
        "h1 .text-teal",
        "h2 .text-teal",
        "h3 .text-teal",
        "h4 .text-teal",
        "h5 .text-teal",
        "h6 .text-teal",
        ".hero-emphasis--teal"
      ].join(", ")).forEach((span) => {
        if (!span.textContent.trim()) return;
        const doc = span.ownerDocument;
        const em = doc.createElement("em");
        em.append(...span.childNodes);
        const lead = em.textContent.match(/^\s*/)[0];
        const trail = em.textContent.match(/\s*$/)[0];
        const first = em.firstChild;
        const last = em.lastChild;
        if (lead && first && first.nodeType === 3) first.textContent = first.textContent.replace(/^\s+/, "");
        if (trail && last && last.nodeType === 3) last.textContent = last.textContent.replace(/\s+$/, "");
        span.replaceWith(...[lead ? doc.createTextNode(" ") : null, em, trail ? doc.createTextNode(" ") : null].filter(Boolean));
      });
      element.querySelectorAll(".aem-GridColumn > .heroShowcase").forEach((hero) => {
        const featured = hero.querySelector(".carousel.glide");
        if (featured) hero.after(featured);
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        ".cmp-experiencefragment--header",
        ".cmp-experiencefragment--footer",
        "header.common-header",
        "footer.common-footer",
        "#footer-8f9eca7dc1",
        "#skipToMain",
        ".helloBar",
        ".feedback",
        ".chatbot",
        ".chatbot-container",
        "iframe",
        "template",
        "link",
        "script",
        "style",
        "noscript",
        "input"
      ]);
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          const n = attr.name;
          if (n === "onclick" || n.startsWith("data-cmp-") || n.startsWith("data-glide") || n.startsWith("data-analytics") || n === "data-and-label") {
            el.removeAttribute(n);
          }
        });
      });
    }
  }

  // tools/importer/transformers/amd-sections.js
  var MARKER = "data-excat-section-id";
  var FIRST_MARKER = "data-excat-section-first";
  var BG_ATTRS = ["data-excat-bg-src", "data-excat-bg-alt", "data-excat-bg-position", "data-excat-bg-fixed"];
  var DIVIDER_ATTR = "data-excat-divider";
  var ALL_ATTRS = [...BG_ATTRS, DIVIDER_ATTR];
  function readBackground(el) {
    const data = {};
    const bg = el.hasAttribute("data-excat-bg-src") ? el : el.querySelector("[data-excat-bg-src]");
    if (bg) {
      data.src = bg.getAttribute("data-excat-bg-src");
      data.alt = bg.getAttribute("data-excat-bg-alt") || "";
      data.position = bg.getAttribute("data-excat-bg-position") || "";
      data.fixed = bg.getAttribute("data-excat-bg-fixed") === "true";
    }
    const edges = /* @__PURE__ */ new Set();
    [el, ...el.querySelectorAll(`[${DIVIDER_ATTR}]`)].forEach((n) => {
      (n.getAttribute(DIVIDER_ATTR) || "").split(" ").filter(Boolean).forEach((e) => edges.add(e));
    });
    if (edges.has("top") && edges.has("bottom")) data.divider = "both";
    else if (edges.size) data.divider = [...edges][0];
    return data;
  }
  function hasMetadata(section, data) {
    return Boolean(section.style || data.src || data.divider);
  }
  function findSection(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && template.sections;
    if (!sections || sections.length < 2) return;
    const doc = element.ownerDocument || document;
    if (hookName === "beforeTransform") {
      const matched = [];
      sections.forEach((section) => {
        const el = findSection(element, section);
        if (el && el.parentNode && !matched.some((m) => m.el === el)) matched.push({ section, el });
      });
      matched.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1);
      for (let i = matched.length - 1; i >= 0; i -= 1) {
        const { section, el } = matched[i];
        const data = readBackground(el);
        if (i === 0 && !hasMetadata(section, data)) continue;
        const hr = doc.createElement("hr");
        hr.setAttribute(MARKER, section.id);
        if (i === 0) hr.setAttribute(FIRST_MARKER, "");
        if (data.src) {
          hr.setAttribute("data-excat-bg-src", data.src);
          hr.setAttribute("data-excat-bg-alt", data.alt);
          if (data.position) hr.setAttribute("data-excat-bg-position", data.position);
          if (data.fixed) hr.setAttribute("data-excat-bg-fixed", "true");
        }
        if (data.divider) hr.setAttribute(DIVIDER_ATTR, data.divider);
        el.parentNode.insertBefore(hr, el);
      }
      ALL_ATTRS.forEach((attr) => {
        element.querySelectorAll(`[${attr}]:not(hr[${MARKER}])`).forEach((n) => n.removeAttribute(attr));
      });
    }
    if (hookName === "afterTransform") {
      const byId = new Map(sections.map((s) => [s.id, s]));
      const markers = [...element.querySelectorAll(`hr[${MARKER}]`)];
      for (let k = markers.length - 1; k >= 0; k -= 1) {
        const marker = markers[k];
        const section = byId.get(marker.getAttribute(MARKER));
        if (!section) continue;
        const src = marker.getAttribute("data-excat-bg-src");
        const divider = marker.getAttribute(DIVIDER_ATTR);
        if (!section.style && !src && !divider) continue;
        const cells = {};
        if (section.style) cells.style = section.style;
        if (src) {
          const img = doc.createElement("img");
          img.setAttribute("src", src);
          img.setAttribute("alt", marker.getAttribute("data-excat-bg-alt") || "");
          cells.image = img;
          const position = marker.getAttribute("data-excat-bg-position");
          if (position && position !== "center") cells["bg-position"] = position;
          if (marker.getAttribute("data-excat-bg-fixed") === "true") cells["bg-fixed"] = "true";
        }
        if (divider) cells.divider = divider;
        const meta = WebImporter.Blocks.createBlock(doc, { name: "Section Metadata", cells });
        const nextMarker = markers[k + 1];
        const surviving = findSection(element, section);
        if (nextMarker) {
          nextMarker.parentNode.insertBefore(meta, nextMarker);
        } else if (surviving && surviving.parentNode) {
          surviving.parentNode.insertBefore(meta, surviving.nextSibling);
        } else {
          element.appendChild(meta);
        }
      }
      markers.forEach((marker) => {
        if (marker.hasAttribute(FIRST_MARKER)) {
          marker.remove();
          return;
        }
        marker.removeAttribute(MARKER);
        ALL_ATTRS.forEach((attr) => marker.removeAttribute(attr));
      });
    }
  }

  // tools/importer/transformers/amd-page-corrections.js
  var sectionBgLinks = (files) => (main, document2) => {
    main.querySelectorAll("table").forEach((table) => {
      const rows = [...table.rows];
      if (!rows.length || rows[0].textContent.trim().toLowerCase() !== "section metadata") return;
      rows.slice(1).forEach((row) => {
        const [key, value] = row.cells;
        if (!key || !value || key.textContent.trim().toLowerCase() !== "image") return;
        const img = value.querySelector("img");
        if (!img) return;
        let name = "";
        try {
          name = decodeURIComponent(new URL(img.getAttribute("src"), "https://www.amd.com/").pathname.split("/").pop());
        } catch (e) {
          return;
        }
        const dest = files[name];
        if (!dest) return;
        const a = document2.createElement("a");
        a.setAttribute("href", dest);
        a.textContent = dest;
        value.replaceChildren(a);
      });
    });
  };
  var CORRECTIONS = {
    // '<page URL: origin and path, no trailing slash, query or hash>': [(main, document) => { ... }],
    "https://www.amd.com/en.html": [
      sectionBgLinks({
        "4956600-homepage-logo-wall-background-enterprise-amd.jpg": "/media-da/6ac4126c6209304b65d01680ba820d26.png",
        "4956600-homepage-bottom-background-enterprise-amd.jpg": "/media-da/d1067fec07a6ffb75ec3c34e2392304b.png"
      })
    ],
    "https://www.amd.com/en/solutions/ai.html": [
      sectionBgLinks({
        "4997850-aai-fade-background-2026.jpg": "/media-da/60a92df7059b017911a248b54469a48f.png"
      })
    ],
    "https://www.amd.com/en/solutions/ai/advancing-science.html": [
      sectionBgLinks({
        "4001153-ai-science-abstract-bg.jpg": "/media-da/470efc5c22b05aa8f6cae73efa51ccce.png",
        "2667050-transparent-teal-center-glow.png": "/media-da/490c2c20a14cd654d1018d76f0a1696e.png",
        "4001153-space-bg.jpg": "/media-da/c61f564b3e63388a1a81041e7d650f2d.png",
        "short-teal-bottom-glow-background.jpg": "/media-da/037f1e1f3ea49fb12ed926b90b19a320.jpg"
      })
    ],
    "https://www.amd.com/en/solutions/ai/silo-ai.html": [
      sectionBgLinks({
        "2871450-solutions-background.jpg": "/media-da/f9dd1db7d8d06e21af63ddf1530b87e6.png",
        "3104743-silo-ai-background.jpg": "/media-da/0d545bb4003bb0f5ea417067840ef8f3.png"
      })
    ]
  };
  var FRAGMENT_CORRECTIONS = {
    // '<fragment document path, e.g. fragments/authors/jane-doe>': [(fragment, document) => { ... }],
  };
  var pageKey = (u) => {
    try {
      const { origin, pathname } = new URL(u);
      return `${origin}${pathname.replace(/\/$/, "")}`;
    } catch (e) {
      return u;
    }
  };
  var fragmentKey = (p) => String(p).replace(/\\/g, "/").replace(/\.plain\.html$/, "").split("/").reduce((parts, part) => {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
    return parts;
  }, []).join("/");
  function applyCorrections(element, payload, pageCorrections, fragmentCorrections) {
    const { document: document2, params } = payload || {};
    if (!document2 || !params) return;
    if (element === document2.body) {
      if (!params.originalURL) return;
      (pageCorrections[pageKey(params.originalURL)] || []).forEach((fix) => fix(element, document2));
      return;
    }
    const fragment = (params.fragments || []).find((f) => f.element === element);
    if (!fragment || typeof fragment.path !== "string") return;
    (fragmentCorrections[fragmentKey(fragment.path)] || []).forEach((fix) => fix(element, document2));
  }
  function transform3(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    applyCorrections(element, payload, CORRECTIONS, FRAGMENT_CORRECTIONS);
  }

  // tools/importer/import-solutions.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-showcase": parse,
    "columns-media": parse2,
    "cards-highlights": parse3,
    "carousel-cards": parse4,
    "cards-featured": parse5,
    "hero-centered": parse6,
    "cards-news-slider": parse7,
    "embed-video-modal": parse8,
    "accordion-footnotes": parse9
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [transform3];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document2, template, url) {
    const pageBlocks = [];
    const pageKey2 = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey2(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document2.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      matches.forEach((element) => {
        if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
        pageBlocks.push({ name: blockDef.name, selector, element });
      });
    };
    template.blocks.forEach((blockDef) => {
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey2(u) === key);
      (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
    });
    template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
    return pageBlocks;
  }
  function markPageTargets(payload) {
    const { document: document2, params } = payload;
    executeTransformers("beforeTransform", document2.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document2, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document2.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_solutions_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document: document2, url, params } = payload;
      const main = document2.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document2.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document: document2, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document2.createElement("hr"));
      WebImporter.rules.createMetadata(main, document2);
      WebImporter.rules.transformBackgroundImages(main, document2);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document2);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document2.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_solutions_exports);
})();
