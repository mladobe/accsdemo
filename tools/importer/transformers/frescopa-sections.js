/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Frescopa section breaks + section metadata.
 *
 * Runs in afterTransform only. Reads payload.template.sections and, for each
 * section (processed in reverse document order so inserts don't shift earlier
 * selectors):
 *   - inserts an <hr> before the section element when it is not the first
 *     section (one <hr> between adjacent sections), and
 *   - appends a "Section Metadata" block after the section element when the
 *     section defines a `style`.
 *
 * Section selectors in page-templates.json may be a string or an array of
 * candidate selectors (the source EDS DOM sometimes wraps a section as
 * `div.section.<name>-container` and sometimes as `div.<name>-wrapper`); we
 * resolve the first candidate that matches an element under `element`.
 *
 * Reference: https://www.aem.live/developer/block-collection/section-metadata
 */

const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

/**
 * Resolve a section to its element. `selector` may be a string or string[].
 * Returns the first matching element (relative to the content root) or null.
 */
function resolveSectionElement(root, selector) {
  const candidates = Array.isArray(selector) ? selector : [selector];
  for (let i = 0; i < candidates.length; i += 1) {
    const sel = candidates[i];
    if (!sel) continue;
    // Section selectors in the template are absolute (body > main > ...).
    // Try against the document first (root is typically <main>), then fall
    // back to a scoped query on the content root itself.
    const doc = root.ownerDocument || document;
    let el = null;
    try {
      el = doc.querySelector(sel);
    } catch (e) {
      el = null;
    }
    if (!el) {
      // Strip the leading "body > main > " prefix and query within root.
      const scoped = sel.replace(/^\s*body\s*>\s*main\s*>?\s*/i, '').trim();
      if (scoped) {
        try {
          el = root.querySelector(scoped);
        } catch (e) {
          el = null;
        }
      }
    }
    if (el) return el;
  }
  return null;
}

export default function transform(hookName, element, payload) {
  if (hookName !== TransformHook.afterTransform) return;

  const template = payload && payload.template;
  const sections = template && Array.isArray(template.sections) ? template.sections : [];
  if (sections.length < 2) return;

  const doc = element.ownerDocument || document;

  // Process in reverse so DOM inserts do not invalidate earlier matches.
  for (let i = sections.length - 1; i >= 0; i -= 1) {
    const section = sections[i];
    const sectionEl = resolveSectionElement(element, section.selector);
    if (!sectionEl) continue;

    // Section Metadata block (only when a style is defined).
    if (section.style) {
      const metaBlock = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      sectionEl.after(metaBlock);
    }

    // Section break: one <hr> before every section except the first.
    if (i > 0) {
      sectionEl.before(doc.createElement('hr'));
    }
  }
}
