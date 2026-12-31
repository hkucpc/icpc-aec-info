// Fetches the official ICPC Asia EC notice index and snapshots tracked sources.
//
// The official site (icpc.pku.edu.cn) lists notices at /tzgg/index.htm and
// /tzgg/indexN.htm. Each notice page embeds its document as a PDF (or inline
// HTML), so a snapshot hashes both the page text/metadata and the attached
// documents. Hashes are compared against sync/state.json.

import crypto from 'node:crypto';

export const ORIGIN = 'https://icpc.pku.edu.cn';
export const NOTICE_URL =
  /^https:\/\/icpc\.pku\.edu\.cn\/tzgg\/(?:[0-9a-f]{32}|1119_icpcbjzb_[0-9]+)\.htm$/;

const USER_AGENT = 'icpc-aec-info-sync/1.0 (+https://github.com/hkucpc/icpc-aec-info)';
const EMBEDDED_DOC = /(?:data-src|src|href)=["']((?:\.\.\/|\/)docs\/[^"']+\.(?:pdf|docx?|xlsx?))["']/g;

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ldquo: '\u201c',
  rdquo: '\u201d',
  lsquo: '\u2018',
  rsquo: '\u2019',
  mdash: '\u2014',
  ndash: '\u2013',
  hellip: '\u2026',
  middot: '\u00b7',
};

export class FetchError extends Error {}

export function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, code) => {
    if (code.startsWith('#')) {
      const point =
        code[1].toLowerCase() === 'x' ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(point) ? String.fromCodePoint(point) : match;
    }
    return ENTITIES[code] ?? match;
  });
}

export async function fetchWithRetry(url, {retries = 2, timeoutMs = 20000} = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        headers: {
          'user-agent': USER_AGENT,
          'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status >= 500 || response.status === 429) {
        await response.body?.cancel().catch(() => {});
        lastError = new FetchError(`${url} returned HTTP ${response.status}`);
      } else {
        return response;
      }
    } catch (error) {
      lastError = new FetchError(`${url}: ${error.message}`);
    }
    if (attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  throw lastError;
}

export function parseNoticeListPage(html) {
  const items = [];
  for (const block of html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
    const anchor = block[1].match(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!anchor) continue;
    const href = anchor[1].trim();
    const inner = anchor[2];
    const dateMatch = inner.match(/<span class="s-dt">\[([0-9-]+)\]<\/span>/i);
    if (!dateMatch) continue;

    let url;
    if (/^(?:[0-9a-f]{32}|1119_icpcbjzb_[0-9]+)\.htm$/.test(href)) url = `${ORIGIN}/tzgg/${href}`;
    else if (href.startsWith('/tzgg/')) url = `${ORIGIN}${href}`;
    else if (href.startsWith(`${ORIGIN}/tzgg/`)) url = href;
    else continue;
    if (!NOTICE_URL.test(url)) continue;

    const rawTitle = inner.replace(/<span class="s-dt">[\s\S]*$/i, '').replace(/<[^>]+>/g, ' ');
    const title = decodeEntities(rawTitle).replace(/\s+/g, ' ').trim();
    if (!title) continue;

    items.push({
      url,
      id: url.split('/').pop().replace(/\.htm$/, ''),
      title,
      published: dateMatch[1],
    });
  }
  return items;
}

export async function fetchNoticeIndex({maxPages = 12} = {}) {
  const items = [];
  const seen = new Set();
  let pages = 0;
  for (let page = 0; page < maxPages; page += 1) {
    const url = page === 0 ? `${ORIGIN}/tzgg/index.htm` : `${ORIGIN}/tzgg/index${page}.htm`;
    let response;
    try {
      response = await fetchWithRetry(url);
    } catch (error) {
      throw new FetchError(`Cannot fetch notice index page ${url}: ${error.message}`);
    }
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      if (page > 0 && response.status === 404) break;
      throw new FetchError(`Notice index page ${url} returned HTTP ${response.status}`);
    }
    const html = await response.text();
    pages += 1;
    const pageItems = parseNoticeListPage(html);
    if (pageItems.length === 0) break;
    let added = 0;
    for (const item of pageItems) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      items.push(item);
      added += 1;
    }
    if (added === 0) break;
  }
  if (pages === 0) throw new FetchError('Notice index is empty');
  return {items, pages};
}

export function normalizeHtml(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function metaContent(html, name) {
  const match = html.match(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'i'));
  return match ? decodeEntities(match[1]) : '';
}

// Returns {ok: true, status, sha256, embedded} or {ok: false, status?, error?, failedUrl?}.
export async function fetchSourceSnapshot(url) {
  let response;
  try {
    response = await fetchWithRetry(url);
  } catch (error) {
    return {ok: false, error: error.message};
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    return {ok: false, status: response.status};
  }

  if (url.endsWith('.pdf')) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return {ok: true, status: response.status, sha256: sha256(buffer), embedded: []};
  }

  const html = await response.text();
  const embeddedUrls = [
    ...new Set([...html.matchAll(EMBEDDED_DOC)].map((match) => new URL(match[1], url).href)),
  ].sort();
  const docs = {};
  for (const docUrl of embeddedUrls) {
    let docResponse;
    try {
      docResponse = await fetchWithRetry(docUrl);
    } catch (error) {
      return {ok: false, error: error.message, failedUrl: docUrl};
    }
    if (!docResponse.ok) {
      await docResponse.body?.cancel().catch(() => {});
      return {ok: false, status: docResponse.status, failedUrl: docUrl};
    }
    docs[docUrl] = sha256(Buffer.from(await docResponse.arrayBuffer()));
  }

  const fingerprint = JSON.stringify({
    title: metaContent(html, 'ArticleTitle'),
    pubDate: metaContent(html, 'PubDate'),
    text: normalizeHtml(html),
    docs,
  });
  return {ok: true, status: response.status, sha256: sha256(fingerprint), embedded: Object.keys(docs)};
}
