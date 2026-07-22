/* eslint-disable */
/* global WebImporter */
/**
 * Parser for blog-list. Custom block (no library base).
 * Source: https://www.frescopacommerce.com/blog
 *
 * blog-list is a config-driven block: it reads key/value rows (index/source,
 * path/prefix, limit/max) and fetches blog posts from the query-index at
 * runtime. The source markup carries no authored post content (the <ul> is
 * populated dynamically), so the imported block is a 2-column key/value config
 * table. We emit the `path` prefix used to filter blog posts.
 *   Row 1: block name
 *   Row 2+: [ key, value ]
 */
export default function parse(element, { document }) {
  const cells = [];

  // Carry over any authored key/value config rows already present in source.
  const authoredRows = element.querySelectorAll(':scope > div');
  authoredRows.forEach((row) => {
    const rowCells = row.querySelectorAll(':scope > div');
    if (rowCells.length >= 2) {
      const key = rowCells[0].textContent.trim();
      const value = rowCells[1].textContent.trim();
      if (key && value) cells.push([key, value]);
    }
  });

  // Default config so the runtime block filters posts under /blog/.
  if (cells.length === 0) {
    cells.push(['path', '/blog/']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'blog-list', cells });
  element.replaceWith(block);
}
