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
