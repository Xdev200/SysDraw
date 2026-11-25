// Runs "Try it in JavaScript" snippets in node:vm with console captured and timers awaited,
// and checks them against their stored `expect` output and the 60-column print width.
// Used by scripts/build-ebook.js (fails the build) and tests/snippets.test.js.
'use strict';
const vm = require('node:vm');
const util = require('node:util');

const SNIPPET_COLS = 60;    // the PDF code box fits 60 monospace columns without wrapping
const SNIPPET_MAX_LINES = 50;
const WAIT_MS = 3000;       // longest a snippet may keep timers or promises pending
const IDLE_MS = 80;         // no pending timers and no new output for this long = done

async function runSnippet(code) {
  const out = [];
  const pending = new Set();
  let lastActivity = Date.now();
  const note = () => { lastActivity = Date.now(); };
  const log = (...a) => { out.push(util.format(...a)); note(); };
  const sandbox = {
    console: { log, info: log, warn: log, error: log },
    setTimeout: (fn, ms, ...args) => {
      const t = setTimeout(() => { pending.delete(t); note(); fn(...args); }, ms);
      pending.add(t); return t;
    },
    clearTimeout: (t) => { pending.delete(t); clearTimeout(t); },
    queueMicrotask, TextEncoder, TextDecoder, btoa, atob, crypto: globalThis.crypto,
  };
  let error = null;
  const onReject = (e) => { error = error || e; };
  process.on('unhandledRejection', onReject);
  try {
    vm.runInNewContext(code, sandbox, { timeout: 2000, filename: 'snippet.js' });
    const start = Date.now();
    while (Date.now() - start < WAIT_MS) {
      await new Promise((r) => setTimeout(r, 10));
      if (!pending.size && Date.now() - lastActivity >= IDLE_MS) break;
    }
    if (pending.size) error = error || new Error(`timers still pending after ${WAIT_MS} ms`);
  } catch (e) { error = e; }
  for (const t of pending) clearTimeout(t);
  await new Promise((r) => setTimeout(r, 0));
  process.off('unhandledRejection', onReject);
  return { output: out.length ? out.join('\n') + '\n' : '', error };
}

function staticProblems(s) {
  const errs = [];
  const lines = s.code.split('\n');
  lines.forEach((l, i) => { if (l.length > SNIPPET_COLS) errs.push(`line ${i + 1} is ${l.length} columns (max ${SNIPPET_COLS})`); });
  if (lines.length > SNIPPET_MAX_LINES) errs.push(`${lines.length} lines (max ${SNIPPET_MAX_LINES})`);
  if (/\t/.test(s.code)) errs.push('contains a tab');
  if (/\S[ \t]+\/\/ /.test(s.code)) errs.push('trailing comment after code (put comments on their own line)');
  if (/\brequire\(|^\s*import\s/m.test(s.code)) errs.push('no imports allowed');
  if (!s.title || !s.note) errs.push('title and note required');
  if (typeof s.expect !== 'string' || !s.expect.trim()) errs.push('no stored expected output');
  // A claim like "in 10 lines" must match the real line count.
  for (const m of `${s.title || ''}\n${s.code}`.matchAll(/\bin (\d+) lines\b/gi)) {
    if (Number(m[1]) !== lines.length) errs.push(`says "in ${m[1]} lines" but has ${lines.length}`);
  }
  return errs;
}

async function checkSnippets(snippets) {
  const results = [];
  for (const [id, s] of Object.entries(snippets)) {
    const errs = staticProblems(s);
    const { output, error } = await runSnippet(s.code);
    if (error) errs.push('crashed: ' + String(error && error.message || error).split('\n')[0]);
    else if (!output.trim()) errs.push('prints nothing');
    else if (output !== s.expect) errs.push(`output differs:\n${output}--- expected ---\n${s.expect}`);
    results.push({ id, title: s.title, lines: s.code.split('\n').length, cols: Math.max(...s.code.split('\n').map((l) => l.length)), output, errs });
  }
  return results;
}

module.exports = { runSnippet, checkSnippets, staticProblems, SNIPPET_COLS, SNIPPET_MAX_LINES };
