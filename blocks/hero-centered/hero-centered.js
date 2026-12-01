/**
 * Hero Centered: shorter banner with centered eyebrow, heading, paragraph and CTA
 * over a background image.
 *
 * Rows (model field order, positional fallback on publish):
 *   0  image (+ imageAlt)  background picture
 *   1  text                richtext: optional eyebrow paragraph, heading, paragraph, CTA link
 *   2  ctalabel            optional explicit CTA label
 *   3  ctalink             optional explicit CTA link
 *   4  ctastyle            optional CTA style class
 *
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
    mediaRow.className = 'hero-centered-media';
    if (!mediaRow.querySelector('img')) mediaRow.remove();
  }

  if (textRow) {
    textRow.className = 'hero-centered-content';
    const heading = textRow.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      heading.classList.add('hero-centered-title');
      let prev = heading.previousElementSibling;
      while (prev) {
        if (prev.tagName === 'P' && !prev.querySelector('a, picture')) prev.classList.add('hero-centered-eyebrow');
        prev = prev.previousElementSibling;
      }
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

  configRows.forEach((row) => row.remove());

  // Heading + paragraph only (no eyebrow, no CTA): tall statement band with
  // centred text over a fixed (parallax) photo
  if (!block.querySelector('.hero-centered-eyebrow, a[href]')) {
    block.classList.add('hero-centered-statement');
  }
}
