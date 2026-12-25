// What the icon tests share: Lucide's names, and how to find icon imports and hand-drawn icons in a
// source file. Not a test file.

import ts from 'typescript';
import * as charts from '@vaneui/charts';
import * as lucide from 'lucide-react';
import * as ui from '@vaneui/ui';

const icons = lucide as unknown as Record<string, { displayName?: string } | undefined>;

/** Names a VaneUI package exports too, so an icon of that name would collide with the component */
const VANEUI = new Set([...Object.keys(ui), ...Object.keys(charts)]);

/**
 * Lucide's current name of the icon it exports as `name`, or undefined when it exports no such icon.
 * An old name (`Home`, `Edit2`) and a suffixed one (`HouseIcon`) still work and give `House`, `Pen`.
 */
export const currentName = (name: string): string | undefined => icons[name]?.displayName;

/** The name to import an icon by: its current name, or Lucide's `MenuIcon` form when VaneUI has a `Menu` too */
export const importName = (current: string): string => (VANEUI.has(current) ? `${current}Icon` : current);

export const parse = (file: string, text: string): ts.SourceFile =>
  ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

export interface IconImport {
  /** `lucide-react`, or one of its subpaths */
  from: string;
  /** Imported name and local name of every icon; types are left out */
  names: { name: string; local: string }[];
  /** `import * as Icons`, or a default import */
  whole: boolean;
}

/** Every import from `lucide-react` in a file, `import()` included */
export function iconImports(source: ts.SourceFile): IconImport[] {
  const found: IconImport[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [from] = node.arguments;
      if (from && ts.isStringLiteralLike(from) && /^lucide-react(\/|$)/.test(from.text)) found.push({ from: from.text, names: [], whole: true });
    }
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && /^lucide-react(\/|$)/.test(node.moduleSpecifier.text)) {
      const bindings = node.importClause?.namedBindings;
      const named = bindings && ts.isNamedImports(bindings) ? [...bindings.elements] : [];
      found.push({
        from: node.moduleSpecifier.text,
        names: node.importClause?.isTypeOnly ? [] : named.filter(el => !el.isTypeOnly)
          .map(el => ({ name: (el.propertyName ?? el.name).text, local: el.name.text })),
        whole: !!node.importClause?.name || (!!bindings && ts.isNamespaceImport(bindings)),
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

const SHAPES = new Set(['path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);

const tagOf = (node: ts.Node): ts.JsxOpeningLikeElement | undefined =>
  (ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined);

/** An attribute's value where the source writes it out (`"24"`, `{24}`), else undefined */
function literal(tag: ts.JsxOpeningLikeElement, name: string): string | undefined {
  const attribute = tag.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.getText() === name) as ts.JsxAttribute | undefined;
  const value = attribute?.initializer;
  if (!value) return undefined;
  if (ts.isStringLiteral(value)) return value.text;
  return ts.isJsxExpression(value) && value.expression && ts.isNumericLiteral(value.expression) ? value.expression.text : undefined;
}

/** At most 40 units tall and written out: an icon's grid. Charts and illustrations are taller, or computed */
function iconSized(tag: ts.JsxOpeningLikeElement): boolean {
  const height = literal(tag, 'viewBox')?.split(/[\s,]+/)[3] ?? literal(tag, 'height');
  return height != null && Number(height) <= 40;
}

/** A single circle or rect: an unread dot, a color swatch, a heatmap cell or a bar, not an icon */
function isDot(svg: ts.Node): boolean {
  const shapes: string[] = [];
  const visit = (node: ts.Node) => {
    const tag = tagOf(node);
    if (tag && tag.tagName.getText() !== 'svg') shapes.push(tag.tagName.getText());
    // `{children}` in an <svg> is a helper that draws any icon
    else if (ts.isJsxExpression(node) && ts.isJsxElement(node.parent)) shapes.push('?');
    ts.forEachChild(node, visit);
  };
  visit(svg);
  return shapes.length === 1 && (shapes[0] === 'circle' || shapes[0] === 'rect');
}

export interface Drawing {
  /** The top-level function or const that holds the drawing */
  owner: string;
  line: number;
}

/**
 * The icons a file draws itself: an icon-sized <svg>, and shapes outside any <svg> (`icon: <path d="..."/>`
 * in data, or the children of a helper component).
 */
export function handDrawnIcons(source: ts.SourceFile): Drawing[] {
  const found: Drawing[] = [];
  const report = (node: ts.Node) => {
    let top = node;
    while (top.parent && !ts.isSourceFile(top.parent)) top = top.parent;
    const name = ts.isVariableStatement(top) ? top.declarationList.declarations[0].name : (top as ts.FunctionDeclaration).name;
    found.push({ owner: name?.getText() ?? '', line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1 });
  };
  const visit = (node: ts.Node) => {
    const name = tagOf(node)?.tagName.getText();
    if (name === 'svg') {
      if (iconSized(tagOf(node)!) && !isDot(node)) report(node);
      return;
    }
    if (name && SHAPES.has(name)) {
      report(node);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}
