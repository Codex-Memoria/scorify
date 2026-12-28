import { readFileSync } from 'fs';
import ts from 'typescript';

const LITERALS = new Set([
  ts.SyntaxKind.StringLiteral,
  ts.SyntaxKind.NoSubstitutionTemplateLiteral,
  ts.SyntaxKind.TemplateHead,
  ts.SyntaxKind.TemplateMiddle,
  ts.SyntaxKind.TemplateTail,
]);

/** The source text of every string literal in a file, quotes and template delimiters included; code and comments left out. */
export function stringsOf(path: string): string[] {
  const source = parse(path);
  const texts: string[] = [];
  const walk = (node: ts.Node): void => {
    if (LITERALS.has(node.kind)) texts.push(node.getText(source));
    ts.forEachChild(node, walk);
  };
  walk(source);
  return texts;
}

/** The source text of the string literals given to the properties named `key`, as the catalogue gives each language its text. */
export function propertyStringsOf(path: string, key: string): string[] {
  const source = parse(path);
  const texts: string[] = [];
  const walk = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) && node.name.getText(source) === key && LITERALS.has(node.initializer.kind))
      texts.push(node.initializer.getText(source));
    ts.forEachChild(node, walk);
  };
  walk(source);
  return texts;
}

function parse(path: string): ts.SourceFile {
  return ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
}
