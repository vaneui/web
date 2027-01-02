import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { directParts, flattenBlock } from '../flatten';
import { SITE_URL } from '../../seo/structuredData';
import { BLOCKS, BLOCK_KIND_SLUGS, usedIn } from '../../../app/blocks/blocks';

function library(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'blocks-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}

const SHARED = `import type { ReactNode } from "react";
import { Row } from "@vaneui/ui";

// One accent hue
export const ACCENT = "var(--seed-accent)";
export const tint = (pct: number) => \`color-mix(in oklab, \${ACCENT} \${pct}%, transparent)\`;

/** Not used by the test blocks */
export function Logo() {
  return <Row>Logo</Row>;
}

export function Svg({ children }: { children: ReactNode }) {
  return <svg aria-hidden="true">{children}</svg>;
}
`;

test('a card keeps only the shared helpers it uses, with their imports', () => {
  const dir = library({
    '_shared.tsx': SHARED,
    'card.tsx': `import { Card, Text } from "@vaneui/ui";
import { tint } from "./_shared";

export function MyCard() {
  return <Card style={{ background: tint(10) }}><Text>Hi</Text></Card>;
}
`,
  });
  const out = flattenBlock(join(dir, 'card.tsx'));
  assert.match(out, /^import \{ Card, Text \} from "@vaneui\/ui";\n\n/);
  // tint needs ACCENT, which comes along; Logo, Svg and their imports stay out
  assert.match(out, /\/\/ One accent hue\nconst ACCENT = /);
  assert.match(out, /const tint = /);
  assert.doesNotMatch(out, /Logo|Svg|ReactNode|Row/);
  assert.doesNotMatch(out, /\.\/_shared/);
  assert.match(out, /export function MyCard\(\)/);
});

test('a block that declares a name of its own keeps it, and the shared one stays out', () => {
  const dir = library({
    '_shared.tsx': SHARED,
    'card.tsx': `import { Card } from "@vaneui/ui";
import { tint } from "./_shared";

function Logo() {
  return <svg aria-hidden="true" />;
}

export function MyCard() {
  return <Card style={{ background: tint(10) }}><Logo /></Card>;
}
`,
  });
  const out = flattenBlock(join(dir, 'card.tsx'));
  assert.equal(out.match(/function Logo\(\)/g)?.length, 1);
  assert.match(out, /return <svg aria-hidden="true" \/>;/);
  assert.doesNotMatch(out, /Row/);
});

test('the copy starts with "use client" when the block or a part of it needs it, and the library file stays as it is', () => {
  const part = `import { Button } from "@vaneui/ui";
import { tint } from "./_shared";

const save = () => {};

export function Part() {
  return <Button onClick={save} style={{ background: tint(10) }}>Save</Button>;
}
`;
  const dir = library({
    '_shared.tsx': SHARED,
    'part.tsx': part,
    'page.tsx': `import { Card } from "@vaneui/ui";\nimport { Part } from "./part";\n\nexport function Page() {\n  return <Card><Part /></Card>;\n}\n`,
    'plain.tsx': `import { Card } from "@vaneui/ui";\nimport { tint } from "./_shared";\n\nexport function Plain() {\n  return <Card style={{ background: tint(10) }}>onClick=</Card>;\n}\n`,
  });
  // The handler is in a part, below a shared helper: the line still comes before every import
  assert.match(flattenBlock(join(dir, 'page.tsx')), /^"use client";\n\nimport \{ Button, Card \} from "@vaneui\/ui";\n/);
  assert.match(flattenBlock(join(dir, 'part.tsx')), /^"use client";\n\nimport /);
  assert.match(flattenBlock(join(dir, 'plain.tsx')), /^import \{ Card \} from "@vaneui\/ui";\n/);
  assert.equal(readFileSync(join(dir, 'part.tsx'), 'utf8'), part);
});

const ICON_SHARED = `import { Row } from "@vaneui/ui";
import { ArrowRight, LinkIcon, Mail } from "lucide-react";

export const NextRow = () => <Row>Next <ArrowRight size={16} /></Row>;
export const MailRow = () => <Row>Mail <Mail size={16} /> <LinkIcon size={16} /></Row>;
`;

test('the icons of a page and its parts are one import, with only the icons the file uses', () => {
  const dir = library({
    '_shared.tsx': ICON_SHARED,
    'part-a.tsx': `import { Card } from "@vaneui/ui";
import { Search, Bell } from "lucide-react";
import { NextRow } from "./_shared";

const nav = [{ label: "Search", icon: Search }, { label: "Alerts", icon: Bell }];

export function PartA() {
  return <Card>{nav.map(item => <item.icon key={item.label} size={18} />)}<NextRow /></Card>;
}
`,
    'page.tsx': `import { Menu } from "@vaneui/ui";
import { Bell, MenuIcon } from "lucide-react";
import { PartA } from "./part-a";

export default function Page() {
  return <><Menu trigger={<MenuIcon size={16} />}><Bell size={16} /></Menu><PartA /></>;
}
`,
  });
  const out = flattenBlock(join(dir, 'page.tsx'));
  assert.deepEqual(out.match(/^import .*lucide-react.*$/gm), ['import { ArrowRight, Bell, MenuIcon, Search } from "lucide-react";']);
  assert.match(out, /^import \{ Card, Menu, Row \} from "@vaneui\/ui";$/m);
});

test('an icon that only a shared helper imports stays out when the block has its own part of that name', () => {
  const dir = library({
    '_shared.tsx': ICON_SHARED,
    'card.tsx': `import { Card } from "@vaneui/ui";
import { NextRow } from "./_shared";

const Mail = () => <p>One new message</p>;

export function MyCard() {
  return <Card><Mail /><NextRow /></Card>;
}
`,
  });
  const out = flattenBlock(join(dir, 'card.tsx'));
  // `import { Mail }` next to `const Mail` does not compile
  assert.deepEqual(out.match(/^import .*lucide-react.*$/gm), ['import { ArrowRight } from "lucide-react";']);
  assert.match(out, /^const Mail = /m);
});

test('a page inlines its parts without their exports and merges the imports', () => {
  const dir = library({
    '_shared.tsx': SHARED,
    'part-a.tsx': `import { Card, Text } from "@vaneui/ui";
import { Svg } from "./_shared";

export function PartA() {
  return <Card><Svg><path /></Svg><Text>A</Text></Card>;
}
`,
    'part-b.tsx': `import type { ReactNode } from "react";
import { Card } from "@vaneui/ui";

export function PartB({ children }: { children?: ReactNode }) {
  return <Card>{children}</Card>;
}
`,
    'page.tsx': `import { Grid2 } from "@vaneui/ui";
import { PartA } from "./part-a";
import { PartB } from "./part-b";

export function Page() {
  return <Grid2><PartA /><PartB /></Grid2>;
}
`,
  });
  const out = flattenBlock(join(dir, 'page.tsx'));
  assert.match(out, /^import type \{ ReactNode \} from "react";\nimport \{ Card, Grid2, Text \} from "@vaneui\/ui";\n\n/);
  assert.match(out, /\nfunction PartA\(\)/);
  assert.match(out, /\nfunction PartB\(/);
  assert.match(out, /\nexport function Page\(\)/);
  // Shared helpers come first, then the parts, then the page
  assert.ok(out.indexOf('function Svg') < out.indexOf('function PartA'));
  assert.ok(out.indexOf('function PartB') < out.indexOf('export function Page'));
  assert.deepEqual(directParts(join(dir, 'page.tsx')), ['part-a', 'part-b']);
});

test('two parts that declare the same name fail with both files named', () => {
  const dir = library({
    'a.tsx': `import { Card } from "@vaneui/ui";\nconst data = [1];\nexport function A() { return <Card>{data}</Card>; }\n`,
    'b.tsx': `import { Card } from "@vaneui/ui";\nconst data = [2];\nexport function B() { return <Card>{data}</Card>; }\n`,
    'page.tsx': `import { A } from "./a";\nimport { B } from "./b";\nexport function Page() { return <><A /><B /></>; }\n`,
  });
  assert.throws(() => flattenBlock(join(dir, 'page.tsx')), /"data" is declared in both a\.tsx and b\.tsx/);
});

test('a picture of this site has its full address in the copy, and nothing else that holds /images/ changes', () => {
  const dir = library({
    '_shared.tsx': `export const face = (name: string) => \`/images/avatars/\${name}.svg\`;\n`,
    'card.tsx': `import { Avatar, Card, Img, Text } from "@vaneui/ui";
import { face } from "./_shared";

const post = { cover: "/images/blog/cohorts.svg", badge: \`/images/blog/new.svg\` };
const cdn = "https://cdn.example.com";
const others = ["https://cdn.example.com/images/a.png", "/assets/images/b.png", \`\${cdn}/images/c.png\`, "${SITE_URL}/images/d.png"];

export function MyCard() {
  return (
    <Card style={{ backgroundImage: "url(/images/blog/paper.webp)" }}>
      <Img src="/images/blog/hero.webp" alt="" />
      <Avatar src={face("ana")} name="Ana" />
      {[post.cover, post.badge, ...others].map((src) => <Img key={src} src={src} alt="" />)}
      <Text>Put your own pictures in /images/ first</Text>
    </Card>
  );
}
`,
  });
  const out = flattenBlock(join(dir, 'card.tsx'));
  for (const full of [
    `face = (name: string) => \`${SITE_URL}/images/avatars/\${name}.svg\``,
    `cover: "${SITE_URL}/images/blog/cohorts.svg"`,
    `badge: \`${SITE_URL}/images/blog/new.svg\``,
    `"url(${SITE_URL}/images/blog/paper.webp)"`,
    `<Img src="${SITE_URL}/images/blog/hero.webp" alt="" />`,
    // As they were
    `["https://cdn.example.com/images/a.png", "/assets/images/b.png", \`\${cdn}/images/c.png\`, "${SITE_URL}/images/d.png"]`,
    '<Text>Put your own pictures in /images/ first</Text>',
  ]) assert.ok(out.includes(full), `the copy has no ${full}\n\n${out}`);
});

const ROOT = resolve(__dirname, '../../..');

test('every block in the gallery flattens, and its listed parts match its imports', () => {
  for (const block of BLOCKS) {
    const file = join(ROOT, 'app/blocks/library', `${block.slug}.tsx`);
    assert.ok(existsSync(file), `${block.slug}.tsx is missing`);
    assert.deepEqual(directParts(file), block.parts ?? [], `${block.slug}: parts`);
    const out = flattenBlock(file);
    assert.doesNotMatch(out, /from "\.\//, `${block.slug}: a local import is left`);
    // The copy is the block's own export, once
    const own = readFileSync(file, 'utf8').match(/export function (\w+)/)?.[1];
    assert.ok(own && out.includes(`export function ${own}`), `${block.slug}: export`);
  }
});

test('every library file is a block or a shared module, and parts point at blocks', () => {
  const slugs = new Set(BLOCKS.map(b => b.slug));
  for (const name of readdirSync(join(ROOT, 'app/blocks/library'))) {
    const slug = name.replace(/\.tsx?$/, '');
    assert.ok(slug.startsWith('_') || slugs.has(slug), `${name} is not in blocks.ts`);
  }
  for (const block of BLOCKS) {
    for (const part of block.parts ?? []) assert.ok(slugs.has(part), `${block.slug}: unknown part ${part}`);
  }
  // A card is never built from other blocks, and every card a section or page uses links back
  for (const block of BLOCKS.filter(b => b.kind === 'card')) assert.deepEqual(block.parts ?? [], [], block.slug);
  assert.ok(usedIn('stat-trend').some(b => b.slug === 'stat-cards'));
});

test('no block takes the URL of a kind index page', () => {
  for (const slug of Object.values(BLOCK_KIND_SLUGS)) {
    assert.ok(!BLOCKS.some(b => b.slug === slug), slug);
  }
});
