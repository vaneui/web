import { Prism } from 'prism-react-renderer';

/* Prism reads tags only three braces deep, and none right after another in TSX. Rebuilt deeper, once, on import. */
const DEPTH = 8;

const SPACE = /(?:\s|\/\/.*(?!.)|\/\*(?:[^*]|\*(?!\/))\*\/)/.source;
let braces = /\{[^{}]*\}/.source;
for (let i = 1; i < DEPTH; i++) braces = `\\{(?:${braces}|[^{}])*\\}`;
const BRACES = `(?:${braces})`;
const SPREAD = /(?:\{<S>*\.{3}(?:[^{}]|<BRACES>)*\})/.source;

const fill = (source: string) => source
  .replace(/<SPREAD>/g, () => SPREAD)
  .replace(/<S>/g, () => SPACE)
  .replace(/<BRACES>/g, () => BRACES);

const TAG = fill(/<\/?(?:[\w.:-]+(?:<S>+(?:[\w.:$-]+(?:=(?:"(?:\\[\s\S]|[^\\"])*"|'(?:\\[\s\S]|[^\\'])*'|[^\s{'"/>=]+|<BRACES>))?|<SPREAD>))*<S>*\/?)?>/.source);

type Rule = { pattern?: RegExp; lookbehind?: boolean; inside?: Record<string, Rule> };

function deepen(tag: Rule | undefined, pattern: RegExp) {
  // Leave the grammar alone if a Prism update reshapes it
  if (!tag?.pattern || !tag.inside?.script?.pattern || !tag.inside?.spread?.pattern) return;
  tag.pattern = pattern;
  tag.inside.script.pattern = RegExp(fill(/=<BRACES>/.source));
  tag.inside.spread.pattern = RegExp(fill(/<SPREAD>/.source));
}

const languages = Prism.languages as unknown as Record<string, Record<string, Rule> | undefined>;
deepen(languages.jsx?.tag, RegExp(TAG));
// A TSX tag must follow a character, which the tag before may have taken; a lookbehind sees it all the same.
let afterToken = '';
try {
  RegExp('(?<=a)');
  afterToken = '|(?<=[^\\w$])(?=<)';
} catch {
  // No lookbehind support: keep Prism's own rule
}
deepen(languages.tsx?.tag, RegExp(`(^|[^\\w$]|(?=<\\/)${afterToken})(?:${TAG})`));
