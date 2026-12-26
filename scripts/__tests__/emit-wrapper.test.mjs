import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_HEADINGS, emitWrapper } from '../lib/emit-wrapper.mjs';
import { loadSymbolTables } from '../lib/load-symbol-tables.mjs';
import { extractFreeIdentifiers } from '../lib/extract-identifiers.mjs';

// Stand-in symbol tables sufficient for these unit tests. The real loader is
// covered by load-symbol-tables.test.mjs; here we just need predictable
// resolution buckets.
const symbolTables = {
  '@vaneui/ui': new Set(['Button', 'Row', 'Foo']),
  'lucide-react': new Set(['House', 'ExternalLink']),
  react: new Set(['useState', 'useEffect', 'Fragment']),
};

test('1. simple JSX expression — wraps in return and emits @vaneui/ui import', () => {
  const out = emitWrapper({
    slug: 'button',
    idx: 0,
    body: '<Button primary>X</Button>',
    identifiers: ['Button'],
    symbolTables,
    mdSourcePath: 'app/docs/data/basic-components/button.md',
    mdLine: 10,
  });

  assert.match(out, /^\/\/ @vane-source: app\/docs\/data\/basic-components\/button\.md:10\n/);
  assert.match(out, /\n'use client';\n/);
  assert.match(out, /\nimport \* as React from 'react';\n/);
  assert.match(out, /\nimport \{ Button \} from '@vaneui\/ui';\n/);
  assert.match(out, /export default function Demo\(\) \{[\s\S]*return \(/);
  assert.match(out, /<Button primary>X<\/Button>/);
  assert.match(out, /\);\n\}/);
});

test('2. JSX with a lucide-react icon: both packages imported in correct order', () => {
  const out = emitWrapper({
    slug: 'row-icon',
    idx: 0,
    body: '<Row><House size={16}/></Row>',
    identifiers: ['Row', 'House'],
    symbolTables,
    mdSourcePath: 'app/docs/data/layout-components/row.md',
    mdLine: 5,
  });

  // Both imports present.
  assert.match(out, /import \{ House \} from 'lucide-react';/);
  assert.match(out, /import \{ Row \} from '@vaneui\/ui';/);

  // lucide-react must appear before @vaneui/ui.
  const iconsIdx = out.indexOf("from 'lucide-react'");
  const vaneuiIdx = out.indexOf("from '@vaneui/ui'");
  assert.ok(iconsIdx > -1 && vaneuiIdx > -1);
  assert.ok(
    iconsIdx < vaneuiIdx,
    `lucide-react (${iconsIdx}) must appear before @vaneui/ui (${vaneuiIdx})`,
  );

  // React namespace must precede both named imports.
  const reactIdx = out.indexOf("import * as React from 'react'");
  assert.ok(reactIdx > -1);
  assert.ok(reactIdx < iconsIdx);
});

test("2b. a name VaneUI and Lucide both have is VaneUI's component, and the icon has its suffixed name", () => {
  const out = emitWrapper({
    slug: 'menu-icon',
    idx: 0,
    body: '<Menu trigger={<Button><MenuIcon/></Button>}><Link href="/"><LinkIcon/></Link></Menu>',
    identifiers: ['Menu', 'Button', 'MenuIcon', 'Link', 'LinkIcon'],
    symbolTables: loadSymbolTables(),
    mdSourcePath: 'app/docs/data/overlay-components/menu.md',
    mdLine: 1,
  });
  assert.match(out, /import \{ LinkIcon, MenuIcon \} from 'lucide-react';/);
  assert.match(out, /import \{ Button, Link, Menu \} from '@vaneui\/ui';/);
});

test('3. multi-statement body with useState — emitted verbatim, no return wrapper', () => {
  const body =
    'const [n,setN] = useState(0); return <button onClick={() => setN(n+1)}>{n}</button>;';
  const out = emitWrapper({
    slug: 'counter',
    idx: 0,
    body,
    identifiers: ['useState'],
    symbolTables,
    mdSourcePath: 'app/docs/data/basic-components/counter.md',
    mdLine: 1,
  });

  // useState must be imported from 'react' (bucketed before any named import line).
  assert.match(out, /import \{ useState \} from 'react';/);

  // The original body is dropped in verbatim — no `return (` synthesised.
  assert.match(out, /const \[n,setN\] = useState\(0\);/);
  assert.match(out, /return <button onClick=\{\(\) => setN\(n\+1\)\}>\{n\}<\/button>;/);
  // The synthesised "// author must include a return statement" comment must be present.
  assert.match(out, /\/\/ author must include a return statement/);
  // No `return (` synthesised by the emitter (only the author's own `return <button...`).
  assert.ok(
    !/return \(\n/.test(out),
    'should not synthesise a parenthesised return wrapper for multi-statement bodies',
  );
});

test('4. setup block prepending — setup lives inside Demo() body, before return', () => {
  const out = emitWrapper({
    slug: 'foo',
    idx: 0,
    body: '<Foo {...x}/>',
    identifiers: ['Foo'],
    symbolTables,
    mdSourcePath: 'app/docs/data/basic-components/foo.md',
    mdLine: 7,
    setupBody: 'const x = { primary: true };',
  });

  // Setup must appear inside the function, BEFORE `return (`.
  const fnStart = out.indexOf('export default function Demo()');
  const setupIdx = out.indexOf('const x = { primary: true };');
  const returnIdx = out.indexOf('return (');

  assert.ok(fnStart > -1, 'function declaration must be present');
  assert.ok(setupIdx > fnStart, 'setup must appear after function start');
  assert.ok(returnIdx > setupIdx, 'return must appear after setup');

  // Setup must NOT appear at module top level (i.e. before the function).
  assert.ok(
    setupIdx > fnStart,
    `setup line at ${setupIdx} must come after fn start at ${fnStart}`,
  );

  // Body still wrapped in a return.
  assert.match(out, /<Foo \{\.\.\.x\}\/>/);
});

test('5. @vane-source header is the first line', () => {
  const out = emitWrapper({
    slug: 'button',
    idx: 0,
    body: '<Button>x</Button>',
    identifiers: ['Button'],
    symbolTables,
    mdSourcePath: 'app/docs/data/basic-components/button.md',
    mdLine: 42,
  });

  const firstLine = out.split('\n')[0];
  assert.equal(firstLine, '// @vane-source: app/docs/data/basic-components/button.md:42');

  // Second line is the directive.
  const secondLine = out.split('\n')[1];
  assert.equal(secondLine, "'use client';");
});

test('6. empty identifiers — only React namespace import, no named imports', () => {
  const out = emitWrapper({
    slug: 'plain',
    idx: 0,
    body: '<div>plain</div>',
    identifiers: [],
    symbolTables,
    mdSourcePath: 'app/docs/data/misc/plain.md',
    mdLine: 1,
  });

  assert.match(out, /import \* as React from 'react';/);

  // No `import { ... } from '...'` named imports anywhere.
  assert.ok(
    !/import \{[^}]+\} from /.test(out),
    'no named imports should be emitted when there are no resolvable identifiers',
  );

  // Body still wrapped in a return.
  assert.match(out, /return \(\n\s*<div>plain<\/div>\n\s*\);/);
});

test('7. identifier not in any symbol table — dropped silently', () => {
  const out = emitWrapper({
    slug: 'unknown',
    idx: 0,
    body: '<Foo/>',
    identifiers: ['Foo'],
    // Empty tables — Foo is not anywhere.
    symbolTables: {
      '@vaneui/ui': new Set(),
      'lucide-react': new Set(),
      react: new Set(),
    },
    mdSourcePath: 'app/docs/data/misc/unknown.md',
    mdLine: 1,
  });

  // No named import for Foo — but the emitter must NOT throw.
  assert.ok(
    !/import \{[^}]*Foo[^}]*\} from /.test(out),
    'Foo must be silently dropped when not in any symbol table',
  );

  // The body still appears in the wrapper unchanged.
  assert.match(out, /<Foo\/>/);
});

// --- bonus checks called out in the spec ---

test('8. JSX fragment body — wrapped as a single JSX expression', () => {
  const out = emitWrapper({
    slug: 'frag',
    idx: 0,
    body: '<><Button>a</Button><Button>b</Button></>',
    identifiers: ['Button'],
    symbolTables,
    mdSourcePath: 'app/docs/data/misc/frag.md',
    mdLine: 1,
  });

  // Single JSX fragment must trigger the `return (...)` wrap.
  assert.match(out, /return \(\n/);
  assert.ok(
    !/\/\/ author must include a return statement/.test(out),
    'fragment is a single JSX expression — author-return comment must NOT be emitted',
  );
});

test('9. parenthesized JSX expression — wrapped as a single JSX expression', () => {
  const out = emitWrapper({
    slug: 'paren',
    idx: 0,
    body: '(<Button>x</Button>)',
    identifiers: ['Button'],
    symbolTables,
    mdSourcePath: 'app/docs/data/misc/paren.md',
    mdLine: 1,
  });

  assert.match(out, /return \(\n/);
  assert.ok(!/\/\/ author must include a return statement/.test(out));
});

test('10. React identifier itself — never emitted as a named import', () => {
  const out = emitWrapper({
    slug: 'react-ref',
    idx: 0,
    body: '<Button>{React.version}</Button>',
    identifiers: ['Button', 'React'],
    symbolTables: {
      '@vaneui/ui': new Set(['Button']),
      'lucide-react': new Set(),
      react: new Set(['React']),
    },
    mdSourcePath: 'app/docs/data/misc/react-ref.md',
    mdLine: 1,
  });

  // React must NOT be in a named import line.
  assert.ok(
    !/import \{[^}]*React[^}]*\} from 'react'/.test(out),
    'React must never appear as a named import',
  );
  // The unconditional namespace import must still be there.
  assert.match(out, /import \* as React from 'react';/);
});

test('11. identifiers within each bucket are sorted alphabetically', () => {
  const out = emitWrapper({
    slug: 'sorted',
    idx: 0,
    body: '<Row><Button>x</Button><Foo/></Row>',
    identifiers: ['Row', 'Button', 'Foo'],
    symbolTables,
    mdSourcePath: 'app/docs/data/misc/sorted.md',
    mdLine: 1,
  });

  // All three are @vaneui/ui — must appear sorted: Button, Foo, Row.
  assert.match(out, /import \{ Button, Foo, Row \} from '@vaneui\/ui';/);
});

test('12. VaneUI headings come from the demo heading specimens, the body is unchanged', () => {
  const body = '<Card>\n  <PageTitle>Hello</PageTitle>\n  <Title>Sub</Title>\n  <Button>Go</Button>\n</Card>';
  const out = emitWrapper({
    slug: 'headings',
    idx: 0,
    body,
    identifiers: ['Card', 'PageTitle', 'Title', 'Button'],
    symbolTables: {
      '@vaneui/ui': new Set(['Button', 'Card', 'PageTitle', 'SectionTitle', 'Title']),
      'lucide-react': new Set(),
      react: new Set(),
    },
    mdSourcePath: 'app/docs/data/misc/headings.md',
    mdLine: 1,
  });

  assert.equal(DEMO_HEADINGS.module, '../../demoHeadings');
  assert.match(out, /\nimport \{ Button, Card \} from '@vaneui\/ui';\n/);
  assert.match(out, /\nimport \{ PageTitle, Title \} from '\.\.\/\.\.\/demoHeadings';\n/);
  // The specimen import follows the @vaneui/ui one
  assert.ok(out.indexOf("from '@vaneui/ui'") < out.indexOf("from '../../demoHeadings'"));
  assert.ok(out.includes(body.split('\n').map((l) => `    ${l}`).join('\n')), 'fence body must be emitted verbatim');
});

test('13. no demo heading import when the fence uses none', () => {
  const out = emitWrapper({
    slug: 'plain-button',
    idx: 0,
    body: '<Button>x</Button>',
    identifiers: ['Button'],
    symbolTables,
    mdSourcePath: 'app/docs/data/misc/plain-button.md',
    mdLine: 1,
  });
  assert.ok(!out.includes('demoHeadings'));
});

test('14. the demo heading module path resolves from the wrappers directory', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const examplesDir = fileURLToPath(new URL('../../app/docs/.generated/examples/', import.meta.url));
  const file = fileURLToPath(new URL(`${DEMO_HEADINGS.module}.tsx`, `file://${examplesDir}`));
  assert.ok(existsSync(file), `${file} must exist`);
  const source = readFileSync(file, 'utf8');
  for (const name of DEMO_HEADINGS.names) assert.match(source, new RegExp(`export const ${name}\\b`));
});

// ---- @vaneui/charts ------------------------------------------------------------------------------
// A fence that uses a chart of @vaneui/charts imports it from there, on the line after the
// @vaneui/ui import. A name @vaneui/ui exports too stays VaneUI's; a name Lucide has too is the
// chart, and the icon goes by its suffixed name (BarChartIcon, GaugeIcon), as with VaneUI's Menu.
// A fence that uses no chart is written exactly as it was before the charts table existed.

const withCharts = {
  '@vaneui/ui': new Set(['Button', 'Card', 'PageTitle', 'SectionTitle', 'Text', 'Title']),
  '@vaneui/charts': new Set(['BarChart', 'DonutChart', 'LineChart']),
  'lucide-react': new Set(['House', 'BarChart', 'BarChartIcon']),
  react: new Set(['useState', 'Fragment']),
};

test('15. a fence that uses charts imports them from @vaneui/charts, next to its @vaneui/ui import', () => {
  const body = '<Card>\n  <Title>Sales</Title>\n  <BarChart data={sales} x="month" />\n  <DonutChart data={parts}><Text>5</Text></DonutChart>\n  <House />\n</Card>';
  const out = emitWrapper({
    slug: 'chart-colors',
    idx: 0,
    body,
    identifiers: ['BarChart', 'Card', 'DonutChart', 'House', 'Text', 'Title', 'useState'],
    symbolTables: withCharts,
    mdSourcePath: 'app/docs/data/foundations/chart-colors.md',
    mdLine: 9,
    setupBody: 'const [sales] = useState([]);\nconst parts = [];',
  });
  assert.ok(
    out.includes(
      "import * as React from 'react';\n" +
        "import { useState } from 'react';\n" +
        "import { House } from 'lucide-react';\n" +
        "import { Card, Text } from '@vaneui/ui';\n" +
        "import { BarChart, DonutChart } from '@vaneui/charts';\n" +
        "import { Title } from '../../demoHeadings';\n" +
        'export default function Demo() {\n',
    ),
    `the imports in order react, lucide-react, @vaneui/ui, @vaneui/charts, demo headings:\n${out}`,
  );
  assert.ok(!/import \{[^}]*BarChart[^}]*\} from 'lucide-react'/.test(out), 'BarChart is the chart, not the icon');
});

test('16. a fence of charts alone gets the @vaneui/charts import and no other', () => {
  const out = emitWrapper({
    slug: 'chart-colors',
    idx: 1,
    body: '<LineChart data={[{ month: "Jan", sales: 4 }]} x="month" />',
    identifiers: ['LineChart'],
    symbolTables: withCharts,
    mdSourcePath: 'app/docs/data/foundations/chart-colors.md',
    mdLine: 20,
  });
  assert.equal(
    out,
    '// @vane-source: app/docs/data/foundations/chart-colors.md:20\n' +
      "'use client';\n" +
      "import * as React from 'react';\n" +
      "import { LineChart } from '@vaneui/charts';\n" +
      'export default function Demo() {\n' +
      '  return (\n' +
      '    <LineChart data={[{ month: "Jan", sales: 4 }]} x="month" />\n' +
      '  );\n' +
      '}\n',
  );
});

test('17. a name @vaneui/ui and @vaneui/charts both export is VaneUI\'s, a heading among them too', () => {
  const tables = {
    ...withCharts,
    // As if the charts package exported names VaneUI has: a component, a heading, a helper
    '@vaneui/charts': new Set([...withCharts['@vaneui/charts'], 'Card', 'Title', 'Legend']),
    '@vaneui/ui': new Set([...withCharts['@vaneui/ui'], 'Legend']),
  };
  const out = emitWrapper({
    slug: 'shared-names',
    idx: 0,
    body: '<Card><Title>Sales</Title><Legend /><BarChart data={sales} x="month" /></Card>',
    identifiers: ['BarChart', 'Card', 'Legend', 'Title', 'sales'],
    symbolTables: tables,
    mdSourcePath: 'app/docs/data/foundations/shared.md',
    mdLine: 1,
  });
  assert.match(out, /\nimport \{ Card, Legend \} from '@vaneui\/ui';\n/);
  assert.match(out, /\nimport \{ BarChart \} from '@vaneui\/charts';\n/);
  assert.match(out, /\nimport \{ Title \} from '\.\.\/\.\.\/demoHeadings';\n/);
});

test('18. with the installed packages, every chart is imported from @vaneui/charts, also where Lucide has an icon of its name', () => {
  const tables = loadSymbolTables();
  const charts = [...(tables['@vaneui/charts'] ?? [])].sort();
  assert.ok(charts.length >= 13, `the @vaneui/charts table has ${charts.length} names`);
  // Lucide has icons of these names; in a fence they are the charts, and the icons have their suffixed names
  for (const name of ['AreaChart', 'BarChart', 'Gauge', 'LineChart', 'ScatterChart']) {
    assert.ok(charts.includes(name), `${name} is a chart`);
    assert.ok(tables['lucide-react'].has(`${name}Icon`), `Lucide has ${name}Icon`);
  }
  const owned = charts.filter((name) => !tables['@vaneui/ui'].has(name) && !tables.react.has(name));
  const out = emitWrapper({
    slug: 'every-chart',
    idx: 0,
    body: `<>${owned.map((name) => `<${name} />`).join('')}<BarChartIcon /><GaugeIcon /></>`,
    identifiers: [...owned, 'BarChartIcon', 'GaugeIcon'],
    symbolTables: tables,
    mdSourcePath: 'app/docs/data/foundations/every-chart.md',
    mdLine: 1,
  });
  assert.ok(out.includes(`\nimport { ${owned.join(', ')} } from '@vaneui/charts';\n`), out.split('export default')[0]);
  assert.ok(out.includes("\nimport { BarChartIcon, GaugeIcon } from 'lucide-react';\n"), out.split('export default')[0]);
});

test('19. a fence that uses no chart is written exactly as before', () => {
  const setupBody = 'const [open, setOpen] = useState(false);';
  const body = "<Card>\n  <Title>Plan</Title>\n  <Button onClick={() => setOpen(!open)}><House /> {open ? 'Open' : 'Closed'}</Button>\n</Card>";
  const out = emitWrapper({
    slug: 'plan',
    idx: 0,
    body,
    identifiers: extractFreeIdentifiers(`${setupBody}\n${body}`),
    symbolTables: loadSymbolTables(),
    mdSourcePath: 'app/docs/data/misc/plan.md',
    mdLine: 3,
    setupBody,
  });
  assert.equal(
    out,
    [
      '// @vane-source: app/docs/data/misc/plan.md:3',
      "'use client';",
      "import * as React from 'react';",
      "import { useState } from 'react';",
      "import { House } from 'lucide-react';",
      "import { Button, Card } from '@vaneui/ui';",
      "import { Title } from '../../demoHeadings';",
      'export default function Demo() {',
      '  // --- setup (from MD file) ---',
      '  const [open, setOpen] = useState(false);',
      '  // --- end setup ---',
      '  return (',
      '    <Card>',
      '      <Title>Plan</Title>',
      "      <Button onClick={() => setOpen(!open)}><House /> {open ? 'Open' : 'Closed'}</Button>",
      '    </Card>',
      '  );',
      '}',
      '',
    ].join('\n'),
  );
});

test('20. every fence of the docs that uses no chart gets the wrapper it got without the charts table', async () => {
  const { findPageFiles, expandPage } = await import('../lib/doc-pages.mjs');
  const { extractFences } = await import('../lib/extract-fences.mjs');
  const { readFileSync } = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const repo = fileURLToPath(new URL('../..', import.meta.url));
  const data = path.join(repo, 'app', 'docs', 'data');

  const tables = loadSymbolTables();
  // The tables as the build had them before @vaneui/charts: VaneUI, Lucide and React
  const before = { '@vaneui/ui': tables['@vaneui/ui'], 'lucide-react': tables['lucide-react'], react: tables.react };
  const charts = tables['@vaneui/charts'] ?? new Set();
  const isChart = (name) => charts.has(name) && !tables['@vaneui/ui'].has(name) && !tables.react.has(name);

  let compared = 0;
  const changed = [];
  for (const file of await findPageFiles(data)) {
    const { source } = expandPage(readFileSync(file, 'utf8'), file, data);
    const { setup, fences } = extractFences(source);
    fences.filter((fence) => fence.kind !== 'inline').forEach((fence, idx) => {
      const identifiers = extractFreeIdentifiers(setup ? `${setup}\n${fence.body}` : fence.body);
      const opts = { slug: 'x', idx, body: fence.body, identifiers, mdSourcePath: path.relative(repo, file), mdLine: 1, setupBody: setup };
      const now = emitWrapper({ ...opts, symbolTables: tables });
      const used = identifiers.filter(isChart);
      if (used.length) {
        // A chart page: its charts come from @vaneui/charts
        if (!now.includes(`import { ${used.join(', ')} } from '@vaneui/charts';`)) changed.push(`${path.relative(data, file)} #${idx}: no @vaneui/charts import`);
        return;
      }
      compared += 1;
      if (now !== emitWrapper({ ...opts, symbolTables: before })) changed.push(`${path.relative(data, file)} #${idx} (${fence.id})`);
    });
  }
  assert.ok(compared >= 600, `only ${compared} fences compared`);
  assert.deepEqual(changed, [], 'wrappers that changed');
});
