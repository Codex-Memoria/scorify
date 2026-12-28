import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { jsxElements, tsxSources } from '@/test/jsxSource';

const SRC = join(__dirname, '..');
const ANDROID_DELEGATE = join(
  SRC,
  '..',
  'node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/uimanager/ReactAccessibilityDelegate.kt'
);

/**
 * The roles Android's `accessibilityRole` takes, read from React Native's own enum: any other value makes
 * the native side throw « Invalid accessibility role value » and the app shows its red error screen,
 * though the JS types accept more (« status »).
 */
function androidRoles(): ReadonlySet<string> {
  const body = /enum class AccessibilityRole \{([^;]*);/.exec(readFileSync(ANDROID_DELEGATE, 'utf8'))?.[1];
  if (body === undefined) throw new Error('React Native does not declare AccessibilityRole where this test reads it');
  return new Set([...body.matchAll(/\b([A-Z]+)\b/g)].map(([, name]) => (name ?? '').toLowerCase()));
}

/** The string literals an attribute is given, as written: `"alert"`, or each branch of a condition. */
const literalsOf = (initializer: string | undefined): string[] =>
  [...(initializer ?? '').matchAll(/(["'])([a-z]+)\1/g)].map(([, , value]) => value ?? '');

/** Where each source gives a role that Android rejects, from the attributes that reach a native `accessibilityRole`. */
function rejectedRoles(allowed: ReadonlySet<string>, source: string): string[] {
  return jsxElements(source).flatMap((element) =>
    [...element.attributes]
      .filter(([name]) => name === 'accessibilityRole' || (name === 'role' && element.tag === 'Banner'))
      .flatMap(([, initializer]) => literalsOf(initializer))
      .filter((role) => !allowed.has(role))
      .map((role) => `${element.tag}:${element.line} ${role}`)
  );
}

describe('accessibility roles', () => {
  it('are all ones Android accepts, in every component of the app', () => {
    const allowed = androidRoles();

    const rejected = tsxSources(SRC).flatMap((path) =>
      rejectedRoles(allowed, readFileSync(path, 'utf8')).map((where) => `${relative(SRC, path)}: ${where}`)
    );

    expect(rejected).toEqual([]);
  });

  it('read the roles of React Native’s Android enum, which leave out « status »', () => {
    const allowed = androidRoles();

    expect(allowed.has('button')).toBe(true);
    expect(allowed.has('alert')).toBe(true);
    expect(allowed.has('status')).toBe(false);
  });
});

describe('the rejected role detector', () => {
  it('flags a role Android rejects, in a Banner or on a host view', () => {
    const allowed = androidRoles();
    const source = [
      'const a = <Banner role="status" label="x" />;',
      'const b = <View accessibilityRole="status" />;',
      'const c = <View accessibilityRole={open ? "tab" : "status"} />;',
      'const d = <Banner role="text" label="x" />;',
    ].join('\n');

    expect(rejectedRoles(allowed, source)).toEqual(['Banner:1 status', 'View:2 status', 'View:3 status']);
  });
});
