/* eslint-disable */
/* global WebImporter */
/**
 * Parser for store-locator. Custom block (no library base).
 * Sources:
 *   https://www.frescopacommerce.com/        (home Store Locator strip)
 *   https://www.frescopacommerce.com/signup  (utility-page strip)
 *
 * The live source embeds a runtime Google Maps widget (.map / #locator-map)
 * which is NOT authored content and must be excluded. The only authored
 * content is the side-panel heading and the search prompt text. The block's
 * decorate() scaffold expects a 1-column table:
 *   Row 1: block name
 *   Row 2: heading (side-panel title)
 *   Row 3: search prompt text
 */
export default function parse(element, { document }) {
  const panel = element.querySelector('.shopfinder .sidepanel, .sidepanel') || element;

  // Authored heading.
  const heading = panel.querySelector('.sidepanel__title, h1, h2, h3, h4, h5, h6');

  // Authored search prompt text (exclude the map, inputs, buttons).
  const searchTitle = panel.querySelector('.search .search__title, .search__title');

  const cells = [];
  if (heading) cells.push([heading]);
  if (searchTitle && searchTitle.textContent.trim() !== '') {
    cells.push([searchTitle]);
  }

  // Empty-block guard.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'store-locator', cells });
  element.replaceWith(block);
}
