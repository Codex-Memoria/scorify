import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import ts from 'typescript';
import { tsxSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');
/** The components that take a press. */
const PRESSABLES = new Set(['Pressable', 'Tappable', 'Card', 'IconButton']);
/** What shows text inside a control: its name for voice control and screen readers when it has no label of its own. */
const SHOWS_TEXT = /<(Body|Text|Label|Score|Title|InlineScore)\b|\{(children|label|title|text)\}/;

describe('pressable controls', () => {
  // Voice control says what it sees on a control or its accessible name: an icon alone has neither.
  it('have a label or show text, never an icon alone', () => {
    const bare = tsxSources(SRC).flatMap((path) => unnamedPressables(readFileSync(path, 'utf8')).map((line) => `${relative(SRC, path)}:${line}`));

    expect(bare).toEqual([]);
  });
});

describe('the unnamed pressable detector', () => {
  it('flags a pressable that holds an icon and no name', () => {
    const source = [
      'const a = <Tappable onPress={go}><Plus size={20} /></Tappable>;',
      'const b = <Tappable onPress={go} accessibilityLabel="Ajouter"><Plus size={20} /></Tappable>;',
      'const c = <Pressable onPress={go}><Body>Ajouter</Body></Pressable>;',
      'const d = <IconButton onPress={go}><Plus size={20} /></IconButton>;',
      'const e = <Card><Plus size={20} /></Card>;',
    ].join('\n');

    expect(unnamedPressables(source)).toEqual([1, 4]);
  });
});

/** The lines of the pressables in `source` that have no label and no text inside. */
function unnamedPressables(source: string): number[] {
  const file = ts.createSourceFile('view.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const lines: number[] = [];
  const visit = (node: ts.Node): void => {
    const opening = openingOf(node);
    if (opening && isUnnamedPressable(opening, node.getText(file))) lines.push(file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1);
    ts.forEachChild(node, visit);
  };
  visit(file);
  return lines;
}

/** The opening tag of a JSX element, whether it has children or not. */
function openingOf(node: ts.Node): ts.JsxOpeningLikeElement | undefined {
  if (ts.isJsxElement(node)) return node.openingElement;
  return ts.isJsxSelfClosingElement(node) ? node : undefined;
}

function isUnnamedPressable(opening: ts.JsxOpeningLikeElement, text: string): boolean {
  const tag = opening.tagName.getText();
  const names = new Set(opening.attributes.properties.flatMap((a) => (ts.isJsxAttribute(a) ? [a.name.getText()] : [])));
  const pressable = PRESSABLES.has(tag) && (names.has('onPress') || tag === 'IconButton');
  return pressable && !names.has('accessibilityLabel') && !names.has('label') && !SHOWS_TEXT.test(text);
}
