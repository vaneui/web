// The examples build (scripts/build-examples.mjs, and check-examples.mjs around it) run as
// `npm run build:examples` and `npm run check:examples` run them, on docs pages written here: each
// test copies the scripts into a temporary repository whose app/docs/data holds its fixture pages
// (scripts/lib, lib, node_modules and app/docs/demoHeadings.tsx are links to this repository's),
// runs them with node and reads what they wrote to app/docs/.generated/examples and printed.
//
// A `tsx preview` fence (or `jsx preview`) is a live example shown without its code, for the
// pictures on the Foundations pages. It gets a wrapper like a `demo` fence, so it is type-checked
// (check-examples runs tsc over everything in app/docs/.generated) and loads in its page's module.
// The page side (the specimen box without code) is checked in lib/docs/__tests__/previewFence.test.ts.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../..', import.meta.url));
const OUT = path.join('app', 'docs', '.generated', 'examples');

/** @type {string[]} the temporary repositories */
const roots = [];
/** @type {string[]} links into this repository, removed one by one before the trees, so nothing follows them */
const links = [];
after(() => {
  for (const link of links) fs.unlinkSync(link);
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

/**
 * A repository with the build script, links to the code and packages it loads, and `pages`
 * (paths under app/docs/data, each to its lines) as its docs data.
 *
 * @param {Record<string, string[]>} pages
 */
function repoWith(pages) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'build-examples-')));
  roots.push(root);
  fs.mkdirSync(path.join(root, 'scripts'));
  fs.mkdirSync(path.join(root, 'app', 'docs'), { recursive: true });
  // The script finds the repository root from its own path, so it is a copy, not a link
  fs.copyFileSync(path.join(REPO, 'scripts', 'build-examples.mjs'), path.join(root, 'scripts', 'build-examples.mjs'));
  for (const dir of ['scripts/lib', 'lib', 'node_modules', 'app/docs/demoHeadings.tsx']) {
    const link = path.join(root, dir);
    fs.symlinkSync(path.join(REPO, dir), link, dir.endsWith('.tsx') ? 'file' : 'junction');
    links.push(link);
  }
  for (const [file, lines] of Object.entries(pages)) {
    const abs = path.join(root, 'app', 'docs', 'data', file);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, lines.join('\n'));
  }
  return root;
}

/** Run `script` in `root` as its npm script does, from the repository root */
function run(root, script = 'build-examples.mjs') {
  const result = spawnSync(process.execPath, [`scripts/${script}`], { cwd: root, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` };
}

/** Run the build in `root` as `npm run build:examples` does */
const build = (root) => run(root);

/** A generated file of `root`, or null when the build did not write it */
function generated(root, file) {
  const abs = path.join(root, OUT, file);
  return fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
}

test('a preview fence gets a wrapper and a place in its page\'s module, like a demo fence', () => {
  const root = repoWith({
    '_partials/swatch.md': [
      '## Swatches',
      '',
      '```tsx preview id="shared"',
      '<Badge success>Shared swatch</Badge>',
      '```',
    ],
    'foundations/palette.md': [
      '---',
      'title: Palette',
      '---',
      '',
      '```tsx preview id="swatches"',
      '<Row>',
      '  <Badge success>Passes</Badge>',
      '</Row>',
      '```',
      '',
      '```tsx demo',
      '<Button>Demo</Button>',
      '```',
      '',
      '```jsx preview',
      '<Badge>Jsx swatch</Badge>',
      '```',
      '',
      '- A step',
      '',
      '  ```tsx preview',
      '  <Badge>Listed swatch</Badge>',
      '  ```',
      '',
      '{% include "../_partials/swatch.md" %}',
      '',
    ],
    // A page whose live examples are all previews, as a Foundations page can be
    'foundations/scale.md': [
      '## Scale',
      '',
      '```tsx preview',
      '<Text xs>Extra small</Text>',
      '```',
      '',
    ],
  });
  const { status, output } = build(root);
  assert.equal(status, 0, output);

  // Keyed `<page>-<id>`: the explicit id, else the running index previews share with demos and hide fences
  const wrappers = {
    'palette-swatches': ['app/docs/data/foundations/palette.md:5', '  <Badge success>Passes</Badge>'],
    'palette-1': ['app/docs/data/foundations/palette.md:11', '<Button>Demo</Button>'],
    'palette-2': ['app/docs/data/foundations/palette.md:15', '<Badge>Jsx swatch</Badge>'],
    'palette-3': ['app/docs/data/foundations/palette.md:21', '<Badge>Listed swatch</Badge>'],
    // A fence from an included file points at the file that holds it
    'palette-shared': ['app/docs/data/_partials/swatch.md:3', '<Badge success>Shared swatch</Badge>'],
    'scale-0': ['app/docs/data/foundations/scale.md:3', '<Text xs>Extra small</Text>'],
  };
  for (const [key, [source, line]] of Object.entries(wrappers)) {
    const wrapper = generated(root, `${key}.tsx`);
    assert.ok(wrapper, `no wrapper ${key}.tsx: ${output}`);
    assert.ok(wrapper.startsWith(`// @vane-source: ${source}\n`), `${key}.tsx: ${wrapper.split('\n')[0]}`);
    assert.ok(wrapper.includes(line), `${key}.tsx renders the fence body`);
  }

  // Each page's module renders its previews by key, and the registry loads both pages' modules
  const palette = generated(root, '_pages/palette.tsx') ?? '';
  for (const key of ['palette-swatches', 'palette-1', 'palette-2', 'palette-3', 'palette-shared']) {
    assert.ok(palette.includes(`"${key}"`), `_pages/palette.tsx has no ${key}`);
  }
  assert.ok((generated(root, '_pages/scale.tsx') ?? '').includes('"scale-0"'), 'a page of previews alone gets a module');
  const registry = generated(root, 'registry.ts') ?? '';
  assert.match(registry, /"palette": dynamic\(/);
  assert.match(registry, /"scale": dynamic\(/);
});

test('a preview fence inside a blockquote fails the build, naming the page line', () => {
  const root = repoWith({
    'foundations/contrast.md': [
      '## Do and do not',
      '',
      '> ```tsx preview',
      '> <Badge>Quoted</Badge>',
      '> ```',
      '',
    ],
  });
  const { status, output } = build(root);
  assert.notEqual(status, 0, 'the build passed');
  assert.match(output, /app\/docs\/data\/foundations\/contrast\.md:3: a `tsx preview` fence is inside a blockquote\./);
});

test('a preview fence with the wrapper key of another fence fails the build, naming both', () => {
  const root = repoWith({
    'foundations/palette.md': [
      '```tsx demo id="swatch"',
      '<Button>Demo</Button>',
      '```',
      '',
      '```tsx preview id="swatch"',
      '<Badge>Preview</Badge>',
      '```',
      '',
    ],
  });
  const { status, output } = build(root);
  assert.notEqual(status, 0, 'the build passed');
  assert.match(output, /"palette-swatch"/);
  assert.match(output, /app\/docs\/data\/foundations\/palette\.md:1\b.*app\/docs\/data\/foundations\/palette\.md:5\b/);
});

test('a type error in a preview fence fails check:examples, pointing at the fence in the page', () => {
  const root = repoWith({
    'foundations/palette.md': [
      '## Palette',
      '',
      '```tsx demo',
      '<Badge success>Fine</Badge>',
      '```',
      '',
      '```tsx preview id="swatch"',
      '<Badge success notAVaneUIProp={42}>Swatch</Badge>',
      '```',
      '',
    ],
  });
  // check-examples builds the wrappers and runs tsc over them with the examples config, from the root
  for (const file of ['scripts/check-examples.mjs', 'tsconfig.json', 'tsconfig.examples.json']) {
    fs.copyFileSync(path.join(REPO, file), path.join(root, file));
  }
  const { status, output } = run(root, 'check-examples.mjs');
  assert.notEqual(status, 0, `check:examples passed: ${output}`);
  // tsc's diagnostic is mapped back to the fence's opening line in the Markdown
  assert.match(output, /app\/docs\/data\/foundations\/palette\.md:7:\d+.*notAVaneUIProp/);
});
