/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-product. Base: cards.
 * Source: https://www.frescopacommerce.com/ (Top Sellers section)
 * Structure (from library-description.txt): 2 columns, multiple rows
 *   Row 1: block name
 *   Each subsequent row = one card: [ image cell, text cell ]
 *     text cell: title (heading), description, CTA (all optional)
 */
export default function parse(element, { document }) {
  // Each card is an <li>. Fall back to direct child divs if not a list.
  const cards = element.querySelectorAll(':scope > ul > li, :scope ul > li');
  const items = cards.length ? cards : element.querySelectorAll(':scope > div');

  const cells = [];

  items.forEach((card) => {
    // Image cell: the picture (or img) from the card image wrapper.
    const image = card.querySelector('.cards-card-image picture, picture, .cards-card-image img, img');

    // Text cell: everything from the card body.
    const body = card.querySelector('.cards-card-body') || card;
    const textContent = [];
    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) textContent.push(heading);
    // Descriptions and CTAs, in document order, excluding the heading.
    body.querySelectorAll('p, .cards-card-body > a').forEach((el) => {
      if (el.textContent.trim() !== '' || el.querySelector('a, img')) textContent.push(el);
    });

    // Skip completely empty cards.
    if (!image && textContent.length === 0) return;

    cells.push([image || '', textContent]);
  });

  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-product', cells });
  element.replaceWith(block);
}
