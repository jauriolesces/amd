/**
 * Columns Media: a text column beside a media (image) column.
 * Row cells are authored as [rich text, image] or [image, rich text];
 * the image column is detected by content, not by position.
 *
 * Looks:
 * - default, text first: plain two-column split (e.g. "The Challenge Ahead").
 * - default, image first: a tinted card (image + heading + copy + CTA).
 * - `band` option: full-bleed photo band with the copy beside / under the photo.
 */
export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-media-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    const cells = [...row.children];
    cells.forEach((col, index) => {
      const pic = col.querySelector('picture');
      const textContent = col.textContent.trim();
      if (pic && !textContent) {
        col.classList.add('columns-media-img-col');
        if (index === 0) row.classList.add('columns-media-img-first');
      } else {
        col.classList.add('columns-media-text-col');
      }
    });
  });

  if (!block.classList.contains('band') && firstRow?.classList.contains('columns-media-img-first')) {
    block.classList.add('columns-media-card');
  }
}
