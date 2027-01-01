// Fetches the CCPC official article index and snapshots tracked CCPC sources.
//
// ccpc.io is a single-page app backed by a JSON API at https://ccpc.io/api.
// Articles are listed per channel (2 = rules, 4 = contests, 5 = notices) and
// fetched individually as /api/archive/<id>. A snapshot hashes the article
// title, publication time, normalized text, and any linked PDFs. PDF sources
// under /uploads/ are hashed by file bytes. Hashes are compared against
// sync/state.json.

import {FetchError, decodeEntities, fetchWithRetry, normalizeHtml, sha256} from './official.mjs';

const API = 'https://ccpc.io/api';
const API_KEY = '84dfa45fd954ca8421904123b676c5e2';
const CHANNELS = [
  {id: 2, label: 'rules'},
  {id: 4, label: 'contests'},
  {id: 5, label: 'notices'},
];

export const CCPC_ARTICLE_URL = /^https:\/\/ccpc\.io\/a\/(\d+)\.html$/;
export const CCPC_PDF_URL = /^https:\/\/ccpc\.io\/uploads\/\d{8}\/[^\s)]+\.pdf$/;

function beijingDate(epochSeconds) {
  return new Date((epochSeconds + 8 * 3600) * 1000).toISOString().slice(0, 10);
}

async function fetchJson(url) {
  let response;
  try {
    response = await fetchWithRetry(url);
  } catch (error) {
    throw new FetchError(error.message);
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new FetchError(`${url} returned HTTP ${response.status}`);
  }
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    throw new FetchError(`${url}: invalid JSON (${error.message})`);
  }
  if (!payload || payload.status !== 1) {
    throw new FetchError(`${url}: ${payload?.msg ?? 'unexpected API response'}`);
  }
  return payload;
}

export async function fetchCcpcNoticeIndex({maxPages = 10} = {}) {
  const items = [];
  const seen = new Set();
  let pages = 0;
  for (const channel of CHANNELS) {
    for (let page = 1; page <= maxPages; page += 1) {
      const url = `${API}/archive?apikey=${API_KEY}&channel=${channel.id}&page=${page}&pageSize=100&index=-1`;
      const payload = await fetchJson(url);
      const rows = Array.isArray(payload.data) ? payload.data : [];
      pages += 1;
      let added = 0;
      for (const row of rows) {
        const id = String(row.id);
        if (seen.has(id)) continue;
        seen.add(id);
        items.push({
          url: `https://ccpc.io/a/${id}.html`,
          id,
          title: decodeEntities(String(row.title ?? '')).replace(/\s+/g, ' ').trim(),
          published: beijingDate(Number(row.publishtime)),
          channel: channel.label,
        });
        added += 1;
      }
      if (rows.length < 100 || added === 0) break;
    }
  }
  if (pages === 0) throw new FetchError('CCPC article index is empty');
  items.sort((a, b) => (a.published === b.published ? Number(b.id) - Number(a.id) : a.published < b.published ? 1 : -1));
  return {items, pages, channels: CHANNELS.length};
}

function normalizePdfHref(href) {
  const fixed = href
    .trim()
    .replace(/^http:\/\/\/uploads\//i, 'https://ccpc.io/uploads/')
    .replace(/^http:\/\/(?:www\.)?ccpc\.io\//i, 'https://ccpc.io/')
    .replace(/^\/uploads\//i, 'https://ccpc.io/uploads/');
  try {
    return new URL(fixed, 'https://ccpc.io/').href;
  } catch {
    return null;
  }
}

export async function fetchCcpcSourceSnapshot(url) {
  if (CCPC_PDF_URL.test(url)) {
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
    return {ok: true, status: response.status, sha256: sha256(Buffer.from(await response.arrayBuffer())), embedded: []};
  }

  const match = url.match(CCPC_ARTICLE_URL);
  if (!match) return {ok: false, error: `Not a CCPC article or PDF URL: ${url}`};

  let payload;
  try {
    payload = await fetchJson(`${API}/archive/${match[1]}?apikey=${API_KEY}`);
  } catch (error) {
    return {ok: false, error: error.message};
  }
  const info = payload.data?.archivesInfo;
  if (!info) return {ok: false, status: 404, error: 'article not found'};

  const content = String(info.content ?? '');
  const embeddedUrls = [
    ...new Set(
      [...content.matchAll(/href=["']([^"']+\.pdf[^"']*)["']/gi)]
        .map((hrefMatch) => normalizePdfHref(decodeEntities(hrefMatch[1])))
        .filter((href) => href && CCPC_PDF_URL.test(href)),
    ),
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
    title: decodeEntities(String(info.title ?? '')).replace(/\s+/g, ' ').trim(),
    publishtime: info.publishtime ?? null,
    text: normalizeHtml(content),
    docs,
  });
  return {ok: true, status: 200, sha256: sha256(fingerprint), embedded: Object.keys(docs)};
}
