/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Frescopa site-wide cleanup.
 *
 * The source (www.frescopacommerce.com) is itself an AEM EDS + Commerce site,
 * so its DOM already uses section/block wrappers. This transformer strips the
 * non-authorable site shell (auto-populated header/nav and footer chrome,
 * commerce/dropin runtime mounts) and empty runtime container placeholders so
 * the import contains only page-level authorable content.
 *
 * All selectors verified against migration-work/cleaned.html and the per-template
 * DOMs under migration-work/templates/<name>/cleaned.html.
 */

const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Global chrome removed before block parsing so the auto-populated header
    // (nav, minicart, sign-in dropin, search) and footer never get matched by
    // block parsers or leak into extracted cells.
    // Found in cleaned.html: <header class="header-wrapper"> ... </header>
    // Found in cleaned.html: <footer class="footer-wrapper"> ... </footer>
    WebImporter.DOMUtils.remove(element, [
      'header.header-wrapper',
      'header',
      'footer.footer-wrapper',
      'footer',
    ]);

    // Commerce / dropin runtime mounts and app runtime containers. These are
    // populated client-side at runtime and carry no authorable content.
    // Found in cleaned.html (header): commerce-mini-cart-container, nav-tools,
    // minicart-wrapper, dropin-* input/header/card containers.
    // These live inside <header> (removed above); the selectors below are a
    // defensive sweep in case a mount appears outside the header shell.
    WebImporter.DOMUtils.remove(element, [
      '.commerce-mini-cart-container',
      '[class*="commerce-"][class*="-container"]',
      '[class*="dropin-"][class*="-container"]',
      '.minicart-wrapper',
      '.nav-tools',
      '.nav-tools-wrapper',
      '.nav-tools-panel',
    ]);
  }

  if (hookName === TransformHook.afterTransform) {
    // Defensive re-removal of chrome after block parsing (idempotent) in case
    // the content root passed to afterTransform differs from beforeTransform.
    WebImporter.DOMUtils.remove(element, [
      'header.header-wrapper',
      'header',
      'footer.footer-wrapper',
      'footer',
    ]);

    // Empty runtime container placeholders inside <main>. The source renders a
    // bare <div class="section"></div> (e.g. cleaned.html line 215) as a
    // runtime mount point that holds no authored content. Remove only sections
    // that are genuinely empty so no authorable content is lost.
    element.querySelectorAll('div.section').forEach((section) => {
      if (section.textContent.trim() === ''
        && section.querySelector('img, picture, iframe, video, svg') === null) {
        section.remove();
      }
    });

    // Non-authorable leftover elements safe to strip site-wide.
    WebImporter.DOMUtils.remove(element, [
      'iframe',
      'noscript',
      'link',
      'source',
    ]);
  }
}
