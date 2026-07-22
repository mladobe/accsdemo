/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroRewardParser from './parsers/hero-reward.js';

// TRANSFORMER IMPORTS
import cleanupTransformer from './transformers/frescopa-cleanup.js';
import sectionsTransformer from './transformers/frescopa-sections.js';

// PAGE TEMPLATE CONFIGURATION
const PAGE_TEMPLATE = {
  "name": "content-page",
  "description": "Editorial content page: rich-text sections (headings, paragraphs, lists) with an optional image callout section.",
  "urls": [
    "https://www.frescopacommerce.com/about-us",
    "https://www.frescopacommerce.com/contact-us",
    "https://www.frescopacommerce.com/sustainability",
    "https://www.frescopacommerce.com/business",
    "https://www.frescopacommerce.com/locations",
    "https://www.frescopacommerce.com/subscription"
  ],
  "blocks": [
    {
      "name": "hero-reward",
      "instances": [
        "body > main > div.section:nth-of-type(3) .teaser.block",
        "body > main .teaser.dark.right.block"
      ]
    }
  ],
  "sections": [
    {
      "id": "content-1",
      "name": "Intro Banner",
      "selector": "body > main > div.section:nth-of-type(1)",
      "style": "blue",
      "blocks": [],
      "defaultContent": [
        "body > main > div.section:nth-of-type(1) h1",
        "body > main > div.section:nth-of-type(1) p"
      ]
    },
    {
      "id": "content-2",
      "name": "Body Content",
      "selector": "body > main > div.section:nth-of-type(2)",
      "style": null,
      "blocks": [],
      "defaultContent": [
        "body > main > div.section:nth-of-type(2) h2",
        "body > main > div.section:nth-of-type(2) p"
      ]
    },
    {
      "id": "content-3",
      "name": "Callout Banner",
      "selector": "body > main > div.section:nth-of-type(3)",
      "style": null,
      "blocks": [
        "hero-reward"
      ],
      "defaultContent": []
    }
  ]
};

// PARSER REGISTRY
const parsers = {
  'hero-reward': heroRewardParser,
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
