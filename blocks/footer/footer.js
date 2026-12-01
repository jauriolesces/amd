/*
 * Footer block.
 * All copy, links and images come from the footer fragment (content/footer.plain.html):
 *   section 1 = call-to-action paragraph + social list (a <li> with a nested <ul> is a dropdown)
 *   section 2 = link columns (<h3> heading + <ul> of links)
 *   section 3 = legal links list + copyright paragraph
 * footer.js only adds layout wrappers, toggle buttons and behavior around that content.
 */

const DESKTOP = window.matchMedia('(width >= 900px)');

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

async function fetchFooter() {
  // metadata-independent dual fetch: /content (local preview) first, then site root (DA/EDS)
  let base = '/content/footer.plain.html';
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) {
    base = '/footer.plain.html';
    resp = await fetch('/footer.plain.html');
  }
  if (!resp.ok) return null;
  const html = await resp.text();
  const holder = document.createElement('div');
  holder.innerHTML = html;
  // image paths in the fragment are relative to the fragment, not to the current page
  const baseUrl = new URL(base, window.location.href);
  holder.querySelectorAll('img[src]').forEach((img) => {
    img.src = new URL(img.getAttribute('src'), baseUrl).href;
  });
  return holder;
}

function closeDropdowns(root, except) {
  root.querySelectorAll('.footer-social-toggle[aria-expanded="true"]').forEach((btn) => {
    if (btn === except) return;
    btn.setAttribute('aria-expanded', 'false');
    btn.nextElementSibling.hidden = true;
  });
}

function buildTop(section, root) {
  const top = el('div', { class: 'footer-top' });
  const cta = section.querySelector(':scope > p a');
  if (cta) {
    cta.classList.add('footer-cta');
    top.append(el('div', { class: 'footer-cta-wrap' }, cta));
  }
  const list = section.querySelector(':scope > ul');
  if (list) {
    list.classList.add('footer-social');
    [...list.children].forEach((li) => {
      li.classList.add('footer-social-item');
      const sub = li.querySelector(':scope > ul');
      if (!sub) {
        const a = li.querySelector(':scope > a');
        const img = a && a.querySelector('img');
        if (a && img) a.setAttribute('aria-label', img.getAttribute('alt'));
        return;
      }
      // icon with a list of accounts: toggle button + dropdown
      const img = li.querySelector(':scope > img');
      const id = nextId('footer-social-menu');
      const btn = el('button', {
        type: 'button', class: 'footer-social-toggle', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': img ? img.getAttribute('alt') : '',
      });
      if (img) btn.append(img);
      sub.id = id;
      sub.classList.add('footer-social-menu');
      sub.hidden = true;
      li.prepend(btn);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !sub.hidden;
        closeDropdowns(root, btn);
        sub.hidden = open;
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      });
    });
    top.append(list);
  }
  return top;
}

function buildColumns(section) {
  const grid = el('div', { class: 'footer-columns' });
  section.querySelectorAll(':scope > h3').forEach((h3) => {
    const list = h3.nextElementSibling && h3.nextElementSibling.tagName === 'UL' ? h3.nextElementSibling : el('ul');
    const id = nextId('footer-col');
    list.id = id;
    list.classList.add('footer-col-links');
    // the heading is plain text on desktop and an accordion toggle on mobile
    const toggle = el('button', {
      type: 'button', class: 'footer-col-title', 'aria-expanded': 'false', 'aria-controls': id,
    }, h3.textContent.trim());
    toggle.addEventListener('click', () => {
      if (DESKTOP.matches) return;
      // mobile accordion: one column open at a time
      const open = toggle.getAttribute('aria-expanded') === 'true';
      grid.querySelectorAll('.footer-col-title').forEach((t) => t.setAttribute('aria-expanded', 'false'));
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
    grid.append(el('div', { class: 'footer-col' }, toggle, list));
  });
  return grid;
}

function buildLegal(section) {
  const legal = el('div', { class: 'footer-legal' });
  const list = section.querySelector(':scope > ul');
  if (list) {
    list.classList.add('footer-legal-links');
    legal.append(list);
  }
  const copy = section.querySelector(':scope > p');
  if (copy) {
    copy.classList.add('footer-copyright');
    legal.append(copy);
  }
  return legal;
}

export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;
  const sections = [...fragment.children].filter((s) => s.tagName === 'DIV');
  const root = el('div', { class: 'footer-inner' });
  if (sections[0]) root.append(buildTop(sections[0], root));
  if (sections[1]) root.append(buildColumns(sections[1]));
  if (sections[2]) root.append(buildLegal(sections[2]));

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.footer-social-item')) closeDropdowns(root);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDropdowns(root);
  });
  // collapse mobile accordions when the layout changes
  DESKTOP.addEventListener('change', () => {
    closeDropdowns(root);
    root.querySelectorAll('.footer-col-title').forEach((t) => t.setAttribute('aria-expanded', 'false'));
  });

  block.append(root);
}
