# cards-featured

Custom **cards** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

No authored options. The block JS picks one of three looks from the content
and sets `data-look` on the block:

- `linked`: card titles are links. Filled rounded teaser cards; the image links
  to the title's href. 3 per row from 1200px, or a 2/3/5 grid with 5+ cards.
- `plain`: no links. Image-top text columns with no card surface, 3 columns in
  10/12 of the container from 900px.
- `news`: links, but titles are not links (homepage). Slider below 1200px.

## Universal Editor fields

- Content fields derived from the block's decorate contract.
