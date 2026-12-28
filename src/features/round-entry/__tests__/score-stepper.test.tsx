import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { ScoreStepper } from '@/features/round-entry/components/ScoreStepper';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import type { HostElement } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function renderStepper(
  step: number,
  { onAdd = () => undefined, quickButtons = true }: { readonly onAdd?: (delta: number) => void; readonly quickButtons?: boolean } = {}
) {
  await renderApp(
    <ScoreStepper name="Ana" step={step} quickButtons={quickButtons} onAdd={onAdd}>
      {null}
    </ScoreStepper>
  );
}

const rowOf = (name: string): HostElement => required(screen.getByRole('button', { name }).parent, `the row of ${name}`);

/** The quick-row amounts on screen whose font shrinks to fit the width. */
const shrunkAmounts = (): HostElement[] => screen.getAllByText(/^[−+][\d\s ]+$/).filter((text) => text.props.adjustsFontSizeToFit === true);

describe('score stepper', () => {
  it.each([100, 1])('writes a step of %i on the buttons around the field, and names them as a screen reader reads them', async (step) => {
    await renderStepper(step);

    expect(screen.getByRole('button', { name: `Retirer ${step} à Ana` })).toHaveTextContent(`−${step}`);
    expect(screen.getByRole('button', { name: `Ajouter ${step} à Ana` })).toHaveTextContent(`+${step}`);
  });

  it('offers one quick row of five and ten steps, the step itself being on the buttons', async () => {
    await renderStepper(100);

    const thousand = fr.format.score(1000);
    expect(screen.getAllByRole('button').map((button) => button.props.accessibilityLabel)).toEqual([
      'Retirer 100 à Ana',
      'Ajouter 100 à Ana',
      `Retirer ${thousand} à Ana`,
      'Retirer 500 à Ana',
      'Ajouter 500 à Ana',
      `Ajouter ${thousand} à Ana`,
    ]);
  });

  it('offers no unit step in the quick row at a step of 1, and no sign button', async () => {
    await renderStepper(1);

    expect(screen.getAllByRole('button')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Ajouter 5 à Ana' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Ajouter 10 à Ana' })).toBeOnTheScreen();
    expect(screen.queryByLabelText(/signe/)).toBeNull();
  });

  it('leaves the quick row out when the game has no quick buttons, the buttons around the field staying', async () => {
    await renderStepper(100, { quickButtons: false });

    expect(screen.getAllByRole('button').map((button) => button.props.accessibilityLabel)).toEqual(['Retirer 100 à Ana', 'Ajouter 100 à Ana']);
  });

  it('keeps the quick row in one line at the regular text size, every amount in the same size', async () => {
    await renderStepper(100);

    expect(rowOf('Retirer 500 à Ana')).toBe(rowOf('Ajouter 500 à Ana'));
    expect(shrunkAmounts()).toEqual([]);
  });

  it('gives the subtractions and the additions a row each at the largest text size, rather than shrinking the figures', async () => {
    atLargestText();
    await renderStepper(100);

    expect(rowOf('Retirer 500 à Ana')).toBe(rowOf(`Retirer ${fr.format.score(1000)} à Ana`));
    expect(rowOf('Ajouter 500 à Ana')).toBe(rowOf(`Ajouter ${fr.format.score(1000)} à Ana`));
    expect(rowOf('Retirer 500 à Ana')).not.toBe(rowOf('Ajouter 500 à Ana'));
    expect(shrunkAmounts()).toEqual([]);
  });

  it('adds what each button says', async () => {
    const onAdd = jest.fn();
    await renderStepper(100, { onAdd });

    await userEvent.press(screen.getByRole('button', { name: 'Retirer 100 à Ana' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 100 à Ana' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 500 à Ana' }));

    expect(onAdd.mock.calls).toEqual([[-100], [100], [500]]);
  });
});
