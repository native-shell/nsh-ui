// Writes the code the gallery shows under its examples (`gallery/samples/<page>.ts`) from the pages
// themselves, so it cannot differ from what runs above it. An example is a `Demo` with
// `code={samples.<name>}`, or an entry `{ code: samples.<name>, chart: <Component> }` of a page's list of examples
// (`ui/examples.tsx`), which is that component of the page's; its code is a module of its own: the `Demo`'s children (or the function they are, where
// they are one of the page's), what they use of the function around them and of the page, and the imports, laid out
// by Prettier.
//
// What is the gallery's and no app's is written as an app would: `Demo` and `Row` as the `View` they lay out as,
// `Glyph` as `nsh-icon`'s `Icon`, and what differs on a phone or a narrow window (`narrow`, `framed`, `edge`, `pad`)
// as its wide form. An example that uses anything else of the gallery (an import from `../`) fails here: write it
// with the library alone.
//
// It also writes the charts' API as the gallery shows it (`gallery/api/chart.ts`), from the tables of
// `docs/components/chart.md`.
//
// Run from `website/`: `bun scripts/samples.ts`; with `--check` it writes nothing and fails when a file is out of
// date (`scripts/build-site.sh` runs that). Once the gallery has been built or run, whose NSH writes the types
// (`gallery/.nsh/`), either form also type-checks every sample as an app's module.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { format } from 'prettier';
import ts from 'typescript';

const gallery = join(import.meta.dir, '../../gallery');
const out = join(gallery, 'samples');
const check = process.argv.includes('--check');

const parse = (name: string, text: string) => ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const pascal = (s: string) => s.replace(/(^|-)([a-z])/g, (_, _dash, c: string) => c.toUpperCase());

type Element = ts.JsxElement | ts.JsxSelfClosingElement;
const isElement = (n: ts.Node): n is Element => ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n);
const opening = (e: Element) => (ts.isJsxElement(e) ? e.openingElement : e);
const tagOf = (e: Element) => opening(e).tagName.getText();

function attribute(e: Element, name: string): ts.JsxAttribute | undefined {
  return opening(e).attributes.properties.find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === name);
}

/** `<name>` of `code={samples.<name>}`. */
function sampleOf(e: Element): string | undefined {
  const value = attribute(e, 'code')?.initializer;
  const at = value && ts.isJsxExpression(value) ? value.expression : undefined;
  return at && ts.isPropertyAccessExpression(at) && at.expression.getText() === 'samples' ? at.name.text : undefined;
}

/** `text`'s lines after the first moved by `by` columns. */
const shift = (text: string, by: number) =>
  text
    .split('\n')
    .map((line, i) => (i === 0 || line === '' ? line : by >= 0 ? ' '.repeat(by) + line : line.slice(Math.min(-by, /^ */.exec(line)![0].length))))
    .join('\n');

/** The column of the line's first character `node` starts on. */
function indentOf(node: ts.Node): number {
  const { text } = node.getSourceFile();
  const line = text.lastIndexOf('\n', node.getStart() - 1) + 1;
  return /^ */.exec(text.slice(line))![0].length;
}

const isBlank = (n: ts.Node) =>
  (ts.isJsxText(n) && n.containsOnlyTriviaWhiteSpaces) || (ts.isJsxExpression(n) && !n.expression);
const childrenOf = (e: Element) => (ts.isJsxElement(e) ? e.children.filter((c) => !isBlank(c)) : []);

/** `children`, a line each, for a place at column `indent`. */
const lines = (children: ts.Node[], indent: number) =>
  children.map((c) => ' '.repeat(indent) + shift(write(c), indent - indentOf(c))).join('\n');

/** A `View` of `classes` around the children of `e`, where `e` stands. */
function view(e: Element, classes: string): string {
  const indent = indentOf(e);
  return `<View class="${classes}">\n${lines(childrenOf(e), indent + 2)}\n${' '.repeat(indent)}</View>`;
}

const where = (n: ts.Node) => {
  const file = n.getSourceFile();
  return `gallery/pages/${file.fileName}.tsx:${file.getLineAndCharacterOfPosition(n.getStart()).line + 1}`;
};

/** Whether a `Demo` is a `row` (on a wide window). */
function isRow(e: Element): boolean {
  const row = attribute(e, 'row');
  return !!row && (!row.initializer || (ts.isJsxExpression(row.initializer) && settle(row.initializer.expression!) === true));
}

const ROW = 'flex-row flex-wrap items-center gap-3';

/** A `Demo` as what it holds: its one element, or its `View`. */
function scene(e: Element): string {
  const children = childrenOf(e);
  if (children.length === 1 && isElement(children[0])) return shift(write(children[0]), indentOf(e) - indentOf(children[0]));
  const value = attribute(e, 'class')?.initializer;
  const own = value && ts.isStringLiteral(value) ? value.text : value && ts.isJsxExpression(value) ? settle(value.expression!) : '';
  if (typeof own !== 'string') throw new Error(`${where(e)}: a class of the example's that only runs can tell`);
  // The scene's own room (for a layer it holds open, around a panel) and its ground are the gallery's.
  const kept = own.split(' ').filter((c) => !/^(p[xytb]?|min-h|h|bg|gap-[xy]-[2-9]\d)-|^gap-[xy]-[2-9]\d$|^p-|^(justify-start|overflow-hidden)$/.test(c)).join(' ');
  // A scene centers what is in it; its `items-stretch` is what a `View` does by itself.
  const base = (isRow(e) ? ROW : 'items-center gap-4')
    .split(' ')
    .filter((c) => !kept.split(' ').some((k) => /^(items|gap)-/.exec(k)?.[0] === /^(items|gap)-/.exec(c)?.[0] && /^(items|gap)-/.test(c)));
  return view(e, tidy(`${base.join(' ')} ${isRow(e) ? kept : kept.replace(/\bitems-stretch\b/, '')}`));
}

/** The page's functions of no parameters that only give a value, by name. */
const helpers = new Map<string, ts.Node>();

/**
 * The page's signals that say whether an example is in the window (`Demo`'s `inView`): it holds a layer open only
 * then. A function of the page takes them as `props.shown`.
 */
const gates = new Set<string>();
const isGate = (n: ts.Node): boolean =>
  ts.isCallExpression(n) && ts.isIdentifier(n.expression) ? gates.has(n.expression.text) : gates.size > 0 && n.getText() === 'props.shown';
const isGated = (n: ts.Node): boolean => isGate(n) || !!n.forEachChild((c) => isGated(c) || undefined);

/** What `node` is on a wide window, where the gallery's own helpers settle it: a truth or a string. */
function settle(node: ts.Node): boolean | string | undefined {
  if (ts.isParenthesizedExpression(node)) return settle(node.expression);
  if (isGate(node)) return true;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
    if (/^(narrow|framed)$/.test(node.expression.text)) return false;
    if (/^(edge|pad)$/.test(node.expression.text)) return node.arguments.length ? settle(node.arguments[0]) : '';
    // A name of the page's for one of these: `const sides = () => (narrow() ? "px-0" : "")`.
    const named = node.arguments.length === 0 ? helpers.get(node.expression.text) : undefined;
    if (named) return settle(named);
  }
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken) {
    const value = settle(node.operand);
    return typeof value === 'boolean' ? !value : undefined;
  }
  if (ts.isBinaryExpression(node)) {
    const short = shorten(node);
    return typeof short === 'object' ? settle(short) : short;
  }
  if (ts.isConditionalExpression(node)) {
    const value = settle(node.condition);
    return typeof value === 'boolean' ? settle(value ? node.whenTrue : node.whenFalse) : undefined;
  }
  if (ts.isTemplateExpression(node)) {
    let text = node.head.text;
    for (const span of node.templateSpans) {
      const value = settle(span.expression);
      if (typeof value !== 'string') return undefined;
      text += value + span.literal.text;
    }
    return text;
  }
  return undefined;
}

/** `a && b` and `a || b` with a side settled: the other one, or the truth it makes. */
function shorten(node: ts.Node): ts.Node | boolean | undefined {
  if (!ts.isBinaryExpression(node)) return undefined;
  const and = node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken;
  if (!and && node.operatorToken.kind !== ts.SyntaxKind.BarBarToken) return undefined;
  for (const [side, other] of [[node.left, node.right], [node.right, node.left]]) {
    const value = settle(side);
    if (typeof value === 'boolean') return value === and ? other : value;
  }
  return undefined;
}

const inner = (n: ts.Node): ts.Node => (ts.isParenthesizedExpression(n) ? inner(n.expression) : n);
const tidy = (classes: string) => classes.trim().replace(/ {2,}/g, ' ');

/** `node`'s source with the gallery's own elements and helpers written as an app would. */
function write(node: ts.Node): string {
  if (isElement(node)) {
    const tag = tagOf(node);
    if (tag === 'Demo') return scene(node);
    if (tag === 'Row') return view(node, ROW);
    // The height a chart has here.
    if (tag === 'ChartScope') return lines(childrenOf(node), indentOf(node)).trimStart();
    if (tag === 'If') {
      const when = attribute(node, 'when')?.initializer;
      const test = when && ts.isJsxExpression(when) ? when.expression : undefined;
      const value = test && (settle(test) ?? shorten(test));
      if (value === true) return lines(childrenOf(node), indentOf(node)).trimStart();
      if (value === false) return '';
    }
  }
  if (ts.isJsxAttribute(node) && node.initializer && ts.isJsxExpression(node.initializer) && node.initializer.expression) {
    const expression = node.initializer.expression;
    const name = node.name.getText();
    // An app leaves the layer to its trigger.
    if ((name === 'open' || name === 'shown') && isGated(expression) && !(ts.isBinaryExpression(expression) && shorten(expression))) return '';
    const value = settle(expression);
    const isClass = /class$/i.test(node.name.getText());
    if (typeof value === 'string' && !value.includes('"')) {
      if (value.trim() === '' && isClass) return '';
      if (!ts.isStringLiteral(expression)) return `${node.name.getText()}="${isClass ? tidy(value) : value}"`;
    }
    if (value === true) return node.name.getText();
  }
  if (ts.isParameter(node) && gates.size > 0 && node.type?.getText() === '{ shown: boolean }') return '';
  if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
    // `{narrow() ? null : <X />}`: the element itself, or nothing.
    const e = inner(node.expression);
    const value = ts.isConditionalExpression(e) ? settle(e.condition) : undefined;
    if (typeof value === 'boolean') {
      const chosen = inner(value ? (e as ts.ConditionalExpression).whenTrue : (e as ts.ConditionalExpression).whenFalse);
      if (chosen.kind === ts.SyntaxKind.NullKeyword) return '';
      if (ts.isJsxFragment(chosen)) return lines(chosen.children.filter((c) => !isBlank(c)), indentOf(node)).trimStart();
      if (isElement(chosen)) return shift(write(chosen), indentOf(node) - indentOf(chosen));
    }
  }
  if (ts.isConditionalExpression(node)) {
    const value = settle(node.condition);
    if (typeof value === 'boolean') return write(inner(value ? node.whenTrue : node.whenFalse));
  }
  if (ts.isBinaryExpression(node)) {
    const short = shorten(node);
    if (short !== undefined) return typeof short === 'boolean' ? String(short) : write(short);
  }
  if (ts.isTemplateSpan(node)) {
    const value = settle(node.expression);
    if (typeof value === 'string') return `\u0000${value}${(ts.isTemplateMiddle(node.literal) ? node.literal.getText().slice(1, -2) : node.literal.getText().slice(1))}`;
  }
  if (ts.isCallExpression(node)) {
    const value = settle(node);
    if (value !== undefined) return JSON.stringify(value);
  }
  if (ts.isParenthesizedExpression(node)) {
    // What a choice leaves in its parentheses may no longer need them.
    const written = write(node.expression);
    return written !== node.expression.getText() && /^("[^"]*"|\w+)$/.test(written) ? written : node.getText().replace(node.expression.getText(), () => written);
  }
  let text = '';
  const start = node.getStart();
  let at = start;
  const source = node.getSourceFile().text;
  node.forEachChild((child) => {
    let written = write(child);
    let between = source.slice(at, child.getStart());
    if (written === '' && (isElement(child) || ts.isJsxExpression(child) || ts.isJsxAttribute(child) || ts.isJsxAttributes(child))) between = between.trimEnd();
    if (written.startsWith('\u0000')) written = written.slice(1);
    // A settled span has no `${` before it.
    else if (ts.isTemplateSpan(child)) written = `\${${written}`;
    if (ts.isTemplateSpan(child)) between = '';
    if (ts.isTemplateHead(child)) written = written.slice(0, -2);
    text += between + written;
    at = child.getEnd();
  });
  // A span's own literal ends where the next span's `${` is.
  if (ts.isTemplateSpan(node) && ts.isTemplateMiddle(node.literal)) return text.slice(0, -2);
  return text + source.slice(at, node.getEnd());
}

/** The names `text` uses and does not declare itself. */
function freeNames(text: string): Set<string> {
  const used = new Set<string>();
  const own = new Set<string>();
  const visit = (n: ts.Node) => {
    if (ts.isIdentifier(n)) {
      const p = n.parent;
      const named =
        (ts.isPropertyAccessExpression(p) && p.name === n) ||
        ((ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isJsxAttribute(p)) && p.name === n) ||
        (ts.isBindingElement(p) && p.propertyName === n);
      const declares =
        (ts.isVariableDeclaration(p) || ts.isParameter(p) || ts.isBindingElement(p) || ts.isFunctionDeclaration(p)) && p.name === n;
      if (declares) own.add(n.text);
      else if (!named) used.add(n.text);
    }
    n.forEachChild(visit);
  };
  visit(parse('sample.tsx', text));
  for (const name of own) used.delete(name);
  return used;
}

/** The names a function's own statement declares. */
function localNames(s: ts.Statement): string[] {
  if (ts.isFunctionDeclaration(s)) return s.name ? [s.name.text] : [];
  if (!ts.isVariableStatement(s)) return [];
  const names = (b: ts.BindingName): string[] =>
    ts.isIdentifier(b) ? [b.text] : b.elements.flatMap((e) => (ts.isBindingElement(e) ? names(e.name) : []));
  return s.declarationList.declarations.flatMap((d) => names(d.name));
}

interface Import {
  from: string;
  /** As it is written between the braces: `type Size`. */
  text: string;
}

/** What the gallery takes from elsewhere, and what `write` puts in place of its own. */
const known: [string, Import][] = [
  ['View', { from: 'nsh', text: 'View' }],
  ['Glyph', { from: 'nsh-icon', text: 'Icon as Glyph' }],
];
const lucide = new Set<string>();
for (const s of parse('icons.tsx', readFileSync(join(gallery, 'ui/icons.tsx'), 'utf8')).statements) {
  if (ts.isExportDeclaration(s) && s.exportClause && ts.isNamedExports(s.exportClause) && s.moduleSpecifier?.getText() === '"nsh-icon-lucide"') {
    for (const e of s.exportClause.elements) lucide.add(e.name.text);
  }
}

const failed: string[] = [];

/** The samples of one page, by name. */
function samplesOf(page: string): Map<string, string> {
  const samples = new Map<string, string>();
  const file = parse(page, readFileSync(join(gallery, 'pages', `${page}.tsx`), 'utf8'));
  const imports = new Map<string, Import>();
  const declared = new Map<string, ts.Statement>();
  helpers.clear();
  gates.clear();
  for (const [, name] of file.text.matchAll(/ inView=\{(\w+)\.set\}/g)) gates.add(name);
  for (const s of file.statements) {
    if (ts.isImportDeclaration(s) && s.importClause?.namedBindings && ts.isNamedImports(s.importClause.namedBindings)) {
      const from = (s.moduleSpecifier as ts.StringLiteral).text;
      for (const e of s.importClause.namedBindings.elements) {
        const icon = from === '../ui/icons' && lucide.has(e.name.text);
        imports.set(e.name.text, { from: icon ? 'nsh-icon-lucide' : from, text: e.getText() });
      }
    } else if (ts.isVariableStatement(s)) {
      for (const d of s.declarationList.declarations) {
        declared.set(d.name.getText(), s);
        const f = d.initializer;
        if (f && ts.isArrowFunction(f) && f.parameters.length === 0 && !ts.isBlock(f.body)) helpers.set(d.name.getText(), f.body);
      }
    } else if ((ts.isFunctionDeclaration(s) || ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) && s.name) {
      declared.set(s.name.text, s);
    }
  }

  for (const [name, i] of known) imports.set(name, i);

  const add = (demo: ts.Node, name: string, component?: string) => {
    const fail = (why: string): never => {
      throw new Error(`${where(demo)}: samples.${name}: ${why}`);
    };
    if (samples.has(name)) fail('two examples have this name');
    const title = pascal(page) + name[0].toUpperCase() + name.slice(1);
    // Its own function would stand in for the component inside it.
    if (imports.has(title)) fail(`its function would be \`${title}\`, which the page imports: name it otherwise`);
    let around: ts.Node = demo;
    while (around.parent !== file) around = around.parent;
    const owner = around as ts.FunctionDeclaration;
    if (!ts.isFunctionDeclaration(owner) && isElement(demo)) fail('it is in no function of the page');

    // An example that is one of the page's own functions is that function.
    const only = isElement(demo) ? childrenOf(demo) : [];
    component ??= only.length === 1 && isElement(only[0]) && opening(only[0]).attributes.properties.length === 0 ? tagOf(only[0]) : undefined;
    const itself = component === undefined ? undefined : declared.get(component);
    let root: ts.Statement = owner;
    let main: string;
    if (itself && ts.isFunctionDeclaration(itself) && itself.parameters.length === 0) {
      root = itself;
      main = write(itself).replace(/^function \w+/, `function ${title}`);
    } else if (!isElement(demo)) {
      return fail(`\`${component}\` is no component of the page's without props`);
    } else {
      const body = `  return (\n    ${shift(scene(demo), 4 - indentOf(demo))}\n  );\n`;
      // What the example uses of the function it is in, and what that uses.
      const locals = owner.body!.statements.filter((s) => !ts.isReturnStatement(s));
      const taken = new Set<ts.Statement>();
      const need = (text: string) => {
        const names = freeNames(text);
        for (const s of locals) {
          if (taken.has(s) || !localNames(s).some((n) => names.has(n))) continue;
          taken.add(s);
          need(write(s));
        }
      };
      need(scene(demo));
      // An effect on what it uses is the example's too.
      const known = new Set([...taken].flatMap(localNames));
      for (const s of locals) if (ts.isExpressionStatement(s) && [...freeNames(write(s))].some((n) => known.has(n))) taken.add(s);
      const setup = locals.filter((s) => taken.has(s)).map((s) => `  ${write(s)}\n`).join('');
      main = `function ${title}() {\n${setup}${body}}`;
    }

    const taken = new Map<ts.Statement, string>();
    const used = new Map<string, Import>();
    const need = (text: string) => {
      for (const n of freeNames(text)) {
        const statement = declared.get(n);
        if (statement && statement !== root && !taken.has(statement)) {
          const written = write(statement);
          taken.set(statement, written);
          need(written);
        } else if (!statement && imports.has(n)) {
          used.set(n, imports.get(n)!);
        }
      }
    };
    need(main);

    const modules = new Map<string, string[]>();
    for (const { from, text } of used.values()) {
      if (from.startsWith('.')) fail(`it uses \`${text}\` of the gallery's own (${from}): write it with the library alone`);
      modules.set(from, [...(modules.get(from) ?? []), text]);
    }
    const bare = (s: string) => s.replace(/^type /, '');
    const head = [...modules]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([from, names]) => `import { ${names.sort((a, b) => bare(a).localeCompare(bare(b), 'en')).join(', ')} } from "${from}";`);
    const body = file.statements.filter((s) => taken.has(s)).map((s) => taken.get(s)!);
    const text = [head.join('\n'), ...body, `export ${main}`]
      .join('\n\n')
      // What a comment says of the gallery's phone and scenes is not the example's.
      .replace(/^ *(\/\/|\{\/\*).*\b(phone|scene)\b.*\n/gm, '')
      .replace(/^ +\n/gm, '')
      .replace(/return \(\n +(<[^\n]{1,100} \/>)\n +\);/g, 'return $1;');
    // Beside the library's own `Icon` it keeps the other name.
    samples.set(name, used.has('Icon') ? text : text.replace(/\bIcon as Glyph\b/, 'Icon').replace(/\bGlyph\b/g, 'Icon'));
  };

  const visit = (n: ts.Node) => {
    if (isElement(n) && tagOf(n) === 'Demo') {
      const name = sampleOf(n);
      try {
        if (name) add(n, name);
      } catch (e) {
        failed.push((e as Error).message);
      }
    }
    if (ts.isObjectLiteralExpression(n)) {
      const value = (key: string) => n.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && p.name.getText() === key)?.initializer;
      const [code, chart] = [value('code'), value('chart')];
      try {
        if (code && chart && ts.isPropertyAccessExpression(code) && code.expression.getText() === 'samples') add(n, code.name.text, chart.getText());
      } catch (e) {
        failed.push((e as Error).message);
      }
    }
    n.forEachChild(visit);
  };
  visit(file);
  return samples;
}

/**
 * The Rust of a page's examples, by name: the modules of `tests/samples/<page>.rs`, written by hand and held there to
 * what the TSX draws. rustfmt lays them out, so a module ends at the first `}` that starts a line.
 */
function rustOf(page: string): Map<string, string> {
  const path = join(gallery, '../tests/samples', `${page.replaceAll('-', '_')}.rs`);
  const found = new Map<string, string>();
  if (!existsSync(path)) return found;
  for (const [, name, body] of readFileSync(path, 'utf8').matchAll(/^mod (\w+) \{\n([\s\S]*?)\n\}$/gm)) {
    found.set(name, body.replace(/^ {4}/gm, ''));
  }
  return found;
}

/** The charts' parts from the API tables of their spec: each with what it is, its props and its events. */
function chartApi(): string {
  const spec = 'docs/components/chart.md';
  const api = readFileSync(join(gallery, '..', spec), 'utf8').split(/^## /m).find((s) => s.startsWith('API\n'));
  if (!api) throw new Error(`${spec}: no API section`);
  const cells = (line: string) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim().replaceAll('\\|', '|'));
  /** Of `TSX / Rust`, the TSX one. */
  const ours = (type: string) => type.split(/ \/ (?=(?:[^`]*`[^`]*`)*[^`]*$)/)[0];
  type Part = { name: string; line: string; props: object[]; events: object[] };
  const parts: Part[] = [];
  for (const block of api.split('\n\n')) {
    const heading = /^`(\w+)`, ([\s\S]+):$/.exec(block);
    if (heading) parts.push({ name: heading[1], line: heading[2].replace(/\s+/g, ' '), props: [], events: [] });
    if (!block.startsWith('|')) continue;
    const part = parts.at(-1);
    const [head, , ...rows] = block.trimEnd().split('\n').map(cells);
    if (!part) throw new Error(`${spec}: a table before the first part`);
    if (head[0] === 'TSX') {
      for (const [name, , type, value, description] of rows) part.props.push({ name, type: ours(type), default: value, description });
    } else if (head[0] === 'Event') {
      for (const [name, payload, when] of rows) part.events.push({ name, payload, when });
    } else if (head[0] !== 'Part') throw new Error(`${spec}: a table of \`${head[0]}\` in the API`);
  }
  const bare = parts.filter((p) => p.props.length === 0).map((p) => p.name);
  if (parts.length === 0 || bare.length) throw new Error(`${spec}: no props for ${bare.join(', ') || 'any part'}`);
  return `// Generated from the API tables of \`${spec}\` by \`website/scripts/samples.ts\`.\n\nexport default ${JSON.stringify(parts, null, 2)};\n`;
}

const literal = (s: string) => `\`${s.replace(/[\\`]|\$\{/g, '\\$&')}\``;

const files = new Map<string, string>();
const modules = new Map<string, string>();
for (const file of readdirSync(join(gallery, 'pages')).filter((f) => f.endsWith('.tsx')).sort()) {
  const page = basename(file, '.tsx');
  const samples = samplesOf(page);
  // The pages' lines are wider than the box the code is read in, which would scroll sideways.
  for (const [name, code] of samples) samples.set(name, (await format(code, { parser: 'typescript', printWidth: 80 })).trimEnd());
  if (samples.size === 0) continue;
  for (const [name, code] of samples) modules.set(`${page}-${name}.tsx`, code);
  const rust = rustOf(page);
  const missing = [...samples.keys()].filter((name) => !rust.has(name));
  if (missing.length > 0) failed.push(`tests/samples/${page.replaceAll('-', '_')}.rs: no Rust for ${missing.join(', ')}`);
  const entries = [...samples]
    .map(([name, code]) => `  ${name}: {\n    tsx: ${literal(code)},\n    rust: ${literal(rust.get(name) ?? '')},\n  },\n`)
    .join('\n');
  const from = `\`../pages/${file}\` and \`tests/samples/${page.replaceAll('-', '_')}.rs\``;
  files.set(`${page}.ts`, `// Generated from ${from} by \`website/scripts/samples.ts\`.\n\nexport default {\n${entries}};\n`);
}

if (failed.length > 0) {
  console.error(failed.join('\n'));
  process.exit(1);
}

const stale: string[] = [];
mkdirSync(out, { recursive: true });
mkdirSync(join(gallery, 'api'), { recursive: true });
files.set('../api/chart.ts', chartApi());
for (const [name, text] of files) {
  const path = join(out, name);
  if (existsSync(path) && readFileSync(path, 'utf8') === text) continue;
  stale.push(name);
  if (!check) writeFileSync(path, text);
}
for (const name of readdirSync(out).filter((f) => f.endsWith('.ts') && !files.has(f))) {
  stale.push(name);
  if (!check) rmSync(join(out, name));
}
if (check && stale.length > 0) {
  console.error(`gallery/samples/ is out of date (${stale.join(', ')}): run \`bun scripts/samples.ts\` in website/`);
  process.exit(1);
}

const types = join(gallery, '.nsh/tsconfig.json');
if (existsSync(types)) {
  const dir = join(gallery, '.nsh/samples');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const [name, code] of modules) writeFileSync(join(dir, name), code);
  const { config } = ts.readConfigFile(types, (p) => readFileSync(p, 'utf8'));
  const { options, fileNames } = ts.parseJsonConfigFileContent(config, ts.sys, join(gallery, '.nsh'));
  const program = ts.createProgram(
    [...fileNames, ...[...modules.keys()].map((name) => join(dir, name))],
    { ...options, noUnusedLocals: true, noUnusedParameters: true },
  );
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length > 0) {
    const host = { getCanonicalFileName: (f: string) => f, getCurrentDirectory: () => gallery, getNewLine: () => '\n' };
    console.error(`samples that do not type-check, in ${relative(process.cwd(), dir)}:\n${ts.formatDiagnostics(errors, host)}`);
    process.exit(1);
  }
  console.log(`${modules.size} samples type-check`);
} else {
  console.log('samples not type-checked: build the gallery first');
}
console.log(check ? 'gallery/samples/ is up to date' : `gallery/samples/: ${stale.length} written, ${files.size} in all`);
