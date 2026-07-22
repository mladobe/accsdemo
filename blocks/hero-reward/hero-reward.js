/**
 * loads and decorates the hero-reward block
 *
 * The reward banner is a visual CTA: the teal + gift-ribbon artwork is
 * delivered via a CSS background image (reward-banner-v1.svg) on the block row.
 * The single authored cell holds the heading, description and CTA link.
 * To reproduce the source two-column layout (text left, CTA right) we group
 * the heading + description into a `.reward-text` wrapper and mark the CTA.
 *
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const cell = block.querySelector(':scope > div > div');
  if (!cell) return;

  const cta = cell.querySelector('a');
  const ctaWrapper = cta ? cta.closest('p') : null;

  // Group everything that is not the CTA into a text column.
  const textWrapper = document.createElement('div');
  textWrapper.className = 'reward-text';
  [...cell.children].forEach((child) => {
    if (child !== ctaWrapper) textWrapper.append(child);
  });
  cell.prepend(textWrapper);

  if (cta) {
    cta.classList.add('reward-cta');
    if (ctaWrapper) ctaWrapper.classList.add('reward-cta-wrapper');
  }
}
