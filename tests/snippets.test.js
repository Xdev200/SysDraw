// Runs every snippet in data/snippets.json in node:vm (console captured, timers awaited)
// and compares the output with `expect`; also enforces the 60-column print width.
// Usage: node tests/snippets.test.js   (exit 1 on any failure)
const { checkSnippets, staticProblems } = require('../scripts/lib/snippet-check.js');
const ids = new Set([...require('../data/concepts.json').concepts, ...require('../data/frontend-concepts.json').concepts].map((c) => c.id));
const { snippets } = require('../data/snippets.json');
(async () => {
  let fail = 0;
  // The checker itself must catch the problems the review found.
  const selfTests = [
    ['wide line', { title: 't', note: 'n', expect: 'x\n', code: `console.log('${'x'.repeat(70)}')` }, /columns/],
    ['trailing comment', { title: 't', note: 'n', expect: 'x\n', code: "console.log('x'); // why" }, /trailing comment/],
    ['line-count claim', { title: 'LRU in 10 lines', note: 'n', expect: 'x\n', code: "console.log('x');" }, /in 10 lines/],
  ];
  for (const [name, s, re] of selfTests) {
    const ok = staticProblems(s).some((e) => re.test(e));
    console.log(`${ok ? 'PASS' : 'FAIL'} checker catches: ${name}`); if (!ok) fail++;
  }
  const changed = await checkSnippets({ t: { title: 't', note: 'n', expect: 'old\n', code: "setTimeout(() => console.log('new'), 30)" } });
  const timerOk = changed[0].errs.some((e) => /output differs/.test(e)) && changed[0].output === 'new\n';
  console.log(`${timerOk ? 'PASS' : 'FAIL'} checker awaits timers and catches changed output`); if (!timerOk) fail++;
  for (const r of await checkSnippets(snippets)) {
    if (!ids.has(r.id)) r.errs.push('unknown concept id');
    console.log(`${r.errs.length ? 'FAIL' : 'PASS'} ${r.id} (${r.lines} lines, max ${r.cols} cols)${r.errs.length ? '\n  ' + r.errs.join('\n  ') : ''}`);
    if (r.errs.length) fail++;
  }
  console.log(fail ? `${fail} snippet check(s) failed` : `all ${Object.keys(snippets).length} snippets ran in node:vm and matched`);
  process.exit(fail ? 1 : 0);
})();
