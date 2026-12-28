import { describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Chip } from '@/ui/display/Chip';

describe('Chip', () => {
  it('grows with its text rather than clipping it at large system font sizes', async () => {
    await renderApp(<Chip label="Le plus haut gagne" />);
    expect(screen.getByText('Le plus haut gagne').parent).toHaveStyle({ minHeight: classic.size.pillSm, height: undefined });
  });

  it.each([
    ['on a card', { tone: 'surface', strong: false }, classic.colors.chipBg, classic.colors.chipText],
    ['emphasised on a card', { tone: 'surface', strong: true }, classic.colors.strongChip.bg, classic.colors.strongChip.fg],
    ['on the header band', { tone: 'hero', strong: false }, classic.colors.heroSoft, classic.colors.heroSegText],
    ['emphasised on the header band', { tone: 'hero', strong: true }, classic.colors.heroStrongChip.bg, classic.colors.heroStrongChip.fg],
  ] as const)('takes the colours of its place %s', async (_place, props, backgroundColor, color) => {
    await renderApp(<Chip label="En équipe" {...props} />);

    expect(screen.getByText('En équipe')).toHaveStyle({ color });
    expect(screen.getByText('En équipe').parent).toHaveStyle({ backgroundColor });
  });
});
