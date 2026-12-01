# cards-highlights

Custom **cards** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

- `flush` (CSS only, not yet in the model): text columns with no box inset
  (advancing-science overview). Its content is the same as the silo-ai
  overview, which keeps the inset, so content alone can't tell them apart.

Looks picked from the content: an h4 title with no eyebrow gives transparent
text columns; a link list gives rounded teaser cards (4 per row with 4+ cards,
otherwise 2 per row, then 1/3 width from 1200px).

## Universal Editor fields

- Content fields derived from the block's decorate contract.
