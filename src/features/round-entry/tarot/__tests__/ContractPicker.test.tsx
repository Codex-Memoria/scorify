import { describe, expect, it } from '@jest/globals';
import { screen, within } from '@testing-library/react-native';
import { ContractPicker } from '@/features/round-entry/tarot/components/ContractPicker';
import { renderInTheme } from '@/test/renderInTheme';
import { classic } from '@/theme/themes';

describe('ContractPicker', () => {
  it('fills the chosen contract and writes all of its text in the fill’s ink', async () => {
    await renderInTheme('classic', <ContractPicker value="garde" onChange={() => undefined} />);

    const chosen = screen.getByRole('radio', { checked: true });

    expect(chosen).toHaveStyle({ backgroundColor: classic.colors.selected.bg });
    expect(within(chosen).getByText('Garde')).toHaveStyle({ color: classic.colors.selected.fg });
    expect(within(chosen).getByText('×2')).toHaveStyle({ color: classic.colors.selected.fg });
    expect(within(chosen).getByText('Le preneur prend le chien')).toHaveStyle({ color: classic.colors.selected.fg });
  });
});
