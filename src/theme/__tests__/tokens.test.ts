import { describe, expect, it } from '@jest/globals';
import { readFileSync } from 'fs';
import { join, relative } from 'path';
import { codeSources } from '@/test/jsxSource';
import { required } from '@/test/required';

const ROOT = join(__dirname, '../../..');
/** Folders holding screens and components: routes, features, shared components and the design system. */
const SCANNED = ['src/app', 'src/features', 'src/components', 'src/ui'];
/** A hex colour or an `rgb`, `rgba`, `hsl` or `hsla` call; named colours are not searched. */
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(/i;
/** Drawings with their own fixed palette (backdrop scenes, pieces of the games): files or folders. */
const FIXED_PALETTE_PATHS = ['src/ui/scenes/', 'src/ui/icons/pieces/'];
/** Drawings laid out in their own coordinates (backdrop scenes, pieces of the games, the logo's « i »): files or folders. */
const OWN_COORDINATE_PATHS = ['src/ui/scenes/', 'src/ui/icons/pieces/', 'src/ui/brand/LetterI.tsx'];
/** Drawings of real objects that keep their own corners, strokes and shades whatever the theme: playing cards, theme miniatures, dice, the dartboard. */
const OBJECT_DRAWINGS = [
  'src/features/round-entry/uno/components/CardButton.tsx',
  'src/features/round-entry/uno/components/HandFan.tsx',
  'src/features/round-entry/tarot/components/OudlerCards.tsx',
  'src/features/round-entry/uno/components/CardGlyph.tsx',
  'src/features/settings/components/ThemePreview.tsx',
  'src/features/round-entry/yams/components/YamsDie.tsx',
  'src/features/round-entry/darts/components/Dartboard.tsx',
  'src/features/round-entry/darts/components/SectorZoom.tsx',
];
/**
 * Lettering drawn at the size of a shape, the only text sized in points rather than by a type role
 * (decision 0007): podium ranks and suits, card faces, big scores, the dealer badge, avatar initials, the logo.
 */
const LETTERING = [
  'src/features/play/components/PodiumStep.tsx',
  'src/features/round-entry/tarot/components/OudlerCards.tsx',
  'src/features/round-entry/components/BigScore.tsx',
  'src/features/round-entry/uno/components/CardGlyph.tsx',
  'src/components/DealerBadge.tsx',
  'src/ui/display/Avatar.tsx',
  'src/ui/brand/Logo.tsx',
];
/** A text size in points: `size={{ pt: … }}`. */
const POINT_SIZE = /\bsize=\{\{\s*pt:/;
/** A corner in points: a radius or corner constant, a `radius` key of a look table, or a border radius other than 0. */
const FIXED_RADIUS = /\bconst \w*(?:RADIUS\w*|CORNER(?:_PT)?)\s*=\s*\d|\bradius\w*:\s*\d|\bborder\w*Radius:\s*[1-9]/;
/**
 * A spacing, size, text or radius key, in a style (`height: …`) or as a prop (`paddingTop={…}`), and its
 * value; `pt` is a text size outside the type scale, which must be named too.
 */
const POINT_VALUE =
  /\b(?:padding\w*|margin\w*|gap|rowGap|columnGap|width|height|\w+(?:Width|Height)(?:Pt)?|top|left|right|bottom|fontSize|lineHeight|letterSpacing|border\w*Radius|border\w*Width|strokeWidth|textShadowRadius|hitSlop|size|pt)(?::\s*|=\{)([^,}]*)/g;
const STRING = /'[^']*'|"[^"]*"|`[^`]*`/g;
/** A number standing for points: neither a factor (`* 0.5`, `/ 2`) nor part of a name. */
const POINTS = /(?<![\w.*/] ?)\b\d+(?:\.\d+)?\b(?! ?[*/])/g;

/** Every `path:line  code` of the SCANNED folders matching `offends`, outside the `exempt` files and folders. */
function offendingLines(exempt: string[], offends: (line: string, lines: readonly string[], lineIndex: number) => boolean): string[] {
  return SCANNED.flatMap((dir) => codeSources(join(ROOT, dir)))
    .map((path) => relative(ROOT, path))
    .filter((path) => !exempt.some((place) => path.startsWith(place)))
    .flatMap((path) =>
      readFileSync(join(ROOT, path), 'utf8')
        .split('\n')
        .flatMap((line, lineIndex, lines) => (offends(line, lines, lineIndex) ? [`${path}:${lineIndex + 1}  ${line.trim()}`] : []))
    );
}

const isComment = (line: string) => /^\s*(\/\/|\*|\/\*)/.test(line);
const isNamedConstant = (line: string) => /^(export )?const [A-Z_]+(?::[^=]+)? = /.test(line);
/** Line `lineIndex` of `lines`, which the scans only read within the file. */
const lineAt = (lines: readonly string[], lineIndex: number): string => required(lines[lineIndex], `line ${lineIndex + 1}`);
/** Inside a named constant (`const NAME = …`), on its first line or in the object it spans. */
function isInNamedConstant(lines: readonly string[], lineIndex: number): boolean {
  let j = lineIndex;
  // `/^\S/`: a line that starts at column 0 opens a top-level statement; the lines of an object are indented.
  while (j > 0 && !/^\S/.test(lineAt(lines, j))) j--;
  return isNamedConstant(lineAt(lines, j));
}

/** Each spacing, size, text size or radius of `line` written in points, other than 0 and the 1 pt hairline. */
function pointLiterals(line: string): string[] {
  return [...line.matchAll(POINT_VALUE)]
    .flatMap(([, value]) => (value === undefined ? [] : [...value.replace(STRING, '').matchAll(POINTS)].map(([points]) => points)))
    .filter((points) => points !== '0' && points !== '1');
}

/** A named constant under a comment, alone or in a run of constants sharing it. */
function isCommentedConstant(lines: readonly string[], lineIndex: number): boolean {
  let j = lineIndex;
  while (j >= 0 && isNamedConstant(lineAt(lines, j))) j--;
  return j < lineIndex && j >= 0 && isComment(lineAt(lines, j));
}

describe('theme tokens', () => {
  // Screens and components take colours from the theme. A fixed colour is allowed only as a named
  // constant (`const NAME = …`) under a comment saying why, or in the art files.
  it('screens and components use no inline colour literals', () => {
    expect(
      offendingLines(FIXED_PALETTE_PATHS, (line, lines, lineIndex) => COLOR.test(line) && !isComment(line) && !isCommentedConstant(lines, lineIndex))
    ).toEqual([]);
  });

  // Spacings, sizes, text and radii come from the theme's scales (decision 0007): a number in points
  // is allowed only as a named constant (`const NAME = …`), or in the drawings.
  it('screens and components write no spacing, size, text size or radius in points', () => {
    expect(
      offendingLines(
        [...OWN_COORDINATE_PATHS, ...OBJECT_DRAWINGS],
        (line, lines, lineIndex) => !isComment(line) && !isInNamedConstant(lines, lineIndex) && pointLiterals(line).length > 0
      )
    ).toEqual([]);
  });

  // Corners come from the theme's radii, which the pixel theme sets to 0 (decision 0007), even in a
  // named constant; a circle takes half its size.
  it('screens and components round corners by the theme, not by a number of their own', () => {
    expect(offendingLines([...OWN_COORDINATE_PATHS, ...OBJECT_DRAWINGS], (line) => !isComment(line) && FIXED_RADIUS.test(line))).toEqual([]);
  });

  // Text takes a type role; points are for lettering drawn at the size of a shape.
  it('screens and components size text by type roles outside lettering', () => {
    expect(offendingLines([...OWN_COORDINATE_PATHS, ...LETTERING], (line) => !isComment(line) && POINT_SIZE.test(line))).toEqual([]);
  });
});
