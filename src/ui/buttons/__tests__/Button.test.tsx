import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { View } from 'react-native';
import { fireEvent, screen, within } from '@testing-library/react-native';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { Button } from '@/ui/buttons/Button';
import { TICK_ICON_ID } from '@/test/lucide.mock';

// The shared icon stand-in draws nothing; this one draws a check that can be found.
jest.mock('lucide-react-native', () => jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').tickIcons);

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Button', () => {
  it('draws its tick as tall as its label, which stops at the scale it is given', async () => {
    atLargestText();
    await renderApp(<Button label="Tableau" selected maxFontSizeMultiplier={1.4} onPress={() => {}} />);

    const tick = within(screen.getByRole('button', { name: 'Tableau' })).getByTestId(TICK_ICON_ID);
    expect(tick).toHaveStyle({ width: classic.type[classic.button.primary.fontSize] * 1.4 });
  });

  it('says nothing about selection when it is not part of a choice', async () => {
    await renderApp(<Button label="Valider le tour" onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Valider le tour' });
    expect(button.props.accessibilityState).toEqual({ disabled: false });
    expect(within(button).queryByTestId(TICK_ICON_ID)).not.toBeOnTheScreen();
  });

  it('is solid and enabled without a reason', async () => {
    await renderApp(<Button label="Valider le tour" onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Valider le tour' });
    expect(button).toBeEnabled();
    expect(button).not.toHaveStyle({ borderStyle: 'dashed' });
  });

  it.each([
    ['balances its icon with an unseen twin once the label wraps, so the lines centre in the button', 2, true],
    ['leaves a one-line label beside its icon, with nothing on the other side', 1, false],
  ])('%s', async (_, lines, balanced) => {
    await renderApp(<Button label="Saisir le classement" icon={<View />} onPress={() => {}} />);

    await fireEvent(screen.getByText('Saisir le classement'), 'textLayout', { nativeEvent: { lines: Array.from({ length: lines }, () => ({})) } });

    // The twin is hidden from screen readers, so the query has to look among hidden elements.
    expect(screen.queryByTestId('button-icon-balance', { includeHiddenElements: true }) !== null).toBe(balanced);
  });

  it('keeps its text as its name and says what it does as a hint', async () => {
    await renderApp(<Button label="Retirer" accessibilityHint="Retire la dernière fléchette" onPress={() => {}} />);

    expect(screen.getByRole('button', { name: 'Retirer' })).toHaveProp('accessibilityHint', 'Retire la dernière fléchette');
  });
});
