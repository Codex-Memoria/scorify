import { describe, expect, it } from '@jest/globals';
import { screen, within } from '@testing-library/react-native';
import { TrumpPicker } from '@/features/round-entry/belote/components/TrumpPicker';
import { renderInTheme } from '@/test/renderInTheme';
import { classic } from '@/theme/themes';

const TRUMPS = ['hearts', 'spades', 'noTrump'] as const;
const SUITS = ['hearts', 'diamonds', 'spades', 'clubs'] as const;

describe('TrumpPicker', () => {
  it('fills the chosen suit and draws its mark and name in the fill’s ink', async () => {
    await renderInTheme('classic', <TrumpPicker trumps={TRUMPS} value="spades" onChange={() => undefined} />);

    const chosen = screen.getByRole('radio', { checked: true, name: 'Pique' });

    expect(chosen).toHaveStyle({ backgroundColor: classic.colors.selected.bg });
    expect(within(chosen).getByText('♠')).toHaveStyle({ color: classic.colors.selected.fg });
    expect(within(chosen).getByText('Pique')).toHaveStyle({ color: classic.colors.selected.fg });
  });

  it('draws a chosen red suit in the fill’s ink, which holds 4.5:1 where the red does not', async () => {
    await renderInTheme('classic', <TrumpPicker trumps={TRUMPS} value="hearts" onChange={() => undefined} />);

    expect(within(screen.getByRole('radio', { checked: true, name: 'Cœur' })).getByText('♥')).toHaveStyle({ color: classic.colors.selected.fg });
  });

  // The two reds are private constants of TrumpPicker, so the test writes them as the component does.
  it.each([
    ['classic', '#C22F3D'],
    ['vault', '#FF7A7A'],
  ] as const)('draws the unchosen red marks in a red that reads on the card of %s', async (themeId, red) => {
    await renderInTheme(themeId, <TrumpPicker trumps={SUITS} value="spades" onChange={() => undefined} />);

    for (const mark of ['♥', '♦']) expect(screen.getByText(mark)).toHaveStyle({ color: red });
  });
});
