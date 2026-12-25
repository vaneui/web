// The names a playground snippet can use without an import: VaneUI, every Lucide icon, and the names
// of the icon set the playground had before, which saved and shared snippets hold. Run with:
//   npx tsx --test lib/playground/__tests__/scope.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as lucide from 'lucide-react';
import * as ui from '@vaneui/ui';
import { compile } from '../../../app/playground/compile';
import { STARTER_CODE } from '../../../app/playground/starter';

/** The markup of a snippet, compiled as the playground compiles it */
function run(code: string): string {
  const result = compile(code);
  assert.ok(result.ok, result.ok ? '' : result.error);
  return renderToStaticMarkup(createElement(result.Component));
}

/** The names of `names` that do not draw an <svg> on their own in a snippet */
const missing = (names: string[]) => names.filter((name) => {
  try {
    return !/^<svg\b.*<\/svg>$/s.test(run(`return <${name} size={16} />;`));
  } catch {
    return true;
  }
});

// Every icon under its current name, next to VaneUI's names and those JavaScript has
const CURRENT = [...new Set(Object.values(lucide as unknown as Record<string, { displayName?: string }>)
  .map((icon) => icon?.displayName))].filter((name): name is string => !!name && name in lucide && !(name in ui) && name !== 'Infinity');

test('every lucide-react icon is in scope', () => {
  assert.ok(CURRENT.length > 1500, `${CURRENT.length} icons`);
  // One snippet for all of them: a snippet each takes minutes
  const html = run(`return <>{[${CURRENT.join(', ')}].map((Icon, i) => <Icon key={i} />)}</>;`);
  assert.equal(html.match(/<svg\b/g)?.length, CURRENT.length);
  assert.deepEqual(missing(['House', 'MenuIcon', 'LinkIcon', 'InfinityIcon']), []);
});

// Names of the icon set before that Lucide keeps as old names, and the one company mark on the site
const SAVED = `AlertCircle AlertOctagon AlertTriangle AlignCenter AlignJustify AlignLeft AlignRight
  ArrowDownCircle ArrowLeftCircle ArrowRightCircle ArrowUpCircle BarChart BarChart2 Bold CheckCircle
  CheckSquare Columns DivideCircle DivideSquare DownloadCloud Edit Edit2 Edit3 Filter Frown GitCommit
  Grid HelpCircle Home Layout Link2 Meh MinusCircle MinusSquare MoreHorizontal MoreVertical Music
  Navigation2 PauseCircle PieChart PlayCircle PlusCircle PlusSquare Sidebar Sliders Smile StopCircle
  Trash2 Unlock UploadCloud XCircle XOctagon XSquare GitHub`.split(/\s+/);

test('a snippet saved with a name of the icon set before still draws its icon', () => {
  assert.deepEqual(missing(SAVED), []);
});

test('a name VaneUI or JavaScript has keeps its meaning next to the icons', () => {
  assert.equal(run('return <Link href="/docs">Docs</Link>;').match(/^<a\b[^>]*href="\/docs"/)?.length, 1);
  assert.match(run('return <Badge>New</Badge>;'), /vane-badge/);
  // Lucide has an Infinity icon
  assert.equal(run('return <>{Math.min(Infinity, 3)}</>;'), '3');
});

test("the starter's comment names lucide-react", () => {
  assert.match(STARTER_CODE, /lucide-react/);
  assert.doesNotMatch(STARTER_CODE, /feather/i);
});
