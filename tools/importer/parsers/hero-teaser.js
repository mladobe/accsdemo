/* eslint-disable */
/* global WebImporter */
/**
 * Parser for hero-teaser. Base: hero.
 * Source: https://www.frescopacommerce.com/ (and category / blog / subscription pages)
 * Structure (from library-description.txt): 1 column, 3 rows
 *   Row 1: block name
 *   Row 2: background image (optional)
 *   Row 3: content cell — eyebrow, title (heading), description, CTA (optional)
 */
export default function parse(element, { document }) {
  // Row 2: background image. Source wraps it in .background > picture.
  const picture = element.querySelector('.background picture, :scope > div:first-child picture, picture');
  const bgImage = picture || element.querySelector('.background img, img');

  // Row 3: content. Text lives under .foreground .text in the source.
  const textRoot = element.querySelector('.foreground .text, .foreground, .text') || element;

  const eyebrow = textRoot.querySelector('.eyebrow');
  const heading = textRoot.querySelector('.title h1, .title h2, .title h3, .title h4, .title h5, .title h6, h1, h2, h3, h4, h5, h6');
  // Description: paragraphs / long-description that actually carry text.
  const descriptions = Array.from(textRoot.querySelectorAll('.long-description, .description, .subhead, p'))
    .filter((el) => el.textContent.trim() !== '');
  const ctaLinks = Array.from(textRoot.querySelectorAll('.cta a, a.button, a'))
    .filter((a) => a.textContent.trim() !== '');

  const contentCell = [];
  if (eyebrow && eyebrow.textContent.trim() !== '') contentCell.push(eyebrow);
  if (heading) contentCell.push(heading);
  contentCell.push(...descriptions);
  contentCell.push(...ctaLinks);

  // Empty-block guard: bail if there is no meaningful content at all.
  if (!bgImage && contentCell.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const cells = [];
  if (bgImage) cells.push([bgImage]);
  cells.push([contentCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-teaser', cells });
  element.replaceWith(block);
}
