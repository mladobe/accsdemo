/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-feature. Base: cards.
 * Source: https://www.frescopacommerce.com/ (Feature Cards section)
 * Structure (from library-description.txt): 2 columns, multiple rows
 *   Row 1: block name
 *   Each subsequent row = one card: [ image cell, text cell ]
 *     text cell: title (heading), description (rich text), CTA
 */
export default function parse(element, { document }) {
  const cards = element.querySelectorAll(':scope > ul > li, :scope ul > li');
  const items = cards.length ? cards : element.querySelectorAll(':scope > div');

  const cells = [];

  items.forEach((card) => {
    const image = card.querySelector('.cards-card-image picture, picture, .cards-card-image img, img');

    const body = card.querySelector('.cards-card-body') || card;
    const textContent = [];
    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) textContent.push(heading);
    body.querySelectorAll('p, .cards-card-body > a').forEach((el) => {
      if (el.textContent.trim() !== '' || el.querySelector('a, img')) textContent.push(el);
    });

    if (!image && textContent.length === 0) return;

    cells.push([image || '', textContent]);
  });

  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-feature', cells });
  element.replaceWith(block);
}
