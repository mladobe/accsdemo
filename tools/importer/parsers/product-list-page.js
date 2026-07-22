/* eslint-disable */
/* global WebImporter */
/**
 * Parser for product-list-page. Commerce key/value block (reused as-is).
 * Sources: https://www.frescopacommerce.com/coffee (and /tea, /accessories, /machines)
 *
 * This is a data-driven commerce PLP: products load at runtime from the catalog
 * based on the authored config. The runtime-rendered product grid in the source
 * must NOT be imported. The block's readBlockConfig() reads two keys:
 *   urlpath  - the catalog category path (derived from the page URL)
 *   pageSize - number of products per page (default 9)
 * Output is a 2-column key/value config table:
 *   Row 1: block name
 *   Row 2: [ 'urlpath', <category> ]
 *   Row 3: [ 'pageSize', '9' ]
 */
export default function parse(element, { document }) {
  // Derive the category path from the source page URL (e.g. /coffee -> 'coffee').
  let urlpath = '';
  try {
    const href = (document && (document.URL || (document.location && document.location.href))) || '';
    const { pathname } = new URL(href);
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length) urlpath = segments[segments.length - 1];
  } catch (e) {
    urlpath = '';
  }

  // Fallback: use the category heading text if the URL was unavailable.
  if (!urlpath) {
    const heading = element.querySelector('.products .title h1, .title h1, h1');
    if (heading && heading.textContent.trim()) {
      urlpath = heading.textContent.trim().toLowerCase();
    }
  }

  const cells = [];
  if (urlpath) cells.push(['urlpath', urlpath]);
  cells.push(['pageSize', '9']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'product-list-page', cells });
  element.replaceWith(block);
}
