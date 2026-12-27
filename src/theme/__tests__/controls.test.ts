import { describe, expect, it } from '@jest/globals';
import { blend, contrastRatio, shownOver } from '@/theme/color';
import { shadowDropPt } from '@/theme/controls';
import type { PlayerColor, ThemeId } from '@/theme/theme.types';
import { cards, classic, themeList, themes } from '@/theme/themes';

describe('derived control looks', () => {
  it('outlines controls with the card border, or the translucent text colour without one', () => {
    expect(classic.colors.outline).toBe('#13283A59');
    expect(classic.colors.outlineSoft).toBe('#13283A40');
    expect(themes.pixel.colors.outline).toBe(themes.pixel.colors.cardBorder);
  });

  it('adds the neon glow to card shadows, and drops the shadow of outlined high-contrast cards', () => {
    expect(themes.galaxy.shadow.card).toContain('#4DA6FF66');
    expect(themes.contrast.shadow.card).toBeUndefined();
    expect(classic.shadow.card).toBe('0 1px 2px rgba(19,40,58,0.05), 0 4px 12px rgba(19,40,58,0.07)');
  });

  it('keeps every theme’s button at 48 points or more: the least height of a dialog button', () => {
    expect(themeList.filter((th) => th.button.height < 48).map((th) => th.id)).toEqual([]);
  });

  it('gives the primary button a solid relief when the theme has one', () => {
    expect(themes.pixel.button.primary.shadow).toBe('0 5px 0 #B06A2B');
    expect(classic.button.primary.shadow).toBe(classic.shadow.button);
  });

  it('draws the danger button as the primary face in the danger colours, with no relief or glow of the primary colour, in every theme', () => {
    for (const th of themeList) {
      const { primary, danger } = th.button;
      expect(danger).toEqual({
        ...primary,
        bg: th.colors.danger,
        fg: th.colors.onDanger,
        shadow: th.shadow.button,
        relief: shadowDropPt(th.shadow.button),
      });
    }
  });

  it('gives each button the relief its own shadow leaves under it, none for a button without a shadow', () => {
    expect([classic.button.primary.relief, themes.pixel.button.primary.relief, themes.pixel.button.danger.relief]).toEqual([2, 5, 3]);
    expect(themes.galaxy.button.primary.relief).toBe(3);
    expect(classic.button.ghostOnDark.relief).toBe(0);
  });

  it('adds the neon glow to the primary button of neon themes', () => {
    expect(themes.galaxy.button.primary.shadow).toBe(`${themes.galaxy.shadow.button}, 0 0 18px #AF7E3587`);
  });

  it('raises the chosen segment as a card on a surface, and fills it with the theme’s header choice on the header, in every theme', () => {
    for (const th of themeList) {
      expect(th.segment.surface.on).toMatchObject({ bg: th.colors.surface, fg: th.colors.text });
      expect(th.segment.surface.on.shadow).toBeDefined();
      expect(th.segment.hero.on).toEqual({ ...th.colors.heroPrimary, shadow: undefined });
    }
  });

  it('draws the primary on the header as its own pair in the themes whose primary blends into the header, the primary pair elsewhere', () => {
    const own: Partial<Record<ThemeId, PlayerColor>> = {
      classic: { bg: '#53C2C3', fg: '#13283A' },
      cards: { bg: '#F3C969', fg: '#1A1A1A' },
      candy: { bg: '#FFD257', fg: '#3C1F57' },
      rock: { bg: '#FF5A66', fg: '#14110F' },
    };
    for (const th of themeList) {
      expect(th.colors.heroPrimary).toEqual(own[th.id] ?? { bg: th.colors.primary, fg: th.colors.onPrimary });
    }
  });

  it('reads the primary on the header at 4.5:1 on the header, and the text on it at 4.5:1, in every theme', () => {
    // The badge of a game writes its initials in the first, and the header action its label in the second.
    const failures = themeList.flatMap(({ id, colors: { hero, heroPrimary } }) => [
      ...(contrastRatio(heroPrimary.bg, hero) < 4.5 ? [`${id}: primary on the header ${contrastRatio(heroPrimary.bg, hero).toFixed(2)}`] : []),
      ...(contrastRatio(heroPrimary.fg, heroPrimary.bg) < 4.5
        ? [`${id}: text on it ${contrastRatio(heroPrimary.fg, heroPrimary.bg).toFixed(2)}`]
        : []),
    ]);
    expect(failures).toEqual([]);
  });

  it('sets the chosen segment of the header at 3:1 against its rail in every theme', () => {
    const failures = themeList.flatMap(({ id, colors: { hero }, segment }) => {
      const ratio = contrastRatio(segment.hero.on.bg, shownOver(segment.hero.track, hero));
      return ratio < 3 ? [`${id}: ${ratio.toFixed(2)}`] : [];
    });
    expect(failures).toEqual([]);
  });

  it('sets the primary face of every theme in its display font', () => {
    expect(themeList.filter((th) => th.button.primary.font !== th.fonts.display).map((th) => th.id)).toEqual([]);
  });
});

describe('shadowDropPt', () => {
  it.each([
    ['a solid layer', '0 5px 0 #B06A2B', 5],
    ['the second offset, not the first', '4px 1px 0 #000000', 1],
    ['the first layer only, with the commas of its colour and the glow after it', '0 4px 0 rgba(0,0,0,0.45), 0 0 18px #FFE81F87', 4],
    ['a glow centred on the box', '0 0 10px rgba(139,217,163,0.25)', 0],
    ['a decimal offset', '0 2.5px 0 #000', 2.5],
    ['an offset without its unit', '0 3 0 #000', 3],
    ['a shadow cast upward', '0 -2px 0 #000', 0],
    ['no shadow', undefined, 0],
  ])('reads %s as a drop of %f pt', (_case, shadow, drop) => {
    expect(shadowDropPt(shadow)).toBe(drop);
  });

  it('rejects a shadow whose layer does not start with its offsets', () => {
    expect(() => shadowDropPt('#000 0 2px 0')).toThrow('#000 0 2px 0');
    expect(() => shadowDropPt('')).toThrow('Expected a box shadow');
  });
});

describe('derived radii', () => {
  it('keeps the classic segments as drawn: 10 pt track and 8 pt options, 2 pt rounder on the header', () => {
    const { surface, hero } = classic.segment;
    expect([surface.radius, surface.itemRadius, hero.radius, hero.itemRadius]).toEqual([10, 8, 12, 10]);
  });

  it('rounds the segments of every theme from its control radius, with no pill', () => {
    for (const th of themeList) {
      const { surface, hero } = th.segment;
      expect([surface.radius, hero.itemRadius]).toEqual([th.radius.control, th.radius.control]);
    }
  });

  it('squares the segments of a square theme', () => {
    const { surface, hero } = themes.pixel.segment;
    expect([surface.radius, surface.itemRadius, hero.radius, hero.itemRadius]).toEqual([0, 0, 0, 0]);
  });

  // Classic's control radius is 10 and its card radius 14.
  it.each([
    ['controlLarge', 12],
    ['controlSmall', 6],
    ['cardLarge', 16],
    ['cardInner', 12],
  ] as const)('derives the %s radius from the control or card radius: %i pt on the classic theme', (derived, expected) => {
    expect(classic.radius[derived]).toBe(expected);
  });

  it('keeps every derived radius of a square theme square', () => {
    const { controlLarge, controlSmall, cardLarge, cardInner } = themes.pixel.radius;
    expect([controlLarge, controlSmall, cardLarge, cardInner]).toEqual([0, 0, 0, 0]);
  });

  it('rounds 48 pt controls 2 pt more than small ones, and floors a small one at 0', () => {
    expect([themes.vault.radius.controlLarge, themes.vault.radius.controlSmall]).toEqual([6, 0]);
  });
});

describe('theme previews', () => {
  it('show the header, primary, accent and page colours unless the theme gives its own', () => {
    const { contrast } = themes;
    expect(classic.preview).toEqual({
      swatches: [classic.colors.hero, classic.colors.primary, classic.colors.accent, classic.colors.bg],
    });
    expect(contrast.preview.swatches).toEqual(['#000000', '#FFFFFF', '#FFE500']);
    expect(cards.preview.swatches).toEqual([cards.colors.bg, cards.colors.primary, cards.colors.text, cards.colors.surface]);
  });
});

describe('layout colours', () => {
  it('list the places after the podium on the stage panel in every theme', () => {
    for (const theme of themeList) {
      const { colors } = theme;
      expect(colors.podiumRest).toMatchObject({
        bg: colors.stage.panel,
        fg: colors.onHero,
        muted: colors.heroMuted,
        divider: colors.stage.divider,
        rank: colors.backdropText,
      });
    }
  });

  it('tint the home buttons with the page’s ink in every theme', () => {
    for (const theme of themeList) {
      expect(theme.colors.homeAction).toMatchObject({ icon: theme.colors.onBg, label: theme.colors.onBg });
      expect(theme.colors.homeAction.bg).toBe(blend(theme.colors.bg, theme.colors.onBg, 0.12));
    }
  });

  it('shade each start tile’s fill away from its title’s ink, so the title reads at least as well over a skin', () => {
    for (const theme of themeList) {
      const { colors } = theme;
      const tiles = [
        { shade: colors.startTileShade.fromGame, fill: colors.hero, ink: colors.onHero },
        { shade: colors.startTileShade.quick, fill: colors.primary, ink: colors.onPrimary },
      ];
      for (const { shade, fill, ink } of tiles) {
        // A fill already at the end it is shaded toward keeps its colour: a skin is then invisible, never in the way.
        expect(contrastRatio(ink, shade)).toBeGreaterThanOrEqual(contrastRatio(ink, fill));
      }
    }
  });

  it('edge both start tiles in the page’s ink exactly when either fill is under 3:1 against the page', () => {
    for (const { colors } of themeList) {
      const blends = [colors.hero, colors.primary].some((fill) => contrastRatio(fill, colors.bg) < 3);
      expect(colors.startTileEdge).toBe(blends ? colors.onBg : undefined);
    }
  });

  it('draw the game in progress in the success colour where the theme picks no colour for it', () => {
    expect(themes.contrast.colors.runningCard.bg).toBe(themes.contrast.colors.success);
  });

  it('draw the game in progress of the classic theme on a card like the others, its pieces in colours of their own', () => {
    const { colors } = classic;

    expect(colors.runningCard).toEqual({ bg: colors.surface, fg: '#13283A' });
    expect(colors.runningLabel).toBe('#005C27');
    expect(colors.runningLine).toBe('#3E5160');
    expect(colors.runningBadge).toEqual({ bg: '#13283A', fg: '#E8A44D' });
  });

  it('draw the label and the second line of the game in progress in the card’s ink, its round reversed, where the theme colours none', () => {
    for (const { id, colors } of themeList.filter((th) => th.id !== 'classic')) {
      expect([id, colors.runningLabel, colors.runningLine]).toEqual([id, colors.runningCard.fg, colors.runningCard.fg]);
      expect(colors.runningBadge).toEqual({ bg: colors.runningCard.fg, fg: colors.runningCard.bg });
    }
  });

  it('draw the game in progress in a third colour, neither the saved-games tile’s nor the quick tile’s', () => {
    const sharing = themeList.filter(({ colors: c }) => [c.hero, c.primary].includes(c.runningCard.bg)).map((th) => th.id);
    expect(sharing).toEqual([]);
  });

  it('draw the round badge of the replay card like the running one where it holds 3:1 against the card, else in the running card’s colours', () => {
    for (const { colors } of themeList) {
      const stands = contrastRatio(colors.runningBadge.bg, colors.surface) >= 3;
      expect(colors.replayBadge).toEqual(stands ? colors.runningBadge : colors.runningCard);
    }
  });
});
