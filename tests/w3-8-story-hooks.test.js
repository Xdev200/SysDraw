// W3-8: editorial pass on story hooks and analogy reuse.
// Verifies all 200 stories exist, data/stories.json and data/stories.js stay in sync,
// max opening 3-word phrase <= 40, "Kulhad Labs" opening count <= 40, "tapri" story count <= 35,
// story-lint reports 0 errors on all 200 stories, and all 39 scenario storyIds resolve.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const src = JSON.parse(rd('data/stories.json'));
const stories = src.stories;

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(
  rd('data/concepts.js') + ';' +
  rd('data/frontend-concepts.js') + ';' +
  rd('data/stories.js') + ';' +
  rd('js/components.js') + ';' +
  rd('js/frontend-components.js') + ';' +
  rd('js/scenarios.js') + ';' +
  rd('js/frontend-scenarios.js') + ';' +
  'this.B=BACKEND_SCENARIOS;this.F=FRONTEND_SCENARIOS;',
  ctx
);

const jsStories = ctx.window.SYSDRAW_STORIES.stories;
const { lint, BEATS } = require(path.join(root, 'scripts/lib/story-lint.js'));
const titleOf = Object.fromEntries(
  [...ctx.window.SYSDRAW_CONCEPTS.concepts, ...ctx.window.SYSDRAW_FRONTEND_CONCEPTS.concepts]
    .map((c) => [String(c.id), c.title])
);

const BANNED = /\b(shubham|codersoni|code_baithak|zomato|swiggy|flipkart|amazon|paytm|google|netflix|irctc|whatsapp|instagram|youtube|twitter)\b/i;

function norm3(text) {
  return String(text || '')
    .trim()
    .replace(/[""''«»(),.:;!?—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 3)
    .join(' ')
    .toLowerCase();
}

test('200 stories exist in data/stories.json and data/stories.js', () => {
  assert.strictEqual(stories.length, 200);
  assert.strictEqual(Object.keys(jsStories).length, 200);
});

test('data/stories.json and data/stories.js stay in sync (ids, hooks, analogies)', () => {
  for (const s of stories) {
    const js = jsStories[s.id];
    assert.ok(js, 'missing in stories.js: ' + s.id);
    assert.strictEqual(js.hook, s.hook, 'hook mismatch: ' + s.id);
    assert.strictEqual(js.beats.analogy, s.beats.analogy, 'analogy mismatch: ' + s.id);
  }
});

test('max opening 3-word phrase across all 200 hooks is <= 40', () => {
  const counts = new Map();
  for (const s of stories) {
    const k = norm3(s.hook);
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  assert.ok(top[1] <= 40, `top opening 3-word phrase "${top[0]}" appears ${top[1]} times (max 40)`);
});

test('hooks starting with "Kulhad Labs" <= 40', () => {
  const n = stories.filter((s) => /^kulhad\s+labs\b/i.test(String(s.hook || '').trim())).length;
  assert.ok(n <= 40, `${n} hooks start with "Kulhad Labs" (max 40)`);
});

test('formulaic "tapri" reuse reduced to <= 35 stories', () => {
  const n = stories.filter((s) => /\btapri\b/i.test(JSON.stringify(s))).length;
  assert.ok(n <= 35, `"tapri" appears in ${n} stories (max 35)`);
});

test('no banned third-party or personal names in any story', () => {
  const hits = [];
  for (const s of stories) {
    const m = JSON.stringify(s).match(BANNED);
    if (m) hits.push(s.id + ':' + m[0]);
  }
  assert.deepStrictEqual(hits, []);
});

test('story-lint reports 0 errors across all 200 stories and word budgets hold', () => {
  const words = (x) => String(x || '').replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;
  const errs = [];
  for (const s of stories) {
    for (const m of lint(s, { conceptTitle: titleOf[s.id] })) errs.push(s.id + ': ' + m);
    if (words(s.hook) > 55) errs.push(s.id + ': hook > 55 words');
    const body = words(s.hook) + BEATS.reduce((n, k) => n + words(s.beats[k]), 0);
    if (body < 250 || body > 400) errs.push(s.id + ': body=' + body);
  }
  assert.deepStrictEqual(errs, []);
});

test('all 39 scenario storyIds resolve to valid stories', () => {
  const all = [...ctx.B, ...ctx.F];
  assert.strictEqual(all.length, 39);
  for (const sc of all) {
    assert.ok(sc.storyId && jsStories[sc.storyId], `scenario ${sc.id} storyId "${sc.storyId}" missing`);
  }
});
