/* eslint-disable */
/* global WebImporter */
/**
 * Parser for hero-reward. Base: hero.
 * Sources:
 *   https://www.frescopacommerce.com/               (.reward.block)
 *   content pages (about-us, contact-us, ...)        (.teaser.dark.right.block callout)
 * Structure (from library-description.txt): 1 column, 3 rows
 *   Row 1: block name
 *   Row 2: background/foreground image (optional)
 *   Row 3: content cell — heading(s), description text, CTA (optional)
 */
export default function parse(element, { document }) {
  // Row 2: image. .reward uses a bare <img> inside .reward-content;
  // .teaser uses .background > picture.
  const picture = element.querySelector('.background picture, picture');
  const bgImage = picture
    || element.querySelector('.reward-content > img, .background img, :scope > div img, img');

  // Content root: .reward-left/.reward-right for reward, .foreground .text for teaser.
  const textRoots = [
    ...element.querySelectorAll('.reward-left, .reward-right'),
  ];
  const searchRoot = textRoots.length
    ? textRoots
    : [element.querySelector('.foreground .text, .foreground, .text') || element];

  const contentCell = [];
  const seen = new Set();
  const pushIfContent = (el) => {
    if (el && el.textContent.trim() !== '' && !seen.has(el)) {
      seen.add(el);
      contentCell.push(el);
    }
  };

  searchRoot.forEach((root) => {
    // eyebrow (teaser variant)
    root.querySelectorAll(':scope > .eyebrow').forEach(pushIfContent);
    // headings — reward has h4.headline (often empty) + h6 title; teaser has .title h*
    root.querySelectorAll('.title h1, .title h2, .title h3, .title h4, .title h5, .title h6, :scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6').forEach(pushIfContent);
    // description paragraphs / blocks
    root.querySelectorAll(':scope > p, .long-description, .description, .detail').forEach(pushIfContent);
    // CTA links
    root.querySelectorAll('.cta a, a.button, :scope > a').forEach(pushIfContent);
  });

  // Empty-block guard.
  if (!bgImage && contentCell.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const cells = [];
  if (bgImage) cells.push([bgImage]);
  cells.push([contentCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-reward', cells });
  element.replaceWith(block);
}
