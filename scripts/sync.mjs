#!/usr/bin/env node
// Metadata and synchronization checks for the ICPC Asia EC Info site.
//
//   node scripts/sync.mjs            validate front matter, source links, triage
//   node scripts/sync.mjs --online   also fetch official notices and sources
//   node scripts/sync.mjs --update   refresh sync/state.json from current sources
//   --report <file>                  write the Markdown report to a file
//
// Exit codes: 0 clean, 1 metadata errors or drift, 2 fetch/usage failure.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {fileURLToPath} from 'node:url';
import {loadDocs, validateDocs, isValidIsoDate, summarizeKinds, SOURCE_KINDS} from './lib/docs.mjs';
import {fetchNoticeIndex, fetchSourceSnapshot, FetchError, NOTICE_URL} from './lib/official.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const SIDEBAR_FILE = path.join(ROOT, 'sidebars.ts');
const NOTICES_FILE = path.join(ROOT, 'sync', 'notices.json');
const STATE_FILE = path.join(ROOT, 'sync', 'state.json');

function printUsage() {
  console.log(`Usage: node scripts/sync.mjs [--online] [--update] [--report <file>]

  (no flags)   Validate front matter metadata, source links, and notice triage (offline).
  --online     Also fetch the official notice index and tracked sources, then report drift.
               Exits 1 when drift or metadata errors are found, 2 when the index cannot be fetched.
  --update     With --online, refresh sync/state.json from the current official sources.
  --report     Write the Markdown report to <file>.
`);
}

const args = process.argv.slice(2);
const knownFlags = new Set(['--online', '--update', '--report', '--help', '-h']);
for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--report') {
    i += 1;
    continue;
  }
  if (!knownFlags.has(arg)) {
    console.error(`Unknown argument: ${arg}`);
    printUsage();
    process.exit(2);
  }
}
if (args.includes('--help') || args.includes('-h')) {
  printUsage();
  process.exit(0);
}
const update = args.includes('--update');
const online = args.includes('--online') || update;
const reportIndex = args.indexOf('--report');
let reportPath = null;
if (reportIndex !== -1) {
  const value = args[reportIndex + 1];
  if (!value || value.startsWith('--')) {
    console.error('--report requires a file path');
    process.exit(2);
  }
  reportPath = path.resolve(process.cwd(), value);
}

function utcTimestamp() {
  return `${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC`;
}

function loadNotices(docs) {
  const errors = [];
  const empty = {season: null, since: null, entries: [], errors};
  if (!fs.existsSync(NOTICES_FILE)) {
    errors.push('sync/notices.json is missing');
    return empty;
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(NOTICES_FILE, 'utf8'));
  } catch (error) {
    errors.push(`sync/notices.json: ${error.message}`);
    return empty;
  }
  if (!data || typeof data !== 'object') {
    errors.push('sync/notices.json: expected a JSON object');
    return empty;
  }
  if (typeof data.season !== 'string' || !data.season.trim()) {
    errors.push('sync/notices.json: `season` is required');
  }
  if (!isValidIsoDate(data.since)) {
    errors.push('sync/notices.json: `since` must be a YYYY-MM-DD date');
  }
  if (!Array.isArray(data.notices)) {
    errors.push('sync/notices.json: `notices` must be an array');
    return {...empty, season: data.season ?? null, since: data.since ?? null};
  }

  const trackedUrls = new Map(
    docs.filter((doc) => doc.frontMatter?.source_url).map((doc) => [doc.frontMatter.source_url, doc.file]),
  );
  const seen = new Set();
  const entries = [];
  data.notices.forEach((entry, index) => {
    const where = `sync/notices.json notices[${index}]`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`${where}: expected an object`);
      return;
    }
    const {url, title, published, status, reason} = entry;
    if (typeof url !== 'string' || !NOTICE_URL.test(url)) {
      errors.push(`${where}: \`url\` must be an official notice URL`);
      return;
    }
    if (seen.has(url)) {
      errors.push(`${where}: duplicate url ${url}`);
      return;
    }
    seen.add(url);
    if (typeof title !== 'string' || !title.trim()) errors.push(`${where}: \`title\` is required`);
    if (!isValidIsoDate(published)) errors.push(`${where}: \`published\` must be a YYYY-MM-DD date`);
    if (!['pending', 'ignored'].includes(status)) {
      errors.push(`${where}: \`status\` must be "pending" or "ignored"`);
    }
    if (typeof reason !== 'string' || !reason.trim()) errors.push(`${where}: \`reason\` is required`);
    if (trackedUrls.has(url)) {
      errors.push(`${where}: ${url} is already translated (${trackedUrls.get(url)}); remove the entry`);
    }
    if (isValidIsoDate(data.since) && isValidIsoDate(published) && published < data.since) {
      errors.push(`${where}: published ${published} is before \`since\` (${data.since})`);
    }
    entries.push({url, title, published, status, reason});
  });

  return {season: data.season ?? null, since: data.since ?? null, entries, errors};
}

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return {updated: null, sources: {}, errors: []};
  try {
    const data = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (!data || typeof data.sources !== 'object' || data.sources === null) {
      return {updated: null, sources: {}, errors: ['sync/state.json: `sources` must be an object']};
    }
    return {updated: data.updated ?? null, sources: data.sources, errors: []};
  } catch (error) {
    return {updated: null, sources: {}, errors: [`sync/state.json: ${error.message}`]};
  }
}

function list(items, render, empty = '_None._') {
  return items.length ? items.map((item) => `- ${render(item)}`).join('\n') : empty;
}

function buildReport({
  generatedAt,
  index,
  docs,
  kinds,
  notices,
  metadataErrors,
  warnings,
  updateNote,
  drift,
  driftTotal,
}) {
  const lines = [];
  const newest = index.items[0]?.published ?? 'n/a';
  const oldest = index.items[index.items.length - 1]?.published ?? 'n/a';
  const result =
    metadataErrors.length > 0
      ? 'BLOCKED (metadata or triage errors)'
      : driftTotal > 0
        ? `DRIFT (${driftTotal} item${driftTotal === 1 ? '' : 's'})`
        : 'CLEAN';

  lines.push('# Official notice sync report', '');
  lines.push(`- Generated: ${generatedAt}`);
  lines.push(
    `- Season: ${notices.season ?? 'unknown'} (official notices published on or after ${notices.since ?? 'n/a'})`,
  );
  lines.push(
    `- Official notice index: ${index.items.length} notices from ${index.pages} page${index.pages === 1 ? '' : 's'} (newest ${newest}, oldest ${oldest})`,
  );
  lines.push(
    `- Tracked documents: ${docs.length} (${SOURCE_KINDS.map((kind) => `${kind} ${kinds[kind]}`).join(', ')})`,
  );
  lines.push(`- Result: ${result}`);
  if (updateNote) lines.push(`- Update: ${updateNote}`);
  lines.push('');

  lines.push('## Drift', '');
  if (driftTotal === 0) {
    lines.push('No drift detected: every official notice since the season start is either translated or triaged, and all tracked sources match their recorded snapshots.', '');
  } else {
    const sections = [
      [
        `New official notices (${drift.newNotices.length})`,
        drift.newNotices,
        (item) => `[${item.title}](${item.url}) — published ${item.published}`,
      ],
      [
        `Official notice dates differ from metadata (${drift.dateMismatches.length})`,
        drift.dateMismatches,
        (item) => `${item.file}: metadata ${item.metadata}, official ${item.official} — [${item.title}](${item.url})`,
      ],
      [
        `Tracked notices no longer listed (${drift.missingFromIndex.length})`,
        drift.missingFromIndex,
        (item) => `${item.file}: ${item.url} (published ${item.published})`,
      ],
      [
        `Official sources changed since last snapshot (${drift.changedSources.filter((item) => item.type === 'changed').length})`,
        drift.changedSources.filter((item) => item.type === 'changed'),
        (item) =>
          `${item.file}: ${item.url} (previous snapshot checked ${item.previousChecked ?? 'unknown'})`,
      ],
      [
        `Official sources missing from sync/state.json (${drift.changedSources.filter((item) => item.type === 'missing').length})`,
        drift.changedSources.filter((item) => item.type === 'missing'),
        (item) => `${item.file}: ${item.url}`,
      ],
      [
        `Unreachable sources (${drift.unreachable.length})`,
        drift.unreachable,
        (item) =>
          `${item.file}: ${item.url} — ${item.status ? `HTTP ${item.status}` : item.error}${item.failedUrl ? ` (embedded document ${item.failedUrl})` : ''}`,
      ],
      [
        `Stale sync/state.json entries (${drift.staleState.length})`,
        drift.staleState,
        (url) => url,
      ],
    ];
    for (const [heading, items, render] of sections) {
      if (!items.length) continue;
      lines.push(`### ${heading}`, '', list(items, render), '');
    }
  }

  lines.push(`## Metadata and triage errors (${metadataErrors.length})`, '');
  lines.push(list(metadataErrors, (error) => error), '');

  lines.push(`## Warnings (${warnings.length})`, '');
  lines.push(list(warnings, (warning) => warning), '');

  const pending = notices.entries.filter((entry) => entry.status === 'pending');
  const ignored = notices.entries.filter((entry) => entry.status === 'ignored');
  lines.push('## Known untranslated notices', '');
  lines.push(`### Pending (${pending.length})`, '');
  lines.push(
    list(pending, (entry) => `[${entry.title}](${entry.url}) — published ${entry.published} — ${entry.reason}`),
    '',
  );
  lines.push(`### Ignored (${ignored.length})`, '');
  lines.push(
    list(ignored, (entry) => `[${entry.title}](${entry.url}) — published ${entry.published} — ${entry.reason}`),
    '',
  );

  lines.push(`## Tracked translations (${docs.length})`, '');
  lines.push('| Document | Kind | Published | Source |', '| :--- | :--- | :--- | :--- |');
  for (const doc of docs) {
    const fm = doc.frontMatter ?? {};
    const source = fm.source_url ? `[original](${fm.source_url})` : '—';
    lines.push(`| \`${doc.file}\` | ${fm.source_kind ?? '?'} | ${fm.source_published ?? '—'} | ${source} |`);
  }
  lines.push('');

  if (driftTotal > 0) {
    lines.push(
      '## Next steps',
      '',
      '- Translate new notices: add the page, its front matter metadata, and the `> [Original Chinese version](...)` source link, then list it in `sidebars.ts`.',
      '- Triage notices that will not be translated in `sync/notices.json` (`pending` or `ignored`, with a reason).',
      '- After reviewing a changed official source and updating the translation, run `npm run sync:update` to refresh `sync/state.json`.',
      '',
    );
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

async function main() {
  const docs = loadDocs(DOCS_DIR);
  const sidebarSource = fs.readFileSync(SIDEBAR_FILE, 'utf8');
  const {errors: metadataErrors, warnings: metadataWarnings} = validateDocs(docs, {sidebarSource});
  const notices = loadNotices(docs);
  const state = loadState();
  const kinds = summarizeKinds(docs);
  const allMetadataErrors = [...metadataErrors, ...notices.errors, ...state.errors];

  if (!online) {
    console.log(
      `Metadata check: ${docs.length} documents (${SOURCE_KINDS.map((kind) => `${kind} ${kinds[kind]}`).join(', ')})`,
    );
    for (const error of allMetadataErrors) console.log(`ERROR ${error}`);
    if (allMetadataErrors.length > 0) {
      console.log(`FAILED: ${allMetadataErrors.length} error${allMetadataErrors.length === 1 ? '' : 's'}`);
      process.exit(1);
    }
    console.log('OK: front matter, source links, sidebar coverage, and notice triage are consistent.');
    process.exit(0);
  }

  let index;
  try {
    index = await fetchNoticeIndex();
  } catch (error) {
    const message = error instanceof FetchError ? error.message : String(error);
    const report = `# Official notice sync report\n\n- Generated: ${utcTimestamp()}\n- Result: FETCH FAILED\n\nCould not fetch the official notice index: ${message}\n\nNo drift analysis was performed.\n`;
    if (reportPath) fs.writeFileSync(reportPath, report);
    console.error(report);
    process.exit(2);
  }

  const trackedByUrl = new Map(
    docs.filter((doc) => doc.frontMatter?.source_url).map((doc) => [doc.frontMatter.source_url, doc]),
  );
  const trackedOfficialDocs = docs.filter(
    (doc) => doc.frontMatter?.source_kind === 'official' && NOTICE_URL.test(doc.frontMatter.source_url ?? ''),
  );
  const trackedOfficialUrls = new Set(
    docs.filter((doc) => doc.frontMatter?.source_kind === 'official').map((doc) => doc.frontMatter.source_url),
  );
  const triageByUrl = new Map(notices.entries.map((entry) => [entry.url, entry]));
  const indexByUrl = new Map(index.items.map((item) => [item.url, item]));
  const since = notices.since;
  const seasonItems = index.items.filter((item) => !isValidIsoDate(since) || item.published >= since);

  const newNotices = seasonItems.filter((item) => !trackedByUrl.has(item.url) && !triageByUrl.has(item.url));

  const dateMismatches = [];
  for (const doc of trackedOfficialDocs) {
    const fm = doc.frontMatter;
    const item = indexByUrl.get(fm.source_url);
    if (item && item.published !== fm.source_published) {
      dateMismatches.push({
        file: doc.file,
        url: fm.source_url,
        metadata: fm.source_published,
        official: item.published,
        title: item.title,
      });
    }
  }
  for (const entry of notices.entries) {
    const item = indexByUrl.get(entry.url);
    if (item && item.published !== entry.published) {
      dateMismatches.push({
        file: 'sync/notices.json',
        url: entry.url,
        metadata: entry.published,
        official: item.published,
        title: item.title,
      });
    }
  }

  const oldestListed = index.items.reduce(
    (min, item) => (item.published < min ? item.published : min),
    index.items[0]?.published ?? '9999-12-31',
  );
  const missingFromIndex = [];
  for (const doc of trackedOfficialDocs) {
    const fm = doc.frontMatter;
    if (indexByUrl.has(fm.source_url)) continue;
    missingFromIndex.push({
      file: doc.file,
      url: fm.source_url,
      published: fm.source_published,
      rolledOff: fm.source_published < oldestListed,
    });
  }
  const rolledOffTriage = notices.entries.filter((entry) => !indexByUrl.has(entry.url));

  const sourceDocs = docs.filter((doc) => doc.frontMatter?.source_url);
  const sourceResults = await Promise.all(
    sourceDocs.map(async (doc) => ({
      doc,
      fm: doc.frontMatter,
      snapshot: await fetchSourceSnapshot(doc.frontMatter.source_url),
    })),
  );

  const unreachable = sourceResults
    .filter((result) => !result.snapshot.ok)
    .map((result) => ({
      file: result.doc.file,
      url: result.fm.source_url,
      status: result.snapshot.status,
      error: result.snapshot.error,
      failedUrl: result.snapshot.failedUrl,
    }));

  let stateSources = {...state.sources};
  let changedSources = [];
  let staleState = [];
  const compareState = () => {
    changedSources = [];
    for (const result of sourceResults) {
      if (!result.snapshot.ok || result.fm.source_kind !== 'official') continue;
      const known = stateSources[result.fm.source_url];
      if (!known) {
        changedSources.push({
          file: result.doc.file,
          url: result.fm.source_url,
          type: 'missing',
          sha256: result.snapshot.sha256,
        });
      } else if (known.sha256 !== result.snapshot.sha256) {
        changedSources.push({
          file: result.doc.file,
          url: result.fm.source_url,
          type: 'changed',
          previous: known.sha256,
          current: result.snapshot.sha256,
          previousChecked: known.checked,
        });
      }
    }
    staleState = Object.keys(stateSources).filter((url) => !trackedOfficialUrls.has(url));
  };
  compareState();

  let updateNote = null;
  if (update) {
    if (allMetadataErrors.length > 0) {
      updateNote = 'sync/state.json was not updated because metadata or triage errors must be fixed first.';
    } else if (unreachable.length > 0) {
      updateNote = 'sync/state.json was not updated because some official sources could not be fetched.';
    } else {
      const now = new Date().toISOString().slice(0, 10);
      const nextSources = {};
      for (const result of sourceResults) {
        if (result.fm.source_kind !== 'official' || !result.snapshot.ok || !result.snapshot.sha256) continue;
        nextSources[result.fm.source_url] = {
          sha256: result.snapshot.sha256,
          published: result.fm.source_published,
          checked: now,
        };
      }
      const sorted = Object.fromEntries(Object.entries(nextSources).sort(([a], [b]) => a.localeCompare(b)));
      fs.mkdirSync(path.dirname(STATE_FILE), {recursive: true});
      fs.writeFileSync(STATE_FILE, `${JSON.stringify({updated: now, sources: sorted}, null, 2)}\n`);
      stateSources = sorted;
      compareState();
      updateNote = `sync/state.json updated with ${Object.keys(sorted).length} official sources.`;
    }
  }

  const blockingMissing = missingFromIndex.filter((item) => !item.rolledOff);
  const drift = {
    newNotices,
    dateMismatches,
    missingFromIndex: blockingMissing,
    unreachable,
    changedSources,
    staleState,
  };
  const driftTotal =
    newNotices.length +
    dateMismatches.length +
    blockingMissing.length +
    unreachable.length +
    changedSources.length +
    staleState.length;

  const warnings = [
    ...metadataWarnings,
    ...missingFromIndex
      .filter((item) => item.rolledOff)
      .map((item) => `${item.file}: source is older than the fetched notice index (published ${item.published}); not treated as drift`),
    ...rolledOffTriage.map(
      (entry) => `sync/notices.json: ${entry.url} is older than the fetched notice index; consider pruning it`,
    ),
  ];

  const report = buildReport({
    generatedAt: utcTimestamp(),
    index,
    docs,
    kinds,
    notices,
    metadataErrors: allMetadataErrors,
    warnings,
    updateNote,
    drift,
    driftTotal,
  });
  if (reportPath) {
    fs.mkdirSync(path.dirname(reportPath), {recursive: true});
    fs.writeFileSync(reportPath, report);
  }
  process.stdout.write(report);
  process.exit(driftTotal === 0 && allMetadataErrors.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error);
  process.exit(2);
});
