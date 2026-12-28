import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { StyleSheet, View } from 'react-native';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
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
  it('is announced selected and ticked when it marks the current choice', async () => {
    await renderApp(<Button label="Tableau" selected onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Tableau' });
    expect(button).toBeSelected();
    expect(within(button).getByTestId(TICK_ICON_ID)).toBeOnTheScreen();
  });

  it('draws its tick as tall as its label, which grows with the phone’s text', async () => {
    atLargestText();
    await renderApp(<Button label="Tableau" selected onPress={() => {}} />);

    const tick = within(screen.getByRole('button', { name: 'Tableau' })).getByTestId(TICK_ICON_ID);
    expect(tick).toHaveStyle({ width: classic.type[classic.button.primary.fontSize] * 2 });
  });

  it('lets its label grow with the phone’s text up to the scale it is given', async () => {
    await renderApp(<Button label="Tableau" maxFontSizeMultiplier={1.4} onPress={() => {}} />);

    expect(screen.getByText('Tableau').props.maxFontSizeMultiplier).toBe(1.4);
  });

  it('draws its tick as tall as its label, which stops at the scale it is given', async () => {
    atLargestText();
    await renderApp(<Button label="Tableau" selected maxFontSizeMultiplier={1.4} onPress={() => {}} />);

    const tick = within(screen.getByRole('button', { name: 'Tableau' })).getByTestId(TICK_ICON_ID);
    expect(tick).toHaveStyle({ width: classic.type[classic.button.primary.fontSize] * 1.4 });
  });

  it('is announced not selected and has no tick when it marks another choice', async () => {
    await renderApp(<Button label="Graphique" selected={false} onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Graphique' });
    expect(button).not.toBeSelected();
    expect(button.props.accessibilityState).toEqual({ disabled: false, selected: false });
    expect(within(button).queryByTestId(TICK_ICON_ID)).not.toBeOnTheScreen();
  });

  it('says nothing about selection when it is not part of a choice', async () => {
    await renderApp(<Button label="Valider le tour" onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Valider le tour' });
    expect(button.props.accessibilityState).toEqual({ disabled: false });
    expect(within(button).queryByTestId(TICK_ICON_ID)).not.toBeOnTheScreen();
  });

  it('is at least the theme’s button height, and grows when the system text is larger', async () => {
    await renderApp(<Button label="Valider le tour" onPress={() => {}} />);

    expect(screen.getByRole('button', { name: 'Valider le tour' })).toHaveStyle({ minHeight: classic.button.height, height: undefined });
  });

  it('writes what it waits for under its label, and has that reason in its name', async () => {
    await renderApp(<Button label="Valider le tour" reason="Corrige le score signalé" onPress={() => {}} />);

    const waiting = screen.getByRole('button', { name: 'Valider le tour : Corrige le score signalé' });
    expect(within(waiting).getByText('Corrige le score signalé')).toBeOnTheScreen();
    expect(waiting).toHaveStyle({ borderStyle: 'dashed' });
  });

  it('is announced as unavailable while it waits, yet a press still reaches its action', async () => {
    const onPress = jest.fn();
    await renderApp(<Button label="Valider le tour" reason="Corrige le score signalé" onPress={onPress} />);

    const waiting = screen.getByRole('button', { name: /^Valider le tour/ });
    await userEvent.press(waiting);

    expect(waiting).toBeDisabled();
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not press while disabled, even if it waits', async () => {
    const onPress = jest.fn();
    await renderApp(<Button label="Valider le tour" reason="Corrige le score signalé" disabled onPress={onPress} />);

    await userEvent.press(screen.getByRole('button', { name: /^Valider le tour/ }));

    expect(onPress).not.toHaveBeenCalled();
  });

  it('is solid and enabled without a reason', async () => {
    await renderApp(<Button label="Valider le tour" onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Valider le tour' });
    expect(button).toBeEnabled();
    expect(button).not.toHaveStyle({ borderStyle: 'dashed' });
  });

  it('names itself by its label alone once it stops waiting, as Android keeps the last name it was given', async () => {
    const { rerender } = await renderApp(<Button label="Lancer la partie" reason="Il faut au moins 3 joueurs." onPress={() => {}} />);
    await rerender(<Button label="Lancer la partie" onPress={() => {}} />);

    expect(screen.getByRole('button')).toHaveProp('accessibilityLabel', 'Lancer la partie');
  });

  it('lets a long label shrink and wrap centred inside its padding at the largest text size, beside its icon', async () => {
    atLargestText();
    await renderApp(<Button label="Saisir le classement" icon={<View />} onPress={() => {}} />);

    const button = screen.getByRole('button', { name: 'Saisir le classement' });
    expect(within(button).getByText('Saisir le classement')).toHaveStyle({ flexShrink: 1, textAlign: 'center' });
    expect(StyleSheet.flatten(button.props.style)).toMatchObject({ paddingHorizontal: classic.space.lg });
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
