import { createOptimizedPicture } from '../../scripts/aem.js';

const DEFAULT_INDEX = '/query-index.json';
const DEFAULT_PATH_PREFIX = '/blog/';

/**
 * Reads block configuration from authored rows.
 * Supports optional overrides for the query-index source, a path prefix used
 * to filter posts, and a maximum number of posts to display.
 * @param {Element} block
 * @returns {{ index: string, pathPrefix: string, limit: number }}
 */
function readConfig(block) {
  const config = {
    index: DEFAULT_INDEX,
    pathPrefix: DEFAULT_PATH_PREFIX,
    limit: Infinity,
  };

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length < 2) return;
    const key = cells[0].textContent.trim().toLowerCase();
    const value = cells[1].textContent.trim();
    if (!value) return;
    if (key === 'index' || key === 'source') config.index = value;
    else if (key === 'path' || key === 'prefix' || key === 'path-prefix') config.pathPrefix = value;
    else if (key === 'limit' || key === 'max') {
      const parsed = parseInt(value, 10);
      if (!Number.isNaN(parsed)) config.limit = parsed;
    }
  });

  return config;
}

/**
 * Fetches the query-index and returns blog post entries.
 * @param {string} indexUrl
 * @param {string} pathPrefix
 * @returns {Promise<Array>}
 */
async function fetchPosts(indexUrl, pathPrefix) {
  try {
    const resp = await fetch(indexUrl);
    if (!resp.ok) return [];
    const json = await resp.json();
    const data = Array.isArray(json.data) ? json.data : [];
    return data.filter((entry) => entry.path && entry.path.startsWith(pathPrefix));
  } catch (e) {
    return [];
  }
}

/**
 * Builds a single blog post card list item.
 * @param {object} post
 * @returns {HTMLLIElement}
 */
function buildCard(post) {
  const li = document.createElement('li');
  li.className = 'blog-list-card';

  const link = document.createElement('a');
  link.href = post.path;
  link.className = 'blog-list-card-link';

  if (post.image) {
    const imageWrap = document.createElement('div');
    imageWrap.className = 'blog-list-card-image';
    imageWrap.append(createOptimizedPicture(post.image, post.title || '', false, [{ width: '750' }]));
    link.append(imageWrap);
  }

  const body = document.createElement('div');
  body.className = 'blog-list-card-body';

  if (post.title) {
    const title = document.createElement('h3');
    title.className = 'blog-list-card-title';
    title.textContent = post.title;
    body.append(title);
  }

  if (post.description) {
    const desc = document.createElement('p');
    desc.className = 'blog-list-card-description';
    desc.textContent = post.description;
    body.append(desc);
  }

  link.append(body);
  li.append(link);
  return li;
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  const config = readConfig(block);
  const posts = await fetchPosts(config.index, config.pathPrefix);

  const ul = document.createElement('ul');
  ul.className = 'blog-list-cards';

  posts
    .slice(0, config.limit)
    .forEach((post) => ul.append(buildCard(post)));

  block.replaceChildren(ul);
}
