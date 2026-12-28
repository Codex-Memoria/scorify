import { describe, expect, it } from '@jest/globals';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** What `npm run lint`'s compiler check says about a folder holding `files`, and whether it passed. */
function checkOf(files: Record<string, string>): { passed: boolean; output: string } {
  const dir = mkdtempSync(join(tmpdir(), 'compiler-probe-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  try {
    return { passed: true, output: execFileSync(process.execPath, ['scripts/check-react-compiler.mjs', dir], { encoding: 'utf8', stdio: 'pipe' }) };
  } catch (e) {
    // execFileSync throws on a non-zero exit, with the script's error output attached.
    return { passed: false, output: typeof e === 'object' && e !== null && 'stderr' in e ? String(e.stderr) : String(e) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// Components, as the compiler takes them: functions named in capitals that return JSX.
const GOOD = 'export function Good({ n }: { n: number }) {\n  return <>{n + 1}</>;\n}\n';
const SKIPPED =
  'export function Probe({ isValid = (v: number) => v > 0, n }: { isValid?: (v: number) => boolean; n: number }) {\n  return <>{isValid(n)}</>;\n}\n';

const OPTED_OUT = "export function Probe({ n }: { n: number }) {\n  'use no memo';\n  return <>{n + 1}</>;\n}\n";

describe('React Compiler check', () => {
  it('passes code the compiler compiles, counting each function once', () => {
    expect(checkOf({ 'Good.tsx': GOOD })).toEqual({
      passed: true,
      output: 'React Compiler: 1 functions compiled, none skipped.\n',
    });
  });

  it('fails on a function the compiler would skip, naming its line once', () => {
    const { passed, output } = checkOf({ 'Probe.tsx': SKIPPED });

    expect(passed).toBe(false);
    expect(output).toMatch(/skips 1 function\(s\)/);
    expect(output.match(/Probe\.tsx:1: /g)).toHaveLength(1);
  });

  it("fails on a function opted out with 'use no memo', naming the directive as the reason", () => {
    const { passed, output } = checkOf({ 'Probe.tsx': OPTED_OUT });

    expect(passed).toBe(false);
    expect(output).toContain("Probe.tsx:1: opted out by a 'use no memo'");
  });
});
