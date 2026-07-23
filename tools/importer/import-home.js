/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroTeaserParser from './parsers/hero-teaser.js';
import storeLocatorParser from './parsers/store-locator.js';
import cardsProductParser from './parsers/cards-product.js';
import cardsTilesParser from './parsers/cards-tiles.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import heroRewardParser from './parsers/hero-reward.js';

// TRANSFORMER IMPORTS
import cleanupTransformer from './transformers/frescopa-cleanup.js';
import sectionsTransformer from './transformers/frescopa-sections.js';

// PAGE TEMPLATE CONFIGURATION
const PAGE_TEMPLATE = {
  name: 'home',
  description: 'Homepage with hero teaser, store locator, top-sellers cards, product tiles, feature cards, and rewards CTA.',
  urls: [
    'https://www.frescopacommerce.com/',
  ],
  blocks: [
    { name: 'hero-teaser', instances: ['body > main > div.section.teaser-container .teaser.block', '.teaser.block'] },
    { name: 'store-locator', instances: ['body > main > div.section.store-locator-container .store-locator.block', '.store-locator.block'] },
    { name: 'cards-product', instances: ['body > main > div.section.background.cards-container .cards.block'] },
    { name: 'cards-tiles', instances: ['body > main > div.section.card-tiles.cards-container .cards.block'] },
    { name: 'cards-feature', instances: ['body > main > div.section.home.cards-container .cards.block'] },
    { name: 'hero-reward', instances: ['body > main > div.section.reward-container .reward.block', '.reward.block'] },
  ],
  sections: [
    { id: 'home-1', name: 'Hero Teaser', selector: 'body > main > div.section.teaser-container', style: null, blocks: ['hero-teaser'], defaultContent: [] },
    { id: 'home-2', name: 'Store Locator', selector: 'body > main > div.section.store-locator-container', style: null, blocks: ['store-locator'], defaultContent: [] },
    { id: 'home-3', name: 'Top Sellers', selector: 'body > main > div.section.background.cards-container', style: null, blocks: ['cards-product'], defaultContent: ['body > main > div.section.background.cards-container h2'] },
    { id: 'home-4', name: 'Shop All Tiles', selector: 'body > main > div.section.card-tiles.cards-container', style: null, blocks: ['cards-tiles'], defaultContent: ['body > main > div.section.card-tiles.cards-container h2'] },
    { id: 'home-5', name: 'Feature Cards', selector: 'body > main > div.section.home.cards-container', style: null, blocks: ['cards-feature'], defaultContent: [] },
    { id: 'home-6', name: 'Rewards CTA', selector: 'body > main > div.section.reward-container', style: null, blocks: ['hero-reward'], defaultContent: [] },
  ],
};

// PARSER REGISTRY
const parsers = {
  'hero-teaser': heroTeaserParser,
  'store-locator': storeLocatorParser,
  'cards-product': cardsProductParser,
  'cards-tiles': cardsTilesParser,
  'cards-feature': cardsFeatureParser,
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

    executeTransformers('beforeTransform', main, payload);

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

    executeTransformers('afterTransform', main, payload);

    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, ''),
    ) || '/index';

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
