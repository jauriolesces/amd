/*
 * Header block.
 * All copy, links and images come from the nav fragment (content/nav.plain.html):
 *   section 1  = brand (logo link)
 *   sections with an <h2> = one megamenu each
 *     <h3> = sidebar tab, <h4> = column heading (starts a new column),
 *     <h5> = extra heading in the same column, <ul> = the links of the group above it
 *   last section without <h2> = tools list (account, language, search, cart)
 * header.js only builds controls/layout around that content and wires the behavior.
 */

import { fetchSiteFragment } from '../../scripts/scripts.js';

const DESKTOP = window.matchMedia('(width >= 1200px)');

let uid = 0;
const nextId = (prefix) => {
  uid += 1;
  return `${prefix}-${uid}`;
};

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v === false || v === null || v === undefined) return;
    if (k === 'class') node.className = v;
    else node.setAttribute(k, v === true ? '' : v);
  });
  children.flat().forEach((c) => {
    if (c === null || c === undefined) return;
    node.append(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return node;
}

async function fetchNav() {
  const fragment = await fetchSiteFragment('nav');
  if (!fragment) return null;
  const holder = document.createElement('div');
  holder.innerHTML = fragment.html;
  // image paths in the fragment are relative to the fragment, not to the current page
  const baseUrl = fragment.url;
  holder.querySelectorAll('img[src]').forEach((img) => {
    img.src = new URL(img.getAttribute('src'), baseUrl).href;
  });
  // AEM author renders rich text as <li><p>…</p> and images as <picture><img>;
  // flatten both so the fragment has the same shape as on Edge Delivery
  holder.querySelectorAll('picture').forEach((pic) => {
    const img = pic.querySelector('img');
    if (img) pic.replaceWith(img);
  });
  holder.querySelectorAll('li > p').forEach((p) => p.replaceWith(...p.childNodes));
  return holder;
}

/* ---------- open / close state (one open panel at a time) ---------- */

function closeAll(nav, except) {
  nav.querySelectorAll('[aria-expanded="true"][data-toggle]').forEach((btn) => {
    if (btn === except) return;
    btn.setAttribute('aria-expanded', 'false');
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    if (target) target.hidden = true;
  });
}

function bindToggle(nav, btn, target) {
  btn.dataset.toggle = '';
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', target.id);
  target.hidden = true;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    // the panel's real visibility is the source of truth (aria-expanded mirrors it)
    const open = !target.hidden;
    closeAll(nav, btn);
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    target.hidden = open;
    if (!open) {
      const focusable = target.querySelector('input');
      if (focusable) focusable.focus();
    }
  });
}

/* ---------- megamenu ---------- */

function splitList(ul, count) {
  const items = [...ul.children];
  const base = Math.floor(items.length / count);
  const extra = items.length % count;
  const lists = [];
  let idx = 0;
  for (let c = 0; c < count; c += 1) {
    const size = base + (c < extra ? 1 : 0);
    const list = el('ul');
    items.slice(idx, idx + size).forEach((li) => list.append(li));
    idx += size;
    lists.push(list);
  }
  return lists;
}

function buildColumns(nodes) {
  // nodes: elements between one <h3> and the next
  const columns = [];
  let column = null;
  let group = null;
  nodes.forEach((node) => {
    const tag = node.tagName;
    if (tag === 'H4' || (tag === 'H5' && !column)) {
      column = el('div', { class: 'nav-col' });
      columns.push(column);
    }
    if (tag === 'H4' || tag === 'H5') {
      group = el('div', { class: 'nav-group' });
      const heading = el('p', { class: 'nav-group-title' }, node.textContent.trim());
      group.append(heading);
      column.append(group);
    } else if (tag === 'UL') {
      if (!column) {
        column = el('div', { class: 'nav-col' });
        columns.push(column);
      }
      if (!group) {
        group = el('div', { class: 'nav-group' });
        column.append(group);
      }
      node.classList.add('nav-links');
      group.append(node);
    }
  });
  // a tab with a single long group flows its links across several columns
  if (columns.length === 1 && columns[0].querySelectorAll('.nav-group').length === 1) {
    const ul = columns[0].querySelector('ul');
    const count = Math.min(4, Math.ceil(ul.children.length / 3));
    if (count > 1) {
      const lists = splitList(ul, count);
      ul.replaceWith(lists[0]);
      lists[0].classList.add('nav-links');
      lists.slice(1).forEach((list) => {
        list.classList.add('nav-links');
        columns.push(el('div', { class: 'nav-col nav-col-cont' }, el('div', { class: 'nav-group' }, list)));
      });
    }
  }
  return columns;
}

function buildMegamenu(nav, section) {
  const label = section.querySelector('h2').textContent.trim();
  const panelId = nextId('nav-panel');
  const trigger = el('button', { type: 'button', class: 'nav-drop-trigger' }, label);
  const tablist = el('div', { class: 'nav-tabs', role: 'tablist', 'aria-label': label });
  const content = el('div', { class: 'nav-tabcontent' });
  const panel = el('div', { class: 'nav-panel', id: panelId }, tablist, content);

  const h3s = [...section.querySelectorAll(':scope > h3')];
  h3s.forEach((h3, i) => {
    const nodes = [];
    let n = h3.nextElementSibling;
    while (n && n.tagName !== 'H3') {
      nodes.push(n);
      n = n.nextElementSibling;
    }
    const tabId = nextId('nav-tab');
    const tabPanelId = nextId('nav-tabpanel');
    const tab = el('button', {
      type: 'button', class: 'nav-tab', role: 'tab', id: tabId, 'aria-controls': tabPanelId, 'aria-selected': i === 0 ? 'true' : 'false',
    }, h3.textContent.trim());
    const tabTitle = el('p', { class: 'nav-tabpanel-title' }, h3.textContent.trim());
    const tabPanel = el('div', {
      class: 'nav-tabpanel', role: 'tabpanel', id: tabPanelId, 'aria-labelledby': tabId,
    }, tabTitle, el('div', { class: 'nav-cols' }, buildColumns(nodes)));
    tabPanel.hidden = i !== 0;
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      if (DESKTOP.matches) {
        // desktop: sidebar tabs, one panel at a time
        tablist.querySelectorAll('.nav-tab').forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
        content.querySelectorAll('.nav-tabpanel').forEach((p) => { p.hidden = p !== tabPanel; });
      } else {
        // mobile: categories are accordions, several may be open at once
        const open = !tabPanel.hidden;
        tabPanel.hidden = open;
        tab.setAttribute('aria-expanded', open ? 'false' : 'true');
      }
    });
    tablist.append(tab);
    content.append(tabPanel);
  });

  const li = el('li', { class: 'nav-drop' }, trigger, panel);
  bindToggle(nav, trigger, panel);
  return li;
}

/*
 * Desktop shows the categories as a tab sidebar with one panel beside it; mobile shows them as
 * accordion rows with each panel directly under its row. Move the panels and reset state
 * whenever the layout changes.
 */
function layoutMegamenus(nav) {
  const desktop = DESKTOP.matches;
  nav.querySelectorAll('.nav-panel').forEach((panel) => {
    const tablist = panel.querySelector('.nav-tabs');
    const content = panel.querySelector('.nav-tabcontent');
    const tabs = [...tablist.querySelectorAll('.nav-tab')];
    tablist.setAttribute('role', desktop ? 'tablist' : 'list');
    tabs.forEach((tab, i) => {
      // look up inside the panel: this also runs before the header is attached to the page
      const tabPanel = panel.querySelector(`[id="${tab.getAttribute('aria-controls')}"]`);
      if (desktop) {
        tab.setAttribute('role', 'tab');
        tab.removeAttribute('aria-expanded');
        tab.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        tabPanel.setAttribute('role', 'tabpanel');
        content.append(tabPanel);
        tabPanel.hidden = i !== 0;
      } else {
        tab.removeAttribute('role');
        tab.removeAttribute('aria-selected');
        tab.setAttribute('aria-expanded', 'false');
        tabPanel.setAttribute('role', 'region');
        tab.after(tabPanel);
        tabPanel.hidden = true;
      }
    });
  });
}

/* ---------- tools (account, language, search, cart) ---------- */

function toolButton(li, extraClass) {
  const img = li.querySelector(':scope > img, :scope > a > img');
  const label = img ? img.getAttribute('alt') : li.textContent.trim();
  const btn = el('button', { type: 'button', class: `nav-tool-btn ${extraClass}`, 'aria-label': label });
  if (img) btn.append(img);
  // visible badge text that sits next to the icon in the fragment (e.g. language code)
  const badgeText = [...li.childNodes].filter((c) => c.nodeType === Node.TEXT_NODE).map((c) => c.textContent.trim()).join('');
  if (badgeText) btn.append(el('span', { class: 'nav-tool-badge' }, badgeText));
  return btn;
}

function buildTool(nav, li, index, total) {
  const sub = li.querySelector(':scope > ul');
  const link = li.querySelector(':scope > a');
  const item = el('div', { class: 'nav-tool' });

  // search: a link wrapping the icon -> dropdown search form posting to that link
  if (link && link.querySelector('img') && !sub) {
    item.classList.add('nav-tool-search');
    const btn = toolButton(li, 'nav-search-btn');
    const placeholder = btn.getAttribute('aria-label');
    const input = el('input', {
      type: 'search', name: 'q', placeholder, 'aria-label': placeholder, autocomplete: 'off',
    });
    const form = el('form', { class: 'nav-search-form', role: 'search', action: link.href }, el('span', { class: 'nav-search-icon', 'aria-hidden': 'true' }), input);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      window.location.href = q ? `${link.href}#q=${encodeURIComponent(q)}` : link.href;
    });
    const dd = el('div', { class: 'nav-dropdown nav-search-dropdown', id: nextId('nav-dd') }, form);
    item.append(btn, dd);
    bindToggle(nav, btn, dd);
    return item;
  }

  const btn = toolButton(li, '');
  item.append(btn);
  if (!sub) return item;

  const hasLinks = sub.querySelector('a');
  if (hasLinks) {
    // account / language: dropdown list of links
    item.classList.add(index === 0 ? 'nav-tool-account' : 'nav-tool-language');
    sub.classList.add('nav-dropdown-list');
    const dd = el('div', { class: 'nav-dropdown', id: nextId('nav-dd') }, sub);
    item.append(dd);
    bindToggle(nav, btn, dd);
  } else {
    // cart: drawer whose first entry is the title and the rest is the body copy
    item.classList.add('nav-tool-cart');
    const entries = [...sub.children].map((c) => c.textContent.trim());
    const close = el('button', { type: 'button', class: 'nav-drawer-close', 'aria-label': 'Close' });
    const drawer = el(
      'div',
      {
        class: 'nav-drawer', id: nextId('nav-drawer'), role: 'dialog', 'aria-label': entries[0],
      },
      el('div', { class: 'nav-drawer-head' }, el('p', { class: 'nav-drawer-title' }, entries[0]), close),
      el('div', { class: 'nav-drawer-body' }, el('p', { class: 'nav-drawer-heading' }, entries[1] || ''), ...entries.slice(2).map((t) => el('p', {}, t))),
    );
    item.append(drawer);
    bindToggle(nav, btn, drawer);
    close.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.click();
    });
  }
  if (index === total - 1) item.classList.add('nav-tool-last');
  return item;
}

/* ---------- decorate ---------- */

export default async function decorate(block) {
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.children].filter((s) => s.tagName === 'DIV');
  const brandSection = sections[0];
  const menuSections = sections.filter((s) => s.querySelector(':scope > h2'));
  const toolsSection = sections.slice(1).find((s) => !s.querySelector(':scope > h2') && s.querySelector(':scope > ul'));

  const nav = el('nav', { id: 'nav', 'aria-label': 'Main', 'aria-expanded': 'false' });

  // brand
  const brand = el('div', { class: 'nav-brand' });
  const brandLink = brandSection && brandSection.querySelector('a');
  if (brandLink) {
    brandLink.className = 'nav-brand-link';
    // an authored logo link without an image (e.g. a text-only link on AEM author)
    // falls back to the logo shipped with the code
    if (!brandLink.querySelector('img') && !brandLink.textContent.trim()) {
      brandLink.append(el('img', {
        src: `${window.hlx.codeBasePath}/icons/amd-header-logo.svg`, alt: 'AMD Logo', width: 140, height: 33,
      }));
    }
    brand.append(brandLink);
  }

  // hamburger (mobile)
  const hamburger = el(
    'button',
    {
      type: 'button', class: 'nav-hamburger', 'aria-controls': 'nav-menu', 'aria-expanded': 'false', 'aria-label': 'Open navigation',
    },
    el('span', { class: 'nav-hamburger-bar' }),
    el('span', { class: 'nav-hamburger-bar' }),
    el('span', { class: 'nav-hamburger-bar' }),
  );

  // megamenus
  const sectionsList = el('ul', { class: 'nav-sections' });
  menuSections.forEach((s) => sectionsList.append(buildMegamenu(nav, s)));
  const menu = el('div', { class: 'nav-menu', id: 'nav-menu' }, sectionsList);

  // tools
  const tools = el('div', { class: 'nav-tools', role: 'group', 'aria-label': 'Tools' });
  if (toolsSection) {
    const items = [...toolsSection.querySelector(':scope > ul').children];
    items.forEach((li, i) => tools.append(buildTool(nav, li, i, items.length)));
  }

  nav.append(hamburger, brand, menu, tools);
  layoutMegamenus(nav);

  hamburger.addEventListener('click', () => {
    const open = nav.getAttribute('aria-expanded') === 'true';
    closeAll(nav);
    nav.setAttribute('aria-expanded', open ? 'false' : 'true');
    hamburger.setAttribute('aria-expanded', open ? 'false' : 'true');
    hamburger.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    document.body.style.overflowY = !open && !DESKTOP.matches ? 'hidden' : '';
  });

  // close on outside click / Escape
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) || e.target === nav) closeAll(nav);
  });
  nav.addEventListener('click', (e) => {
    const inPanel = e.target.closest('.nav-panel, .nav-dropdown, .nav-drawer');
    const onToggle = e.target.closest('[data-toggle]');
    if (!inPanel && !onToggle) closeAll(nav);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = nav.querySelector('[aria-expanded="true"][data-toggle]');
    closeAll(nav);
    if (open) open.focus();
  });

  // viewport changes: reset every open state so desktop/mobile layouts never mix
  DESKTOP.addEventListener('change', () => {
    closeAll(nav);
    nav.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open navigation');
    document.body.style.overflowY = '';
    layoutMegamenus(nav);
  });

  const wrapper = el('div', { class: 'nav-wrapper' }, nav);
  block.append(wrapper);
}
