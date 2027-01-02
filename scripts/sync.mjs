#!/usr/bin/env node
// Metadata and synchronization checks for the ICPC Asia EC & CCPC Info site.
//
//   node scripts/sync.mjs            validate front matter, source links, triage
//   node scripts/sync.mjs --online   also fetch official notices and sources
//   node scripts/sync.mjs --update   refresh sync/state.json from current sources
//   --report <file>                  write the Markdown report to a file
//
// Official sources: ICPC Asia EC (icpc.pku.edu.cn/tzgg) and CCPC (ccpc.io API).
// Exit codes: 0 clean, 1 metadata errors or drift, 2 fetch/usage failure.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {fileURLToPath} from 'node:url';
import {loadDocs, validateDocs, isValidIsoDate, summarizeKinds, SOURCE_KINDS} from './lib/docs.mjs';
import {fetchNoticeIndex, fetchSourceSnapshot, FetchError, NOTICE_URL} from './lib/official.mjs';
import {fetchCcpcNoticeIndex, fetchCcpcSourceSnapshot, CCPC_ARTICLE_URL} from './lib/ccpc.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const SIDEBAR_FILE = path.join(ROOT, 'sidebars.ts');
const NOTICES_FILE = path.join(ROOT, 'sync', 'notices.json');
const STATE_FILE = path.join(ROOT, 'sync', 'state.json');

function printUsage() {
  console.log(`Usage: node scripts/sync.mjs [--online] [--update] [--report <file>]

  (no flags)   Validate front matter metadata, source links, and notice triage (offline).
  --online     Also fetch the ICPC Asia EC and CCPC indexes and tracked sources, then report drift.
               Exits 1 when drift or metadata errors are found, 2 when an index cannot be fetched.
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

function validateNoticeSection(section, {label, urlPattern, trackedUrls, errors, where}) {
  const empty = {season: null, since: null, entries: []};
  if (!section || typeof section !== 'object' || Array.isArray(section)) {
    errors.push(`${where}: expected an object`);
    return empty;
  }
  if (typeof section.season !== 'string' || !section.season.trim()) {
    errors.push(`${where}: \`season\` is required`);
  }
  if (!isValidIsoDate(section.since)) {
    errors.push(`${where}: \`since\` must be a YYYY-MM-DD date`);
  }
  if (!Array.isArray(section.notices)) {
    errors.push(`${where}: \`notices\` must be an array`);
    return {season: section.season ?? null, since: section.since ?? null, entries: []};
  }

  const seen = new Set();
  const entries = [];
  section.notices.forEach((entry, index) => {
    const itemWhere = `${where} notices[${index}]`;
    if (!entry || typeof entry !== 'object') {
      errors.push(`${itemWhere}: expected an object`);
      return;
    }
    const {url, title, published, status, reason} = entry;
    if (typeof url !== 'string' || !urlPattern.test(url)) {
      errors.push(`${itemWhere}: \`url\` must be an official ${label} notice URL`);
      return;
    }
    if (seen.has(url)) {
      errors.push(`${itemWhere}: duplicate url ${url}`);
      return;
    }
    seen.add(url);
    if (typeof title !== 'string' || !title.trim()) errors.push(`${itemWhere}: \`title\` is required`);
    if (!isValidIsoDate(published)) errors.push(`${itemWhere}: \`published\` must be a YYYY-MM-DD date`);
    if (!['pending', 'ignored'].includes(status)) {
      errors.push(`${itemWhere}: \`status\` must be "pending" or "ignored"`);
    }
    if (typeof reason !== 'string' || !reason.trim()) errors.push(`${itemWhere}: \`reason\` is required`);
    if (trackedUrls.has(url)) {
      errors.push(`${itemWhere}: ${url} is already translated (${trackedUrls.get(url)}); remove the entry`);
    }
    if (isValidIsoDate(section.since) && isValidIsoDate(published) && published < section.since) {
      errors.push(`${itemWhere}: published ${published} is before \`since\` (${section.since})`);
    }
    entries.push({url, title, published, status, reason});
  });

  return {season: section.season ?? null, since: section.since ?? null, entries};
}

function loadNotices(docs) {
  const errors = [];
  const emptySection = {season: null, since: null, entries: []};
  const empty = {icpc: emptySection, ccpc: emptySection, errors};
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
  const trackedUrls = new Map(
    docs.filter((doc) => doc.frontMatter?.source_url).map((doc) => [doc.frontMatter.source_url, doc.file]),
  );
  const icpc = validateNoticeSection(data, {
    label: 'ICPC Asia EC',
    urlPattern: NOTICE_URL,
    trackedUrls,
    errors,
    where: 'sync/notices.json',
  });
  const ccpc = validateNoticeSection(data.ccpc, {
    label: 'CCPC',
    urlPattern: CCPC_ARTICLE_URL,
    trackedUrls,
    errors,
    where: 'sync/notices.json ccpc',
  });
  return {icpc, ccpc, errors};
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
  contests,
  docs,
  kinds,
  metadataErrors,
  warnings,
  updateNote,
  drift,
  driftTotal,
}) {
  const lines = [];
  const result =
    metadataErrors.length > 0
      ? 'BLOCKED (metadata or triage errors)'
      : driftTotal > 0
        ? `DRIFT (${driftTotal} item${driftTotal === 1 ? '' : 's'})`
        : 'CLEAN';

  lines.push('# Official notice sync report', '');
  lines.push(`- Generated: ${generatedAt}`);
  lines.push(
    `- Seasons: ${contests
      .map(
        (contest) =>
          `${contest.label} ${contest.config.season ?? 'unknown'} (official notices published on or after ${contest.config.since ?? 'n/a'})`,
      )
      .join('; ')}`,
  );
  for (const contest of contests) {
    const newest = contest.index.items[0]?.published ?? 'n/a';
    const oldest = contest.index.items[contest.index.items.length - 1]?.published ?? 'n/a';
    lines.push(
      `- ${contest.label} ${contest.indexLabel}: ${contest.index.items.length} items from ${contest.index.pages} page${contest.index.pages === 1 ? '' : 's'} (newest ${newest}, oldest ${oldest})`,
    );
  }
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
        (item) => `[${item.contest}] [${item.title}](${item.url}) — published ${item.published}`,
      ],
      [
        `Official notice dates differ from metadata (${drift.dateMismatches.length})`,
        drift.dateMismatches,
        (item) => `[${item.contest}] ${item.file}: metadata ${item.metadata}, official ${item.official} — [${item.title}](${item.url})`,
      ],
      [
        `Tracked notices no longer listed (${drift.missingFromIndex.length})`,
        drift.missingFromIndex,
        (item) => `[${item.contest}] ${item.file}: ${item.url} (published ${item.published})`,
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

  const pending = contests.flatMap((contest) =>
    contest.config.entries.filter((entry) => entry.status === 'pending').map((entry) => ({...entry, contest: contest.label})),
  );
  const ignored = contests.flatMap((contest) =>
    contest.config.entries.filter((entry) => entry.status === 'ignored').map((entry) => ({...entry, contest: contest.label})),
  );
  lines.push('## Known untranslated notices', '');
  lines.push(`### Pending (${pending.length})`, '');
  lines.push(
    list(
      pending,
      (entry) => `[${entry.contest}] [${entry.title}](${entry.url}) — published ${entry.published} — ${entry.reason}`,
    ),
    '',
  );
  lines.push(`### Ignored (${ignored.length})`, '');
  lines.push(
    list(
      ignored,
      (entry) => `[${entry.contest}] [${entry.title}](${entry.url}) — published ${entry.published} — ${entry.reason}`,
    ),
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

function snapshotFor(url) {
  return /^https:\/\/ccpc\.io\//.test(url) ? fetchCcpcSourceSnapshot(url) : fetchSourceSnapshot(url);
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

  let icpcIndex;
  let ccpcIndex;
  try {
    [icpcIndex, ccpcIndex] = await Promise.all([fetchNoticeIndex(), fetchCcpcNoticeIndex()]);
  } catch (error) {
    const message = error instanceof FetchError ? error.message : String(error);
    const report = `# Official notice sync report\n\n- Generated: ${utcTimestamp()}\n- Result: FETCH FAILED\n\nCould not fetch an official notice index: ${message}\n\nNo drift analysis was performed.\n`;
    if (reportPath) fs.writeFileSync(reportPath, report);
    console.error(report);
    process.exit(2);
  }

  const trackedByUrl = new Map(
    docs.filter((doc) => doc.frontMatter?.source_url).map((doc) => [doc.frontMatter.source_url, doc]),
  );

  const contestDefs = [
    {
      key: 'icpc',
      label: 'ICPC Asia EC',
      index: icpcIndex,
      config: notices.icpc,
      urlPattern: NOTICE_URL,
      indexLabel: 'notice index',
    },
    {
      key: 'ccpc',
      label: 'CCPC',
      index: ccpcIndex,
      config: notices.ccpc,
      urlPattern: CCPC_ARTICLE_URL,
      indexLabel: 'article index',
    },
  ];

  const contests = contestDefs.map((def) => {
    const triageByUrl = new Map(def.config.entries.map((entry) => [entry.url, entry]));
    const indexByUrl = new Map(def.index.items.map((item) => [item.url, item]));
    const since = def.config.since;
    const seasonItems = def.index.items.filter((item) => !isValidIsoDate(since) || item.published >= since);
    const newNotices = seasonItems
      .filter((item) => !trackedByUrl.has(item.url) && !triageByUrl.has(item.url))
      .map((item) => ({...item, contest: def.label}));

    const trackedOfficialDocs = docs.filter(
      (doc) => doc.frontMatter?.source_kind === 'official' && def.urlPattern.test(doc.frontMatter.source_url ?? ''),
    );
    const dateMismatches = [];
    for (const doc of trackedOfficialDocs) {
      const fm = doc.frontMatter;
      const item = indexByUrl.get(fm.source_url);
      if (item && item.published !== fm.source_published) {
        dateMismatches.push({
          contest: def.label,
          file: doc.file,
          url: fm.source_url,
          metadata: fm.source_published,
          official: item.published,
          title: item.title,
        });
      }
    }
    for (const entry of def.config.entries) {
      const item = indexByUrl.get(entry.url);
      if (item && item.published !== entry.published) {
        dateMismatches.push({
          contest: def.label,
          file: 'sync/notices.json',
          url: entry.url,
          metadata: entry.published,
          official: item.published,
          title: item.title,
        });
      }
    }

    const oldestListed = def.index.items.reduce(
      (min, item) => (item.published < min ? item.published : min),
      def.index.items[0]?.published ?? '9999-12-31',
    );
    const missingFromIndex = [];
    for (const doc of trackedOfficialDocs) {
      const fm = doc.frontMatter;
      if (indexByUrl.has(fm.source_url)) continue;
      missingFromIndex.push({
        contest: def.label,
        file: doc.file,
        url: fm.source_url,
        published: fm.source_published,
        rolledOff: fm.source_published < oldestListed,
      });
    }
    const rolledOffTriage = def.config.entries
      .filter((entry) => !indexByUrl.has(entry.url))
      .map((entry) => ({...entry, contest: def.label}));

    return {
      ...def,
      trackedByUrl,
      triageByUrl,
      indexByUrl,
      newNotices,
      trackedOfficialDocs,
      dateMismatches,
      missingFromIndex,
      rolledOffTriage,
    };
  });

  const trackedOfficialUrls = new Set(
    docs.filter((doc) => doc.frontMatter?.source_kind === 'official').map((doc) => doc.frontMatter.source_url),
  );
  const sourceDocs = docs.filter((doc) => doc.frontMatter?.source_url);
  const sourceResults = await Promise.all(
    sourceDocs.map(async (doc) => ({
      doc,
      fm: doc.frontMatter,
      snapshot: await snapshotFor(doc.frontMatter.source_url),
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

  const allMissingFromIndex = contests.flatMap((contest) => contest.missingFromIndex);
  const blockingMissing = allMissingFromIndex.filter((item) => !item.rolledOff);
  const rolledOffMissing = allMissingFromIndex.filter((item) => item.rolledOff);
  const rolledOffTriage = contests.flatMap((contest) => contest.rolledOffTriage);
  const drift = {
    newNotices: contests.flatMap((contest) => contest.newNotices),
    dateMismatches: contests.flatMap((contest) => contest.dateMismatches),
    missingFromIndex: blockingMissing,
    unreachable,
    changedSources,
    staleState,
  };
  const driftTotal =
    drift.newNotices.length +
    drift.dateMismatches.length +
    drift.missingFromIndex.length +
    drift.unreachable.length +
    drift.changedSources.length +
    drift.staleState.length;

  const warnings = [
    ...metadataWarnings,
    ...rolledOffMissing.map(
      (item) =>
        `[${item.contest}] ${item.file}: source is older than the fetched ${item.contest} index (published ${item.published}); not treated as drift`,
    ),
    ...rolledOffTriage.map(
      (entry) =>
        `[${entry.contest}] sync/notices.json: ${entry.url} is older than the fetched ${entry.contest} index; consider pruning it`,
    ),
  ];

  const report = buildReport({
    generatedAt: utcTimestamp(),
    contests,
    docs,
    kinds,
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
