/**
 * Store Locator block.
 *
 * Interactive store finder with a side panel (title + postcode search) and an
 * embedded map area. Ported from the Frescopa source site, which mounts a
 * Google Maps instance at runtime.
 *
 * Authored structure (from .plain.html):
 *
 *   | store-locator                        |
 *   | <heading>                            |
 *   | <search prompt text>                 |
 *
 * This decorator builds the presentational shell (side panel with heading,
 * search prompt, postcode input + button, and a map placeholder) so the block
 * matches the source design. The runtime Google Maps integration and search
 * behavior are intentionally left as a scaffold — see TODO below.
 *
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const rows = [...block.children];

  // Row 1 cell → heading, Row 2 cell → search prompt text.
  const headingEl = rows[0]?.querySelector('h1, h2, h3, h4, h5, h6')
    || rows[0]?.firstElementChild?.firstElementChild;
  const promptText = (rows[1]?.textContent || 'Find Another Location').trim();

  const shopfinder = document.createElement('div');
  shopfinder.className = 'shopfinder';

  const sidepanel = document.createElement('div');
  sidepanel.className = 'sidepanel';

  if (headingEl) {
    headingEl.classList.add('sidepanel__title');
    sidepanel.append(headingEl);
  }

  const search = document.createElement('div');
  search.className = 'search';

  const searchTitle = document.createElement('p');
  searchTitle.className = 'search__title';
  searchTitle.textContent = promptText;

  const searchBox = document.createElement('div');
  searchBox.className = 'search__box';

  const input = document.createElement('input');
  input.className = 'search__input';
  input.type = 'text';
  input.name = 'search';
  input.placeholder = 'Post Code';
  input.setAttribute('aria-label', 'Post Code');

  const button = document.createElement('button');
  button.className = 'search__button';
  button.type = 'button';
  button.textContent = 'Search Me';

  searchBox.append(input, button);
  search.append(searchTitle, searchBox);
  sidepanel.append(search);

  const map = document.createElement('div');
  map.className = 'map';
  map.id = 'locator-map';
  // TODO(dev): initialize Google Maps here, load store locations from the
  // query-index, and wire up postcode search behavior.

  shopfinder.append(sidepanel, map);

  block.textContent = '';
  block.append(shopfinder);
}
