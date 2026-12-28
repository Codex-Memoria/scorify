import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { transformSync } from '@babel/core';
import reactCompiler from 'babel-plugin-react-compiler';

/**
 * Runs the React Compiler over `src`, or the folders given, and fails on any function it skips, cannot compile or finds opted out in its body.
 * The app build leaves such a function uncompiled without a word; a file-level directive is not seen (its functions still log as compiled).
 */

const ROOT = join(import.meta.dirname, '..');
/** Folders that hold no shipped code: tests, their helpers and the benches. */
const SKIPPED = new Set(['__tests__', 'test', 'bench']);

/**
 * The TypeScript sources under `dir`, tests and their helpers left out.
 * @param {string} dir - the folder to walk
 * @returns {string[]} the paths of its .ts and .tsx files
 */
function sourcesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : sourcesIn(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

/** The logger events that leave a function uncompiled. */
const SKIP_KINDS = new Set(['CompileError', 'CompileSkip', 'PipelineError']);

/**
 * Why the compiler skipped a function, from its logger event: `detail` for a CompileError, `data` (the
 * error's stack, whose first line is its message) for a PipelineError.
 * @param {{ kind: string, data?: string, detail?: { reason?: string, options?: { reason?: string } } }} event - a skip event
 * @returns {string} the reason, or the event's kind when the compiler gives none
 */
function reasonOf(event) {
  // The compiler's own reason for a skip interpolates the directive node: it reads '[object Object]'.
  if (event.kind === 'CompileSkip') return "opted out by a 'use no memo' or 'use no forget' directive";
  return event.data?.split('\n')[0] ?? event.detail?.reason ?? event.detail?.options?.reason ?? event.kind;
}

const dirs = process.argv.length > 2 ? process.argv.slice(2).map((dir) => resolve(dir)) : [join(ROOT, 'src')];
/** By function, `file:line` (the line of its body when a directive opts it out), the reasons it was skipped; one function may raise several. */
const skipped = new Map();
const compiled = new Set();
for (const file of dirs.flatMap(sourcesIn)) {
  transformSync(readFileSync(file, 'utf8'), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['jsx', 'typescript'] },
    plugins: [
      [
        reactCompiler,
        {
          panicThreshold: 'none',
          logger: {
            /** @param {string | null} _file @param {Parameters<typeof reasonOf>[0] & { fnLoc?: { start: { line: number } } | null }} event */
            logEvent(_file, event) {
              const at = `${relative(ROOT, file)}:${event.fnLoc?.start.line ?? '?'}`;
              if (event.kind === 'CompileSuccess') compiled.add(at);
              if (SKIP_KINDS.has(event.kind)) skipped.set(at, [...(skipped.get(at) ?? []), reasonOf(event)]);
            },
          },
        },
      ],
    ],
  });
}

if (skipped.size > 0) {
  const lines = [...skipped].map(([at, reasons]) => `${at}: ${[...new Set(reasons)].join('; ')}`);
  console.error(`The React Compiler skips ${skipped.size} function(s); fix the code it cannot compile, or drop the opt-out:\n${lines.join('\n')}`);
  process.exit(1);
}
console.log(`React Compiler: ${compiled.size} functions compiled, none skipped.`);
