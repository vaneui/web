// The icons of the blocks: imported from lucide-react, never drawn by hand, and the same icon for the
// same idea in every block. Run with:
//   npx tsx --test lib/blocks/__tests__/icons.test.ts

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import ts from 'typescript';
import { flattenBlock } from '../flatten';
import { BLOCKS } from '../../../app/blocks/blocks';
import { currentName, handDrawnIcons, iconImports, importName, parse } from '../../__tests__/lucideIcons';

const LIBRARY = resolve(__dirname, '../../../app/blocks/library');

/**
 * Small drawings that are not interface icons and stay drawn: "file name-of-the-function-or-const",
 * or the name alone for one that any block may draw. Everything else comes from lucide-react.
 */
const STAYS_DRAWN: Record<string, string> = {
  // Lucide has no company marks, and an icon that only looks like one (X for the company X) is wrong
  GoogleIcon: 'company mark',
  GithubIcon: 'company mark',
  XMark: 'company mark',
  LinkedInMark: 'company mark',
  YouTubeMark: 'company mark',
  '_shared.tsx Logo': "the sample product's logo",
  'sign-in.tsx Logo': "the sample product's logo",
  'checkout.tsx StoreLogo': "the sample shop's logo",
  'details-panel.tsx DetailsPanel': "a made-up customer's logo",
  'record-header.tsx HalcyonMark': "a made-up customer's logo",
  'testimonial.tsx HalcyonLogo': "a made-up customer's logo",
  'logo-cloud.tsx logos': "made-up customers' logos",
  'logo-cloud.tsx CompanyLogo': "made-up customers' logos",
  'how-it-works.tsx Source': 'a square with the first letter of an integration',
  'integration-card.tsx Mark': 'a square with the first letter of an integration',
};

test('no block draws an interface icon by hand', () => {
  const drawn: string[] = [];
  for (const file of readdirSync(LIBRARY)) {
    const owners = new Map<string, number>();
    for (const { owner, line } of handDrawnIcons(parse(file, readFileSync(join(LIBRARY, file), 'utf8')))) {
      if (!STAYS_DRAWN[owner] && !STAYS_DRAWN[`${file} ${owner}`] && !owners.has(owner)) owners.set(owner, line);
    }
    owners.forEach((line, owner) => drawn.push(`${file}:${line} ${owner}`));
  }
  assert.equal(drawn.length, 0, `${drawn.length} drawings to replace with lucide-react icons:\n${drawn.join('\n')}`);
});

/** The one file each block page offers to copy, made here from the library, so it is never stale */
const copies = BLOCKS.map(({ slug }) => ({ slug, source: parse(`${slug}.tsx`, flattenBlock(join(LIBRARY, `${slug}.tsx`))) }));

/** Whether an identifier refers to a variable (not a property, attribute or import of that name) */
function isReference(node: ts.Identifier): boolean {
  const p = node.parent;
  return !(ts.isImportSpecifier(p) || ts.isJsxAttribute(p)
    || ((ts.isPropertyAccessExpression(p) || ts.isPropertyAssignment(p) || ts.isPropertySignature(p)) && p.name === node));
}

test('a copied file imports its icons once, by their current names, and uses each one', () => {
  const wrong: string[] = [];
  let withIcons = 0;
  for (const { slug, source } of copies) {
    const imports = iconImports(source);
    if (!imports.length) continue;
    withIcons++;
    if (imports.length > 1) wrong.push(`${slug}: ${imports.length} imports from lucide-react`);
    const references = new Set<string>();
    const visit = (node: ts.Node) => {
      if (ts.isIdentifier(node) && isReference(node)) references.add(node.text);
      ts.forEachChild(node, visit);
    };
    visit(source);
    for (const { from, names, whole } of imports) {
      if (from !== 'lucide-react' || whole) wrong.push(`${slug}: import the icons by name from "lucide-react"`);
      for (const { name, local } of names) {
        const current = currentName(name);
        // `Menu` would collide with VaneUI's Menu, so it is MenuIcon, which needs no `as`
        if (!current) wrong.push(`${slug}: lucide-react has no icon ${name}`);
        else if (name !== importName(current)) wrong.push(`${slug}: ${name} is ${importName(current)}`);
        if (local !== name) wrong.push(`${slug}: ${name} as ${local}`);
        if (!references.has(local)) wrong.push(`${slug}: ${name} is not used`);
      }
    }
  }
  assert.deepEqual(wrong, []);
  // 134 of the 174 copies held an icon drawn by hand
  assert.ok(withIcons > BLOCKS.length / 2, `${withIcons} of ${BLOCKS.length} copies import icons from lucide-react`);
});

/**
 * What the icons of a copied file stand for: `{ label: "Reports", icon: X }` in data, an icon-only
 * control's `aria-label`, and the text right next to an icon.
 */
function ideas(source: ts.SourceFile): { idea: string; icon: string }[] {
  const icons = new Set(iconImports(source).flatMap(i => i.names.map(n => n.local)));
  const declared = new Map<string, ts.Node>();
  const collect = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) declared.set(node.name.text, node.initializer);
    if (ts.isFunctionDeclaration(node) && node.name) declared.set(node.name.text, node);
    ts.forEachChild(node, collect);
  };
  collect(source);

  const property = (object: ts.ObjectLiteralExpression, ...names: string[]) => names
    .map(name => object.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && p.name.getText() === name))
    .find(p => p)?.initializer;
  /** The one icon a node draws, followed through the file's own components (`CopyIcon`) and maps (`icons.home`) */
  const iconOf = (node: ts.Node, seen: ts.Node[] = []): string | undefined => {
    const found = new Set<string>();
    const visit = (n: ts.Node) => {
      if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression)) {
        const map = declared.get(n.expression.text);
        const value = map && ts.isObjectLiteralExpression(map) ? property(map, n.name.text) : undefined;
        const icon = value && iconOf(value, seen);
        if (icon) found.add(icon);
        return;
      }
      if (ts.isIdentifier(n) && isReference(n)) {
        const own = declared.get(n.text);
        if (icons.has(n.text)) found.add(n.text);
        else if (own && /^[A-Z]/.test(n.text) && !seen.includes(own)) {
          const icon = iconOf(own, [...seen, own]);
          if (icon) found.add(icon);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(node);
    return found.size === 1 ? [...found][0] : undefined;
  };

  const out: { idea: string; icon: string }[] = [];
  const add = (text: string, icon: string | undefined) => {
    // "Notifications, 3 unread" is the Notifications button
    const idea = text.split(',')[0].replace(/\s+/g, ' ').trim().toLowerCase();
    if (icon && /^[a-z]/.test(idea)) out.push({ idea, icon });
  };
  const visit = (node: ts.Node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const icon = property(node, 'icon');
      const label = property(node, 'label', 'name', 'title');
      if (icon && label && ts.isStringLiteral(label)) add(label.text, iconOf(icon));
    }
    if (ts.isJsxElement(node)) {
      const children = node.children.filter(c => c.getText().trim() && c.getText().trim() !== '{" "}');
      const text = children.filter(ts.isJsxText).map(c => c.text).join(' ');
      const drawn = children.filter(c => !ts.isJsxText(c));
      const label = node.openingElement.attributes.properties
        .find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === 'aria-label')?.initializer;
      // An element that holds text of its own next to its icon is not the icon
      const iconOnly = drawn.length === 1 && !/>[^<>{}]*\w[^<>{}]*</.test(drawn[0].getText());
      if (iconOnly && text.trim()) add(text, iconOf(drawn[0]));
      else if (iconOnly && label && ts.isStringLiteral(label)) add(label.text, iconOf(drawn[0]));
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return out;
}

// Ideas that have one plain picture, so a near miss does not pass for it
const PICTURE: Record<string, RegExp> = {
  home: /^House$/,
  invoices: /^Receipt/,
  inbox: /^Inbox$/,
  notifications: /^Bell/,
  settings: /^(Settings|Cog)$/,
  search: /^Search$/,
  'open navigation': /^MenuIcon$/,
  'sign out': /^LogOut$/,
  'attach a file': /^Paperclip$/,
  'copy the answer': /^Copy$/,
  'new report': /^Plus$/,
  export: /^Download$/,
  'revenue notes feed': /^Rss$/,
};

test('the same idea has the same icon in every block, and the one that shows it', () => {
  const byIdea = new Map<string, Map<string, string[]>>();
  for (const { slug, source } of copies) {
    for (const { idea, icon } of ideas(source)) {
      const used = byIdea.get(idea) ?? new Map<string, string[]>();
      byIdea.set(idea, used.set(icon, [...used.get(icon) ?? [], slug]));
    }
  }
  const wrong: string[] = [];
  for (const [idea, used] of byIdea) {
    if (used.size > 1) wrong.push(`"${idea}": ${[...used].map(([icon, slugs]) => `${icon} in ${slugs[0]}`).join(', ')}`);
  }
  for (const [idea, picture] of Object.entries(PICTURE)) {
    const used = [...byIdea.get(idea)?.keys() ?? []];
    if (!used.length || !used.every(icon => picture.test(icon))) wrong.push(`"${idea}": ${used.join(', ') || 'no lucide-react icon'}, not ${picture}`);
  }
  assert.deepEqual(wrong, []);
});
