import { describe, expect, it } from '@jest/globals';
import { existsSync, readFileSync } from 'fs';
import { join, relative } from 'path';
import { codeSources } from '@/test/jsxSource';
import { required } from '@/test/required';

const ROOT = join(__dirname, '../../..');
/** Folders holding screens and components: routes, features, shared components and the design system. */
const SCANNED = ['src/app', 'src/features', 'src/components', 'src/ui'];
/** A hex colour or an `rgb`, `rgba`, `hsl` or `hsla` call; named colours are not searched. */
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(/i;
/** Drawings with their own fixed palette (backdrop scenes): files or folders. */
const FIXED_PALETTE_PATHS = ['src/ui/scenes/'];
/** Hex digits glued to a colour (`${c}59`, c + '29'): wrong on anything but #RRGGBB, where withAlpha checks. */
const HEX_SUFFIX = /\}[0-9a-f]{2}(?![0-9a-z])|\+ ?'[0-9a-f]{2}'/i;
/** Drawings laid out in their own coordinates (backdrop scenes, the logo's « i »): files or folders. */
const OWN_COORDINATE_PATHS = ['src/ui/scenes/', 'src/ui/brand/LetterI.tsx'];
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
/** A line height or letter spacing set otherwise than from the type scale's leading and tracking. */
const OFF_SCALE_TYPE = /\b(?:lineHeight|letterSpacing):(?!\s*(?:lineHeightOf|trackingOf)\()/;
/** The primitives that set text from the type scale. */
const TYPE_SCALE_SOURCES = ['src/ui/typography/'];
/** A tint or translucency by a ratio written inline: `blend(a, b, 0.14)`, `withAlpha(c, 0.5)`. */
const TINT_RATIO = /\b(?:blend|withAlpha)\([^()]*(?:\([^()]*\))?[^()]*,\s*0?\.\d+\s*\)/;
/** An opacity written as a number for a state: pressed or disabled, or any opacity chosen by a condition. */
const STATE_OPACITY = /\b(?:pressed|disabled)\b[^,;]*(?:\?\s*|opacity:\s*)0?\.\d|\bopacity:[^,;]*\?[^,;]*(?<![\w.])0?\.\d/;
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
  // An exemption naming a file that was renamed or deleted guards nothing and fails on the file's new name.
  it('every exempt file or folder exists', () => {
    const exempt = [...FIXED_PALETTE_PATHS, ...OWN_COORDINATE_PATHS, ...OBJECT_DRAWINGS, ...LETTERING, ...TYPE_SCALE_SOURCES];

    expect(exempt.filter((place) => !existsSync(join(ROOT, place)))).toEqual([]);
  });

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

  // Intermediate radii are named by the theme (controlLarge, cardInner…), never nudged by a component.
  it('screens and components never call nudgeRadius', () => {
    expect(offendingLines([], (line) => /\bnudgeRadius\(/.test(line) && !isComment(line))).toEqual([]);
  });

  // Text takes a type role; points are for lettering drawn at the size of a shape.
  it('screens and components size text by type roles outside lettering', () => {
    expect(offendingLines([...OWN_COORDINATE_PATHS, ...LETTERING], (line) => !isComment(line) && POINT_SIZE.test(line))).toEqual([]);
  });

  // Pressed and disabled states fade by the theme's opacities, the same on every control.
  it('screens and components fade pressed and disabled controls by the theme', () => {
    expect(offendingLines([...OWN_COORDINATE_PATHS, ...OBJECT_DRAWINGS], (line) => STATE_OPACITY.test(line) && !isComment(line))).toEqual([]);
  });

  // Lines and letters are spaced by the type scale's leading and tracking; lettering drawn at the size of a shape sets its own.
  it('screens and components space lines and letters by the type scale', () => {
    expect(
      offendingLines([...FIXED_PALETTE_PATHS, ...LETTERING, ...TYPE_SCALE_SOURCES], (line) => OFF_SCALE_TYPE.test(line) && !isComment(line))
    ).toEqual([]);
  });

  // Tints behind text are theme tokens held to contrast (decision 0005); another tint names its ratio.
  it('screens and components tint by the theme or by a named ratio', () => {
    expect(offendingLines(FIXED_PALETTE_PATHS, (line) => TINT_RATIO.test(line) && !isComment(line))).toEqual([]);
  });

  it('screens and components make colours translucent with withAlpha', () => {
    expect(offendingLines([], (line) => HEX_SUFFIX.test(line) && !isComment(line))).toEqual([]);
  });
});

describe('the token detectors', () => {
  it('flag a colour written as a hex or an rgb, rgba, hsl or hsla call', () => {
    const planted = [
      "backgroundColor: '#ff0000',",
      "color: '#FFF'",
      'fill="rgb(10, 20, 30)"',
      "borderColor: 'rgba(0,0,0,0.2)'",
      "shadowColor: 'hsl(10, 50%, 50%)'",
      "tint: 'hsla(10, 50%, 50%, 0.5)'",
    ];
    const allowed = ['backgroundColor: th.colors.surface,', 'fill={withAlpha(th.colors.primary, TARGET_BAND_ALPHA)}', 'const c = formatArgb(value);'];

    expect(planted.filter((line) => COLOR.test(line))).toEqual(planted);
    expect(allowed.filter((line) => COLOR.test(line))).toEqual([]);
  });

  it('flag a radius in points, written inline, in a named constant or in a look table', () => {
    const planted = [
      'const CARD_RADIUS_PT = 14;',
      'const DIE_CORNER_PT = 4;',
      '  classic: { markWidth: 20, radius: 12 },',
      'const BAR = { widthPt: 14, radiusPt: 4 };',
      '  borderRadius: 6,',
    ];
    const allowed = [
      'const CORNER_SIZE_PT = 18;',
      '  borderRadius: th.radius.card,',
      '  borderRadius: SIZE_PT / 2,',
      '  borderRadius: 0,',
      '  borderRadius: th.radius.controlLarge,',
    ];
    expect(planted.filter((line) => FIXED_RADIUS.test(line))).toEqual(planted);
    expect(allowed.filter((line) => FIXED_RADIUS.test(line))).toEqual([]);
  });

  it('tell a spacing in points from scale steps, hairlines, factors and named constants', () => {
    const planted = [
      'style={{ height: 34 }}',
      '<Hero paddingTop={52}>',
      'paddingTop: statusBarHeight + 8,',
      'marginTop: -4, gap: 6',
      'fontSize: 15, lineHeight: 21',
      'borderRadius: 999',
      'size={{ pt: 72 }}',
      '<Sheet maxHeightPt={72} />',
    ];
    const allowed = [
      'style={{ height: th.size.pill, top: 0 }}',
      'borderBottomWidth: 1, marginTop: -1',
      'width: size * 0.5',
      "width: '50%'",
      'borderRadius: th.radius.pill',
      'size={{ pt: SCORE_PT }}',
    ];

    expect([planted.map(pointLiterals), allowed.map(pointLiterals)]).toEqual([
      [['34'], ['52'], ['8'], ['4', '6'], ['15', '21'], ['999'], ['72'], ['72']],
      [[], [], [], [], [], []],
    ]);
    expect(isInNamedConstant(['const CARD = {', '  width: 84,', '};'], 1)).toBe(true);
    expect(isInNamedConstant(['const LOOKS: Readonly<Record<Id, Look>> = {', '  classic: { markWidth: 20 },', '};'], 1)).toBe(true);
  });

  it('flag a line height or letter spacing off the type scale', () => {
    const planted = ['style={{ lineHeight: TITLE_LINE_HEIGHT_PT }}', 'letterSpacing: 1.3,', 'lineHeight: th.type.title + 4'];
    const allowed = [
      'leading="snug"',
      "letterSpacing: trackingOf(th.type.footnote, 'wide')",
      "{ lineHeight: lineHeightOf(th.type.headline, 'snug') }",
    ];
    expect(planted.filter((line) => OFF_SCALE_TYPE.test(line))).toEqual(planted);
    expect(allowed.filter((line) => OFF_SCALE_TYPE.test(line))).toEqual([]);
  });

  it('flag a tint ratio written inline', () => {
    const planted = ['bg: blend(th.colors.surface, th.colors.primary, 0.14),', 'fill={withAlpha(th.colors.primary, .5)}'];
    const allowed = [
      'bg: th.colors.primaryTint,',
      'fill={withAlpha(th.colors.primary, TARGET_BAND_ALPHA)}',
      'blend(th.colors.surface, playerColor(th, 2).bg, TINT)',
    ];
    expect(planted.filter((line) => TINT_RATIO.test(line))).toEqual(planted);
    expect(allowed.filter((line) => TINT_RATIO.test(line))).toEqual([]);
  });
});
