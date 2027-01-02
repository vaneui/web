// What a copied block needs in an app: the "use client" line, its packages, stylesheets and Tailwind classes.
import path from 'node:path';
import postcss from 'postcss';
import ts from 'typescript';

export interface BlockNeeds {
  /** A server page cannot render the file without the "use client" line */
  useClient: boolean;
  /** What to install, @vaneui/ui first */
  packages: string[];
  /** The stylesheets of those packages that the VaneUI setup does not import */
  styles: string[];
  /** The Tailwind classes that the stylesheet has no rule for */
  tailwind: string[];
}

/** A Next.js app has these already */
const GIVEN = new Set(['react', 'react-dom', 'next']);
const STYLES: [pkg: string, stylesheet: string][] = [['@vaneui/charts', '@vaneui/charts/css'], ['@vaneui/md', '@vaneui/md/styles']];
/** They crash in the development server when a server page renders them with their trigger */
const TRIGGERS = new Set(['Tooltip', 'Menu', 'PopupTrigger']);
/** Names other classes refer to (`group-hover:`), which no Tailwind build writes a rule for */
const MARKER = /^(group|peer)(\/|$)/;

const FILE = '/block.tsx';
const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.Latest, lib: ['lib.es2023.d.ts'], types: [], jsx: ts.JsxEmit.Preserve, strict: true, noResolve: true, noEmit: true,
};
const LIB = path.dirname(ts.getDefaultLibFilePath(OPTIONS));
const libFiles = new Map<string, ts.SourceFile | undefined>();

/** A program of this one file: its imports stay unknown, and its own names and types are resolved */
function parse(code: string): { source: ts.SourceFile; checker: ts.TypeChecker } {
  const source = ts.createSourceFile(FILE, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const libFile = (name: string) => {
    if (!libFiles.has(name)) {
      const text = ts.sys.readFile(name);
      libFiles.set(name, text === undefined ? undefined : ts.createSourceFile(name, text, ts.ScriptTarget.Latest));
    }
    return libFiles.get(name);
  };
  const program = ts.createProgram([FILE], OPTIONS, {
    getSourceFile: name => (name === FILE ? source : libFile(name)),
    getDefaultLibFileName: () => path.join(LIB, 'lib.d.ts'),
    getDefaultLibLocation: () => LIB,
    fileExists: name => name === FILE,
    readFile: () => undefined,
    writeFile: () => {},
    getCurrentDirectory: () => '/',
    getCanonicalFileName: name => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  });
  return { source, checker: program.getTypeChecker() };
}

function everyNode(root: ts.Node, visit: (node: ts.Node) => void) {
  visit(root);
  root.forEachChild(child => everyNode(child, visit));
}

const isImport = (statement: ts.Statement): statement is ts.ImportDeclaration & { moduleSpecifier: ts.StringLiteral } =>
  ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier);

const packageOf = (specifier: string) => specifier.split('/').slice(0, specifier.startsWith('@') ? 2 : 1).join('/');

/* ---------- "use client" ---------- */

/** `LineChart`, not `save` or `SERIES`: a component handed on as a prop is no callback */
const isComponentName = (name: string | undefined) => !!name && /^[A-Z](\w*[a-z]\w*)?$/.test(name);

/** Whether a value of this type is a function or has one in it */
function holdsFunction(type: ts.Type, source: ts.SourceFile, checker: ts.TypeChecker, seen = new Set<ts.Type>()): boolean {
  if (seen.has(type)) return false;
  seen.add(type);
  const holds = (each: ts.Type) => holdsFunction(each, source, checker, seen);
  if (type.isUnionOrIntersection()) return type.types.some(holds);
  if (type.getCallSignatures().length > 0) {
    const declaration = type.symbol?.valueDeclaration;
    const named = declaration && (ts.isFunctionDeclaration(declaration) ? declaration : declaration.parent);
    const name = named && (ts.isFunctionDeclaration(named) || ts.isVariableDeclaration(named)) ? named.name : undefined;
    return !isComponentName(name?.getText(source));
  }
  if (!(type.flags & ts.TypeFlags.Object)) return false;
  if (checker.isArrayType(type) || checker.isTupleType(type)) return checker.getTypeArguments(type as ts.TypeReference).some(holds);
  return type.getProperties().some(property => {
    const at = property.valueDeclaration;
    return at?.getSourceFile() === source && holds(checker.getTypeOfSymbolAtLocation(property, at));
  });
}

/** Whether an element gets a function as a prop or as its child, or the file calls a hook */
function runsInBrowser({ source, checker }: ReturnType<typeof parse>): boolean {
  let found = false;
  const passes = (value: ts.Expression | undefined, isHandler = false) => {
    if (!value) return;
    const type = checker.getTypeAtLocation(value);
    // A handler from a file that is not here is of an unknown type, and so is an imported component
    if (holdsFunction(type, source, checker) || (isHandler && type.flags & ts.TypeFlags.Any)) found = true;
  };
  everyNode(source, node => {
    if (ts.isJsxAttribute(node) && node.initializer && ts.isJsxExpression(node.initializer)) {
      passes(node.initializer.expression, /^on[A-Z]/.test(node.name.getText(source)));
    } else if (ts.isJsxSpreadAttribute(node) || (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent))) {
      passes(node.expression);
    } else if (ts.isCallExpression(node)) {
      const callee = ts.isPropertyAccessExpression(node.expression) ? node.expression.name : node.expression;
      if (ts.isIdentifier(callee) && /^use[A-Z]/.test(callee.text)) found = true;
    }
  });
  return found;
}

function hasTrigger(source: ts.SourceFile): boolean {
  const triggers = new Set<string>();
  for (const statement of source.statements) {
    const bindings = isImport(statement) && packageOf(statement.moduleSpecifier.text) === '@vaneui/ui' && statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const { name, propertyName } of bindings.elements) if (TRIGGERS.has((propertyName ?? name).text)) triggers.add(name.text);
  }
  let found = false;
  if (triggers.size) everyNode(source, node => {
    if (ts.isJsxOpeningLikeElement(node) && triggers.has(node.tagName.getText(source))) found = true;
  });
  return found;
}

/** Whether the code itself belongs in the browser: a function as a prop, or a hook */
export const isBrowserCode = (code: string): boolean => runsInBrowser(parse(code));

/** Whether the copy of a block starts with "use client" */
export function needsUseClient(code: string): boolean {
  const file = parse(code);
  return hasTrigger(file.source) || runsInBrowser(file);
}

/* ---------- Packages and stylesheets ---------- */

/** The packages a file imports from, without what a Next.js app has */
export function packagesOf(code: string): string[] {
  const { statements } = ts.createSourceFile(FILE, code, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  const names = new Set(statements.filter(isImport).map(({ moduleSpecifier }) => moduleSpecifier.text)
    .filter(specifier => !specifier.startsWith('.')).map(packageOf).filter(name => !GIVEN.has(name)));
  return [...names].sort((a, b) => Number(b === '@vaneui/ui') - Number(a === '@vaneui/ui') || (a < b ? -1 : 1));
}

/** The stylesheets that go with these packages, next to the one of @vaneui/ui */
export const stylesOf = (packages: string[]): string[] => STYLES.filter(([name]) => packages.includes(name)).map(([, style]) => style);

/* ---------- Tailwind ---------- */

/** Stands for the part of a text that cannot be known, so a class it is a part of is left out */
const UNKNOWN = '\0';
const MAX_TEXTS = 200;

const isFunction = (node: ts.Node): node is ts.ArrowFunction | ts.FunctionExpression | ts.FunctionDeclaration =>
  ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isFunctionDeclaration(node);

/** Every text the `className` attributes of a file can hold */
function classTexts({ source, checker }: ReturnType<typeof parse>): string[] {
  const calls: ts.CallExpression[] = [];
  const elements: ts.JsxOpeningLikeElement[] = [];
  const classNames: ts.Expression[] = [];
  everyNode(source, node => {
    if (ts.isCallExpression(node)) calls.push(node);
    if (ts.isJsxOpeningLikeElement(node)) elements.push(node);
    if (ts.isJsxAttribute(node) && node.name.getText(source) === 'className' && node.initializer) classNames.push(valueOf(node)!);
  });

  function valueOf({ initializer }: ts.JsxAttribute): ts.Expression | undefined {
    return initializer && ts.isJsxExpression(initializer) ? initializer.expression : initializer;
  }

  const declarationOf = (node: ts.Node) => checker.getSymbolAtLocation(node)?.declarations?.find(each => each.getSourceFile() === source);

  /** The function of this file that a call runs or an element draws */
  function functionOf(name: ts.Node): ts.Node | undefined {
    const declaration = declarationOf(name);
    return declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : declaration;
  }

  const active = new Set<ts.Node>();
  /** Runs once for a node, so a name that leads back to itself ends */
  function once<T>(node: ts.Node, run: () => T[]): T[] {
    if (active.has(node)) return [];
    active.add(node);
    const found = run();
    active.delete(node);
    return found;
  }

  /** What a parameter is given: the items a list method calls it with, or the arguments of each call */
  function argumentsOf(parameter: ts.ParameterDeclaration): ts.Node[] {
    const run = parameter.parent;
    const at = run.parameters.indexOf(parameter);
    const call = run.parent;
    if (ts.isCallExpression(call) && call.arguments.includes(run as ts.Expression)) {
      return at === 0 && ts.isPropertyAccessExpression(call.expression) ? itemsOf(call.expression.expression) : [];
    }
    return calls.filter(each => functionOf(each.expression) === run)
      .flatMap(each => (parameter.dotDotDotToken ? each.arguments.slice(at) : each.arguments.slice(at, at + 1)));
  }

  /** What the function returns */
  function resultsOf(run: ts.Node): ts.Node[] {
    if (!isFunction(run) || !run.body) return [];
    if (!ts.isBlock(run.body)) return valuesOf(run.body);
    const results: ts.Node[] = [];
    const visit = (node: ts.Node) => {
      if (isFunction(node)) return;
      if (ts.isReturnStatement(node) && node.expression) results.push(...valuesOf(node.expression));
      node.forEachChild(visit);
    };
    run.body.forEachChild(visit);
    return results;
  }

  /** The values an expression can have, with names, conditions and calls of this file followed */
  function valuesOf(node: ts.Node | undefined): ts.Node[] {
    if (!node) return [];
    return once(node, () => {
      if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isNonNullExpression(node)) return valuesOf(node.expression);
      if (ts.isConditionalExpression(node)) return [...valuesOf(node.whenTrue), ...valuesOf(node.whenFalse)];
      if (ts.isBinaryExpression(node)) {
        const operator = node.operatorToken.kind;
        if (operator === ts.SyntaxKind.AmpersandAmpersandToken) return valuesOf(node.right);
        if (operator === ts.SyntaxKind.BarBarToken || operator === ts.SyntaxKind.QuestionQuestionToken) return [...valuesOf(node.left), ...valuesOf(node.right)];
      }
      if (ts.isIdentifier(node)) return declaredValues(declarationOf(node));
      if (ts.isPropertyAccessExpression(node)) return membersOf(node.expression, node.name.text);
      if (ts.isElementAccessExpression(node)) {
        const key = node.argumentExpression;
        return membersOf(node.expression, ts.isStringLiteralLike(key) || ts.isNumericLiteral(key) ? key.text : undefined);
      }
      if (ts.isCallExpression(node)) {
        const run = functionOf(node.expression);
        if (run && isFunction(run)) return resultsOf(run);
      }
      return [node];
    });
  }

  function declaredValues(declaration: ts.Declaration | undefined): ts.Node[] {
    if (!declaration) return [];
    if (ts.isVariableDeclaration(declaration)) {
      const loop = declaration.parent.parent;
      return ts.isForOfStatement(loop) ? itemsOf(loop.expression).flatMap(valuesOf) : valuesOf(declaration.initializer);
    }
    // The parameter itself stands for the props of a part, whose values are at the elements that draw it
    if (ts.isParameter(declaration)) return [declaration, ...valuesOf(declaration.initializer), ...argumentsOf(declaration).flatMap(valuesOf)];
    if (ts.isBindingElement(declaration)) {
      const pattern = declaration.parent;
      const key = ts.isArrayBindingPattern(pattern) ? String(pattern.elements.indexOf(declaration)) : (declaration.propertyName ?? declaration.name).getText(source);
      const from = declaredValues(pattern.parent);
      return [...valuesOf(declaration.initializer), ...(declaration.dotDotDotToken ? [] : from.flatMap(value => membersOfValue(value, key)))];
    }
    return [declaration];
  }

  const membersOf = (node: ts.Node, key: string | undefined) => valuesOf(node).flatMap(value => membersOfValue(value, key));

  /** The values under a key, or under every key */
  function membersOfValue(value: ts.Node, key: string | undefined): ts.Node[] {
    if (ts.isArrayLiteralExpression(value)) {
      const elements = key === undefined || !/^\d+$/.test(key) ? [...value.elements] : value.elements.slice(Number(key), Number(key) + 1);
      return elements.flatMap(each => (ts.isSpreadElement(each) ? itemsOf(each.expression) : [each])).flatMap(valuesOf);
    }
    if (ts.isObjectLiteralExpression(value)) return value.properties.flatMap(property => {
      if (ts.isSpreadAssignment(property)) return membersOf(property.expression, key);
      const name = ts.isIdentifier(property.name) || ts.isStringLiteralLike(property.name) || ts.isNumericLiteral(property.name) ? property.name.text : undefined;
      if (key !== undefined && name !== undefined && name !== key) return [];
      if (ts.isShorthandPropertyAssignment(property)) return declaredValues(checker.getShorthandAssignmentValueSymbol(property)?.declarations?.[0]);
      return ts.isPropertyAssignment(property) ? valuesOf(property.initializer) : [];
    });
    // `className` of a part is read where the part is drawn
    if (ts.isParameter(value) && key !== undefined && key !== 'className') {
      return elements.filter(each => functionOf(each.tagName) === value.parent)
        .flatMap(each => each.attributes.properties)
        .flatMap(attribute => (ts.isJsxAttribute(attribute) && attribute.name.getText(source) === key ? valuesOf(valueOf(attribute)) : []));
    }
    return [];
  }

  /** The items of a list, also of one that list methods made */
  function itemsOf(list: ts.Node): ts.Node[] {
    return valuesOf(list).flatMap(value => {
      if (ts.isParameter(value)) return value.dotDotDotToken ? argumentsOf(value).flatMap(valuesOf) : [];
      if (!ts.isCallExpression(value)) return membersOfValue(value, undefined);
      if (!ts.isPropertyAccessExpression(value.expression)) return [];
      const { expression: of, name } = value.expression;
      if (/^(map|flatMap)$/.test(name.text)) return value.arguments.slice(0, 1).flatMap(valuesOf).flatMap(resultsOf);
      if (of.getText(source) === 'Object' && name.text === 'values') return value.arguments.flatMap(each => membersOf(each, undefined));
      return [...itemsOf(of), ...(name.text === 'concat' ? value.arguments.flatMap(itemsOf) : [])];
    });
  }

  const joined = (parts: string[][]) => parts.reduce((texts, part) => texts.flatMap(text => part.map(each => text + each)).slice(0, MAX_TEXTS), ['']);

  /** The texts an expression can be */
  function textsOf(node: ts.Node | undefined): string[] {
    const texts = valuesOf(node).flatMap((value): string[] => {
      if (ts.isStringLiteralLike(value)) return [value.text];
      if (ts.isTemplateExpression(value)) return joined([[value.head.text], ...value.templateSpans.flatMap(span => [textsOf(span.expression), [span.literal.text]])]);
      if (ts.isBinaryExpression(value) && value.operatorToken.kind === ts.SyntaxKind.PlusToken) return joined([textsOf(value.left), textsOf(value.right)]);
      if (ts.isArrayLiteralExpression(value)) return itemsOf(value).flatMap(textsOf);
      // A helper that is not in the file: it joins the names it is given, as a list or as the keys of an object
      if (ts.isObjectLiteralExpression(value)) return value.properties.flatMap(({ name }) => (name && (ts.isIdentifier(name) || ts.isStringLiteralLike(name)) ? [name.text] : []));
      if (ts.isCallExpression(value)) {
        const of = ts.isPropertyAccessExpression(value.expression) ? [...itemsOf(value.expression.expression), value.expression.expression] : value.arguments;
        return of.flatMap(textsOf);
      }
      return [];
    });
    return texts.length ? texts : [UNKNOWN];
  }

  return classNames.flatMap(textsOf);
}

const stylesheetClasses = new Map<string, Set<string>>();

/** Every class a stylesheet has a rule for, as `className` writes it */
function classesIn(stylesheet: string): Set<string> {
  const known = stylesheetClasses.get(stylesheet);
  if (known) return known;
  const names = new Set<string>();
  postcss.parse(stylesheet).walkRules(({ selector }) => {
    for (const [, name] of selector.matchAll(/\.((?:\\[0-9a-f]{1,6}\s?|\\.|[\w-]|[^\x00-\x7f])+)/gi)) {
      names.add(name.replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, hex, char) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : char)));
    }
  });
  stylesheetClasses.set(stylesheet, names);
  return names;
}

/** What the code of a block needs; `stylesheet` is the text of the prebuilt one of @vaneui/ui */
export function blockNeeds(code: string, stylesheet: string): BlockNeeds {
  const file = parse(code);
  const packages = packagesOf(code);
  const prebuilt = classesIn(stylesheet);
  const classes = new Set(classTexts(file).flatMap(text => text.split(/\s+/)).filter(name => name && !name.includes(UNKNOWN)));
  return {
    useClient: hasTrigger(file.source) || runsInBrowser(file),
    packages,
    styles: stylesOf(packages),
    tailwind: [...classes].filter(name => !MARKER.test(name) && !prebuilt.has(name)).sort(),
  };
}
