import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Chip } from '@/ui/display/Chip';

const LEGENDARY = { bg: classic.colors.rarity.legendary, fg: classic.colors.stage.bg };

describe('Chip', () => {
  it.each([
    ['on a card', { tone: 'surface', strong: false }, classic.colors.chipBg, classic.colors.chipText],
    ['emphasised on a card', { tone: 'surface', strong: true }, classic.colors.strongChip.bg, classic.colors.strongChip.fg],
    ['on the header band', { tone: 'hero', strong: false }, classic.colors.heroSoft, classic.colors.heroSegText],
    ['emphasised on the header band', { tone: 'hero', strong: true }, classic.colors.heroStrongChip.bg, classic.colors.heroStrongChip.fg],
    ['of its own on a card', { colors: LEGENDARY }, LEGENDARY.bg, LEGENDARY.fg],
  ] as const)('takes the colours of its place %s', async (_place, props, backgroundColor, color) => {
    await renderApp(<Chip label="En équipe" {...props} />);

    expect(screen.getByText('En équipe')).toHaveStyle({ color });
    expect(screen.getByText('En équipe').parent).toHaveStyle({ backgroundColor });
  });
});
