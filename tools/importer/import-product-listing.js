/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroTeaserParser from './parsers/hero-teaser.js';
import productListPageParser from './parsers/product-list-page.js';

// TRANSFORMER IMPORTS
import cleanupTransformer from './transformers/frescopa-cleanup.js';
import sectionsTransformer from './transformers/frescopa-sections.js';

// PAGE TEMPLATE CONFIGURATION
const PAGE_TEMPLATE = {
  "name": "product-listing",
  "description": "Commerce category / product-listing page with a category hero teaser and a product-list block.",
  "urls": [
    "https://www.frescopacommerce.com/coffee",
    "https://www.frescopacommerce.com/tea",
    "https://www.frescopacommerce.com/accessories",
    "https://www.frescopacommerce.com/machines"
  ],
  "blocks": [
    {
      "name": "hero-teaser",
      "instances": [
        "body > main > div.section.teaser-container .teaser.block",
        ".teaser.block"
      ]
    },
    {
      "name": "product-list-page",
      "instances": [
        "body > main div.product-list-page-custom.block",
        ".product-list-page-custom.block",
        ".product-list-page.block"
      ]
    }
  ],
  "sections": [
    {
      "id": "plp-1",
      "name": "Category Hero",
      "selector": "body > main > div.section.teaser-container",
      "style": null,
      "blocks": [
        "hero-teaser"
      ],
      "defaultContent": []
    },
    {
      "id": "plp-2",
      "name": "Product Listing",
      "selector": [
        "body > main > div.section.product-list-page-custom-container",
        "body > main > div.section.store-locator-container"
      ],
      "style": null,
      "blocks": [
        "product-list-page"
      ],
      "defaultContent": [
        "body > main > div.section.product-list-page-custom-container h3"
      ]
    }
  ]
};

// PARSER REGISTRY
const parsers = {
  'hero-teaser': heroTeaserParser,
  'product-list-page': productListPageParser,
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
