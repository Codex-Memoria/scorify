import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import ts from 'typescript';
import { codeSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');
/** Routes re-export their screen, and each catalogue game is a data file named after its game. */
const EXEMPT_FROM_DOCS = /^(app\/|catalog\/games\/)/;
const EXPORT_DECLARATION = /^export (?:default )?(?:async )?(?:abstract )?(?:function|const|class|interface|type|enum) (\w+)/;

describe('exports', () => {
  // Every export says what it is or does (docs/STYLE.md, « Commentaires »).
  it('carry a doc comment', () => {
    const undocumented = codeSources(SRC)
      .map((path) => relative(SRC, path))
      .filter((path) => !EXEMPT_FROM_DOCS.test(path))
      .flatMap((path) => undocumentedExports(readFileSync(join(SRC, path), 'utf8')).map((name) => `${path}: ${name}`));

    expect(undocumented).toEqual([]);
  });

  // A use case or a port is read member by member: each says what it does and what it throws.
  it('of services and ports carry a doc comment on every member', () => {
    const undocumented = codeSources(join(SRC, 'services')).flatMap((path) =>
      undocumentedMembers(path).map((name) => `${relative(SRC, path)}: ${name}`)
    );

    expect(undocumented).toEqual([]);
  });
});

describe('the export doc detector', () => {
  it('flags exports without a doc block right above them, line comments aside', () => {
    const source = [
      '/** Documented. */',
      'export const A = 1;',
      '/** Documented, with a lint note. */',
      '// eslint-disable-next-line no-console',
      'export function b() {}',
      '/** Detached. */',
      '',
      'export type C = string;',
      'export interface D {}',
    ].join('\n');

    expect(undocumentedExports(source)).toEqual(['C', 'D']);
  });
});

function undocumentedExports(source: string): string[] {
  const lines = source.split('\n');
  return lines.flatMap((line, i) => {
    const name = EXPORT_DECLARATION.exec(line)?.[1];
    if (name === undefined) return [];
    let above = i - 1;
    while (lines[above]?.trimStart().startsWith('//')) above -= 1;
    return lines[above]?.trimEnd().endsWith('*/') ? [] : [name];
  });
}

/** `Interface.member` for each operation without a doc block, in the file's service interfaces and, in ports.ts, every interface. */
function undocumentedMembers(path: string): string[] {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
  return source.statements.flatMap((node) => {
    if (!ts.isInterfaceDeclaration(node) || !isContract(node.name.text, path)) return [];
    return node.members
      .filter((member) => isOperation(member) && ts.getJSDocCommentsAndTags(member).length === 0)
      .map((member) => `${node.name.text}.${member.name?.getText(source) ?? '?'}`);
  });
}

/** Whether interface `name` of the file at `path` is read member by member: a `*Service`, or any interface of ports.ts. */
function isContract(name: string, path: string): boolean {
  return name.endsWith('Service') || path.endsWith('ports.ts');
}

/** A method, or a property holding a function: what a caller runs, not a field it reads. */
function isOperation(member: ts.TypeElement): boolean {
  return ts.isMethodSignature(member) || (ts.isPropertySignature(member) && member.type !== undefined && ts.isFunctionTypeNode(member.type));
}
