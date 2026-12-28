import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import ts from 'typescript';

/** A JSX element as written in a source file: its tag, its attributes' source text and its line. */
export interface JsxElement {
  readonly tag: string;
  /** Each attribute's initializer is source text, quotes and braces included (`"header"`, `{label}`); undefined for a bare `accessible`. */
  readonly attributes: ReadonlyMap<string, string | undefined>;
  readonly line: number;
}

/** The .ts and .tsx files under `dir`, `__tests__` folders left out. */
export function codeSources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : codeSources(path);
    return /\.tsx?$/.test(path) ? [path] : [];
  });
}

/** The .tsx files under `dir`, `__tests__` folders left out. */
export function tsxSources(dir: string): string[] {
  return codeSources(dir).filter((path) => path.endsWith('.tsx'));
}

/** Every JSX element of `source`, in the order it is written. */
export function jsxElements(source: string): JsxElement[] {
  const file = ts.createSourceFile('view.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const elements: JsxElement[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      elements.push({
        tag: node.tagName.getText(file),
        attributes: new Map(
          node.attributes.properties.flatMap((a) => (ts.isJsxAttribute(a) ? [[a.name.getText(file), a.initializer?.getText(file)] as const] : []))
        ),
        line: file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1,
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return elements;
}
