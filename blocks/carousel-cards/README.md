# carousel-cards

Custom **carousel** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

- default: one dot per reachable scroll position (source Glide `slider` type, e.g. Advancing Science: 13 slides at 4 per view show 10 dots).
- `loop` (`Carousel Cards (loop)`): one dot per slide (source Glide `carousel` type, `data-cmp-type="carousel"`, e.g. home portfolio and AI customer stories).

When the card title is a link, the image is wrapped in a copy of that link (`aria-hidden`, `tabindex=-1`) and the card gets the accent hover border.

## Universal Editor fields

- Content fields derived from the block's decorate contract.
