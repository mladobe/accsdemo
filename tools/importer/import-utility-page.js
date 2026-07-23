/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import storeLocatorParser from './parsers/store-locator.js';

// TRANSFORMER IMPORTS
import cleanupTransformer from './transformers/frescopa-cleanup.js';
import sectionsTransformer from './transformers/frescopa-sections.js';

// PAGE TEMPLATE CONFIGURATION
const PAGE_TEMPLATE = {
  "name": "utility-page",
  "description": "Thin/dynamic app and fragment pages (quiz, signup, search, cart, mini-cart, nav and footer fragments, locale root) whose content is mostly mounted at runtime. Authored content is minimal (e.g. /signup has a banner image + store-locator strip).",
  "urls": [
    "https://www.frescopacommerce.com/quiz",
    "https://www.frescopacommerce.com/signup",
    "https://www.frescopacommerce.com/search",
    "https://www.frescopacommerce.com/cart",
    "https://www.frescopacommerce.com/mini-cart",
    "https://www.frescopacommerce.com/nav",
    "https://www.frescopacommerce.com/footer",
    "https://www.frescopacommerce.com/en"
  ],
  "blocks": [
    {
      "name": "store-locator",
      "instances": [
        "body > main > div.section.store-locator-container .store-locator.block",
        ".store-locator.block"
      ]
    }
  ],
  "sections": [
    {
      "id": "util-1",
      "name": "Banner",
      "selector": "body > main > div.section.columns-container",
      "style": "columns",
      "blocks": [],
      "defaultContent": [
        "body > main > div.section.columns-container picture"
      ]
    },
    {
      "id": "util-2",
      "name": "Store Locator Strip",
      "selector": "body > main > div.section.store-locator-container",
      "style": null,
      "blocks": [
        "store-locator"
      ],
      "defaultContent": []
    }
  ]
};

// PARSER REGISTRY
const parsers = {
  'store-locator': storeLocatorParser,
};

// TRANSFORMER REGISTRY
const transformers = [
  cleanupTransformer,
  ...(PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [sectionsTransformer] : []),
];

function executeTransformers(hookName, element, payload) {
  const enhancedPayload = { ...payload, template: PAGE_TEMPLATE };
  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

function findBlocksOnPage(document, template) {
  const pageBlocks = [];
  const seen = new Set();
  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        pageBlocks.push({ name: blockDef.name, selector, element, section: blockDef.section || null });
      });
    });
  });
  return pageBlocks;
}

export default {
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;

    executeTransformers("beforeTransform", main, payload);

    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
    pageBlocks.forEach((block) => {
      if (!block.element.parentNode) return;
      const parser = parsers[block.name];
      if (parser) {
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      }
    });

    executeTransformers("afterTransform", main, payload);

    const hr = document.createElement("hr");
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, ""),
    );

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
