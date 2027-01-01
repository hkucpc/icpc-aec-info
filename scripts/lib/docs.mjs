// Loads translated documents and validates their source metadata.
//
// Front matter schema (flat keys, all values are strings):
//   description       — required, used for search and social previews
//   source_kind       — official | external | unattributed | original
//   source_url        — URL of the Chinese original (official / external only)
//   source_published  — YYYY-MM-DD date the official notice was published
//   source_dated      — YYYY-MM-DD date printed on the document, if different
//
// The body of every translated page must link to its original with
// `[Original Chinese version](<source_url>)`; the annotation next to that link
// must mention the publication date (and the document date when set).

import fs from 'node:fs';
import path from 'node:path';

export const SOURCE_KINDS = ['official', 'external', 'unattributed', 'original'];

const SOURCE_KEYS = new Set(['source_kind', 'source_url', 'source_published', 'source_dated']);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const OFFICIAL_URL =
  /^(?:https:\/\/icpc\.pku\.edu\.cn\/(?:tzgg\/(?:[0-9a-f]{32}|1119_icpcbjzb_[0-9]+)\.htm|docs\/\d{4}-\d{2}\/[0-9a-f]{32}\.pdf)|https:\/\/ccpc\.io\/(?:a\/\d+\.html|uploads\/\d{8}\/[^\s)]+\.pdf))$/;
const EXTERNAL_URL = /^https:\/\/[^\s)]+$/;
const ORIGINAL_LINK = /\[Original Chinese version\]\(([^)\s]+)\)/g;
const UNATTRIBUTED_NOTE = 'No public URL is available';

export function longDate(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseFrontMatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const data = {};
  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const colon = line.indexOf(':');
    if (colon === -1) throw new Error(`Unsupported front matter line: ${line}`);
    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if (value.startsWith('"')) {
      value = JSON.parse(value);
    } else if (value.startsWith("'")) {
      if (value.length < 2 || !value.endsWith("'")) {
        throw new Error(`Unterminated single-quoted value for "${key}"`);
      }
      value = value.slice(1, -1).replace(/''/g, "'");
    }
    data[key] = value;
  }
  return {data, body: source.slice(match[0].length)};
}

export function loadDocs(docsDir) {
  const docs = [];
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const absPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(absPath);
        continue;
      }
      if (!/\.mdx?$/.test(entry.name)) continue;
      const rel = path.relative(docsDir, absPath).split(path.sep).join('/');
      const source = fs.readFileSync(absPath, 'utf8');
      let parsed = null;
      let parseError = null;
      try {
        parsed = parseFrontMatter(source);
      } catch (error) {
        parseError = error.message;
      }
      docs.push({
        id: rel.replace(/\.mdx?$/, ''),
        file: `docs/${rel}`,
        absPath,
        frontMatter: parsed ? parsed.data : null,
        body: parsed ? parsed.body : source,
        parseError,
      });
    }
  };
  walk(docsDir);
  return docs;
}

export function validateDocs(docs, {sidebarSource} = {}) {
  const errors = [];
  const warnings = [];
  const seenUrls = new Map();
  const sidebarIds = sidebarSource
    ? new Set([...sidebarSource.matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map((match) => match[1]))
    : null;

  for (const doc of docs) {
    const fail = (message) => errors.push(`${doc.file}: ${message}`);
    const fm = doc.frontMatter;

    if (doc.parseError) {
      fail(`cannot parse front matter: ${doc.parseError}`);
      continue;
    }
    if (!fm) {
      fail('missing front matter');
      continue;
    }
    if (typeof fm.description !== 'string' || !fm.description.trim()) {
      fail('front matter `description` is required');
    }

    for (const key of Object.keys(fm)) {
      if (key.startsWith('source_') && !SOURCE_KEYS.has(key)) {
        fail(`unknown front matter key \`${key}\``);
      }
    }

    const kind = fm.source_kind;
    if (!SOURCE_KINDS.includes(kind)) {
      fail(`front matter \`source_kind\` must be one of ${SOURCE_KINDS.join(', ')}`);
      continue;
    }

    const url = fm.source_url;
    const published = fm.source_published;
    const dated = fm.source_dated;

    if (kind === 'official') {
      if (typeof url !== 'string' || !url) {
        fail('`source_url` is required for source_kind official');
      } else if (!OFFICIAL_URL.test(url)) {
        fail(`\`source_url\` is not an official ICPC Asia EC or CCPC URL: ${url}`);
      }
      if (published === undefined) {
        fail('`source_published` is required for source_kind official');
      } else if (!isValidIsoDate(published)) {
        fail(`\`source_published\` must be a YYYY-MM-DD date: ${published}`);
      }
      if (dated !== undefined) {
        if (!isValidIsoDate(dated)) {
          fail(`\`source_dated\` must be a YYYY-MM-DD date: ${dated}`);
        } else if (isValidIsoDate(published) && dated > published) {
          fail(`\`source_dated\` (${dated}) is later than \`source_published\` (${published})`);
        }
      }
    } else if (kind === 'external') {
      if (typeof url !== 'string' || !url) {
        fail('`source_url` is required for source_kind external');
      } else if (!EXTERNAL_URL.test(url)) {
        fail(`\`source_url\` must be an https URL: ${url}`);
      }
      if (published !== undefined && !isValidIsoDate(published)) {
        fail(`\`source_published\` must be a YYYY-MM-DD date: ${published}`);
      }
      if (dated !== undefined) {
        fail('`source_dated` is only supported for source_kind official');
      }
    } else {
      if (url !== undefined) fail(`\`source_url\` is not allowed for source_kind ${kind}`);
      if (published !== undefined) fail(`\`source_published\` is not allowed for source_kind ${kind}`);
      if (dated !== undefined) fail(`\`source_dated\` is not allowed for source_kind ${kind}`);
      if (kind === 'original' && doc.id.includes('/')) {
        fail('source_kind original is only for site-authored pages at the top level of docs/');
      }
      if (kind === 'unattributed' && !doc.id.includes('/')) {
        fail('source_kind unattributed is only for translations under a season directory');
      }
    }

    if (typeof url === 'string' && url) {
      if (seenUrls.has(url)) {
        fail(`\`source_url\` duplicates ${seenUrls.get(url)}`);
      } else {
        seenUrls.set(url, doc.file);
      }
    }

    const links = [...doc.body.matchAll(ORIGINAL_LINK)].map((match) => match[1]);
    if (kind === 'official' || kind === 'external') {
      if (links.length === 0) {
        fail('body is missing the `[Original Chinese version](...)` source link');
      } else if (links.length > 1) {
        fail('body has more than one `[Original Chinese version](...)` link');
      } else if (links[0] !== url) {
        fail(`source link in body (${links[0]}) does not match \`source_url\` (${url})`);
      } else {
        const line = doc.body.split(/\r?\n/).find((text) => text.includes(`[Original Chinese version](${url})`)) ?? '';
        if (isValidIsoDate(published) && !line.includes(`published ${longDate(published)}`)) {
          fail(`source link annotation should include "published ${longDate(published)}"`);
        }
        if (isValidIsoDate(dated) && !line.includes(longDate(dated))) {
          fail(`source link annotation should include the document date "${longDate(dated)}"`);
        }
      }
    } else if (links.length > 0) {
      fail(`body must not link to an original when source_kind is ${kind}`);
    }
    if (kind === 'unattributed' && !doc.body.includes(UNATTRIBUTED_NOTE)) {
      fail(`unattributed translations must explain that "${UNATTRIBUTED_NOTE}" for the original`);
    }

    if (sidebarIds && !sidebarIds.has(doc.id)) {
      fail(`not listed in sidebars.ts (expected id: '${doc.id}')`);
    }
  }

  return {errors, warnings};
}

export function summarizeKinds(docs) {
  const counts = Object.fromEntries(SOURCE_KINDS.map((kind) => [kind, 0]));
  for (const doc of docs) {
    const kind = doc.frontMatter?.source_kind;
    if (kind in counts) counts[kind] += 1;
  }
  return counts;
}
