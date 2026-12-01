# hero-showcase

Custom **hero** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

- Looks set automatically by the block JS from the content shape:
  - default (CTA present): tall homepage hero.
  - `hero-showcase-has-video` (text holds a link to an .mp4/.webm): video hero.
  - `hero-showcase-photo` (no video, no CTA): short page-title banner with a left
    dark scrim.
- `no-scrim` (block option, e.g. `Hero Showcase (no-scrim)`): drops the left scrim of the
  photo banner for photos that already carry a dark edge (Silo AI).

## Universal Editor fields

- Content fields derived from the block's decorate contract.
