import { describe, expect, it } from '@jest/globals';
import { contrastRatio, shownOver, strokeOn } from '@/theme/color';
import type { Theme } from '@/theme/theme.types';
import { accessibleThemeIds, themeList } from '@/theme/themes';

/** Text colour on the background it is drawn on, as used by the screens. */
const TEXT_PAIRS: [string, (c: Theme['colors']) => [string, string]][] = [
  ['text on cards', (c) => [c.text, c.surface]],
  ['muted text on cards', (c) => [c.textMuted, c.surface]],
  ['text on alternate cards', (c) => [c.text, c.surfaceAlt]],
  ['muted text on alternate cards', (c) => [c.textMuted, c.surfaceAlt]],
  ['text on the page', (c) => [c.onBg, c.bg]],
  ['muted text on the page', (c) => [c.onBgMuted, c.bg]],
  ['text on the header', (c) => [c.onHero, c.hero]],
  ['muted text on the header', (c) => [c.heroMuted, c.hero]],
  ['segment text on the header', (c) => [c.heroSegText, c.hero]],
  ['primary button', (c) => [c.onPrimary, c.primary]],
  ['links on cards', (c) => [c.accent, c.surface]],
  ['chips', (c) => [c.chipText, c.chipBg]],
  ['success text', (c) => [c.successText, c.surface]],
  ['danger text', (c) => [c.danger, c.surface]],
  ['delete buttons', (c) => [c.onDanger, c.danger]],
  ['warning banner', (c) => [c.warningText, c.warningBg]],
  ['active tab', (c) => [c.tabActive, c.tabBar]],
  ['inactive tab', (c) => [c.tabInactive, c.tabBar]],
  ['text on the stage', (c) => [c.stage.text, c.stage.bg]],
  ['muted text on the stage', (c) => [c.stage.muted, c.stage.bg]],
  ["the winner's colour on the stage", (c) => [c.stage.highlight, c.stage.bg]],
  ['strong chip', (c) => [c.strongChip.fg, c.strongChip.bg]],
  ['strong chip on the header', (c) => [c.heroStrongChip.fg, c.heroStrongChip.bg]],
  ["text on the winner's colour", (c) => [c.stage.onHighlight, c.stage.highlight]],
  ['selected chip', (c) => [c.selected.fg, c.selected.bg]],
  // A start tile's skin draws only in this shade, so the title is read over it as well as over the fill.
  ['saved-games tile title on its skin', (c) => [c.onHero, c.startTileShade.fromGame]],
  ['quick tile title on its skin', (c) => [c.onPrimary, c.startTileShade.quick]],
  ['text on a primary tint', (c) => [c.text, c.primaryTint]],
  ['muted text on a primary tint', (c) => [c.textMuted, c.primaryTint]],
  ['text on a strong primary tint', (c) => [c.text, c.primaryTintStrong]],
  ['text on the tint of a marked state', (c) => [c.text, c.selectedTint]],
  ['text behind sheets', (c) => [c.backdropText, c.backdrop]],
  ['add points button', (c) => [c.gain.fg, c.gain.bg]],
  ['take points button', (c) => [c.loss.fg, c.loss.bg]],
];

/** Text the theme's controls and palette draw, each pair as the screens use it. */
const CONTROL_PAIRS: [string, (t: Theme) => [string, string][]][] = [
  [
    'segment text on its track',
    (t) => [
      [t.segment.surface.text, shownOver(t.segment.surface.track, t.colors.surface)],
      [t.segment.hero.text, shownOver(t.segment.hero.track, t.colors.hero)],
    ],
  ],
  ['chosen segment', (t) => [t.segment.surface, t.segment.hero].map((s): [string, string] => [s.on.fg, s.on.bg])],
  [
    'labels on the dartboard, and its numbers round it',
    ({ colors: { dartboard: d } }) => [...[d.dark, d.light, d.red, d.green].map((p): [string, string] => [p.fg, p.bg]), [d.dark.fg, d.surround]],
  ],
  ['the words of the home screen’s buttons, on the page', ({ colors: c }) => [[c.homeAction.label, shownOver(c.homeAction.bg, c.bg)]]],
  ['the word and the plus of an action drawn on the page', ({ colors: c }) => [[c.pageAction.ink, c.bg]]],
  ['the round of the game in progress on the home screen', ({ colors: c }) => [[c.runningBadge.fg, c.runningBadge.bg]]],
  [
    'text on the card of the game in progress',
    ({ colors: c }) => [c.runningCard.fg, c.runningLabel, c.runningLine].map((fg): [string, string] => [fg, c.runningCard.bg]),
  ],
  [
    'text on a stage panel',
    ({ colors: { stage } }) =>
      [stage.text, stage.muted, stage.highlight, stage.silver, stage.bronze].map((fg): [string, string] => [fg, shownOver(stage.panel, stage.bg)]),
  ],
  // The palettes set the metals of the score list's medal borders at 4.5:1 against the card.
  ['medals on cards', ({ colors: c }) => Object.values(c.medalOnSurface).map((metal): [string, string] => [metal, c.surface])],
];

/** Placeholders are text, and one stands as the only label of a field: held to AA in every theme (WCAG 1.4.3). */
const PLACEHOLDER_PAIRS: [string, (c: Theme['colors']) => [string, string]][] = [['placeholders', (c) => [c.placeholder, c.surface]]];

/** Hints and the outlines of controls: not text, but they must still be seen (WCAG 1.4.11). */
const HINT_PAIRS: [string, (c: Theme['colors']) => [string, string]][] = [
  // A field is a card-coloured box on a card: its border is all that shows it; the Toggle's off track is drawn in it too.
  ['field borders and the off switch', (c) => [c.inputBorder, c.surface]],
  // The knob is the switch's only mark of its state: it must show on either track.
  ['switch knob on the off track', (c) => [c.switchKnob, c.inputBorder]],
  ['switch knob on the on track', (c) => [c.switchKnob, c.selected.bg]],
  // A guest's dashed outline says « guest »: it stands out from the badge's fill (where it sits is checked below).
  ['guest outline on its badge', (c) => [c.guest.border, c.guest.bg]],
  // WCAG 1.4.11: a chosen chip must stand out from the card it sits on, not only by its text.
  ['chosen chip on cards', (c) => [c.selected.bg, c.surface]],
  // The replay card is a surface card: its round badge must stand out from it, and its icon from the badge.
  ['round of the replay card against the card', (c) => [c.replayBadge.bg, c.surface]],
  ['icon of the replay card on its round', (c) => [c.replayBadge.fg, c.replayBadge.bg]],
  // The dashed ring of an action drawn on the page, such as « Ajouter » among a new game's players.
  ['ring of an action on the page', (c) => [c.pageAction.ring, c.bg]],
  // Each start tile stands out from the page through its fill or, where a fill blends in, through the pair's edge.
  ['saved-games tile against the page', (c) => [c.startTileEdge ?? c.hero, c.bg]],
  ['quick tile against the page', (c) => [c.startTileEdge ?? c.primary, c.bg]],
  // The live podium's metals edge the steps and set their 28 dp place digits (the ranking list's 4.5:1 digits are in CONTROL_PAIRS).
  ['silver on the stage', (c) => [c.stage.silver, c.stage.bg]],
  ['bronze on the stage', (c) => [c.stage.bronze, c.stage.bg]],
  // A dartboard's rings stand out from the singles beside them and from the surround that edges them.
  ...(['red', 'green'] as const).flatMap((ring): [string, (c: Theme['colors']) => [string, string]][] => [
    [`${ring} ring beside a dark single`, (c) => [c.dartboard[ring].bg, c.dartboard.dark.bg]],
    [`${ring} ring beside a light single`, (c) => [c.dartboard[ring].bg, c.dartboard.light.bg]],
    [`${ring} ring on the board's surround`, (c) => [c.dartboard[ring].bg, c.dartboard.surround]],
  ]),
  ...(['common', 'rare', 'epic', 'legendary'] as const).flatMap((r): [string, (c: Theme['colors']) => [string, string]][] => [
    [`${r} title on cards`, (c) => [c.rarityOnSurface[r], c.surface]],
    [`${r} title on the stage`, (c) => [c.rarity[r], c.stage.bg]],
  ]),
];

/** Initials and names on each player's colour: text, held to the theme's text level. */
const playerPairs = (c: Theme['colors']): typeof TEXT_PAIRS =>
  c.players.map((p, i) => [`initials and names on player colour ${i + 1}`, () => [p.fg, p.bg]]);

/** Each player's line on the score chart, as drawn on the chart's card: a graphic, held to 3:1 (WCAG 1.4.11). */
const chartLinePairs = (c: Theme['colors']): typeof TEXT_PAIRS =>
  c.players.map((p, i) => [`chart line in player colour ${i + 1}`, () => [strokeOn(p.bg, c.surface, c.text), c.surface]]);

// The accessible themes hold their text, player colours included, to AAA; their controls, to AA like the others.
const LEVELS: [string, readonly Theme[], number][] = [
  ['every theme meets WCAG AA contrast', themeList, 4.5],
  ['the accessible themes meet WCAG AAA contrast on text', themeList.filter((t) => accessibleThemeIds.includes(t.id)), 7],
];

describe.each(LEVELS)('%s', (_title, themes, textMin) => {
  it.each(themes.map((t) => [t.id, t] as const))('%s', (_id, theme) => {
    const failures: string[] = [];
    const check = (pairs: typeof TEXT_PAIRS, min: number) => {
      for (const [name, pick] of pairs) {
        // contrastRatio throws on a translucent colour: text pairs must be opaque to be measured.
        const [fg, bg] = pick(theme.colors);
        const ratio = contrastRatio(fg, bg);
        if (ratio < min) failures.push(`${name}: ${ratio.toFixed(2)} (${fg} on ${bg}, needs ${min})`);
      }
    };
    check(TEXT_PAIRS, textMin);
    check(playerPairs(theme.colors), textMin);
    check(PLACEHOLDER_PAIRS, 4.5);
    check(HINT_PAIRS, 3);
    check(chartLinePairs(theme.colors), 3);
    // The game in progress is a card with no edge: its fill alone sets it apart from the page, unless it is
    // a surface card, which stands on the page as every card does.
    const { runningCard, surface, bg } = theme.colors;
    if (runningCard.bg !== surface) check([['card of the game in progress against the page', () => [runningCard.bg, bg]]], 3);
    // A guest's badge sits on the sheet's cards and on the new game's page: its fill or its outline sets it apart from each.
    const { guest } = theme.colors;
    for (const [where, back] of [
      ['cards', surface],
      ['the page', bg],
    ] as const) {
      const [edge, ratio] = [guest.bg, guest.border].map((fg) => [fg, contrastRatio(fg, back)] as const).reduce((a, b) => (b[1] > a[1] ? b : a));
      if (ratio < 3) failures.push(`guest badge on ${where}: ${ratio.toFixed(2)} (${edge} on ${back}, needs 3)`);
    }
    for (const [name, pick] of CONTROL_PAIRS) {
      for (const [fg, bg] of pick(theme)) {
        const ratio = contrastRatio(fg, bg);
        if (ratio < 4.5) failures.push(`${name}: ${ratio.toFixed(2)} (${fg} on ${bg}, needs 4.5)`);
      }
    }
    expect(failures).toEqual([]);
  });
});
