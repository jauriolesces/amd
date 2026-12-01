/*
 * Accordion Footnotes Block
 * A slim full-width disclosure strip ("Footnotes") that expands to a numbered list.
 * Derived from the block-collection Accordion block; every item is collapsed by default.
 */

import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  [...block.children].forEach((row) => {
    const [labelCell, bodyCell] = row.children;
    if (!labelCell) return;

    const summary = document.createElement('summary');
    summary.className = 'accordion-footnotes-item-label';
    const label = document.createElement('span');
    label.className = 'accordion-footnotes-item-title';
    // keep authored text, unwrap a single paragraph so the summary stays inline
    const source = labelCell.children.length === 1 && labelCell.firstElementChild.tagName === 'P'
      ? labelCell.firstElementChild
      : labelCell;
    label.append(...source.childNodes);
    if (!label.textContent.trim()) label.textContent = 'Footnotes';
    moveInstrumentation(source, label);
    summary.append(label);

    const body = bodyCell || document.createElement('div');
    body.className = 'accordion-footnotes-item-body';

    const details = document.createElement('details');
    moveInstrumentation(row, details);
    details.className = 'accordion-footnotes-item';
    details.append(summary, body);
    row.replaceWith(details);
  });
}
