import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import type { TextInputProps } from 'react-native';
import { TextInput } from 'react-native';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { resetRouter } from '@/test/router';
import { openRoundSheet, scoreFieldOf } from '@/test/roundSheet';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

/** React Native's Jest stand-in gives every input the same `focus` and `blur` mocks: each call records the input it was made on. */
const focus = jest.mocked(TextInput.prototype.focus);
const blur = jest.mocked(TextInput.prototype.blur);

/** The labels of the inputs `method` was called on, in order. */
const labelsOf = (method: jest.Mock): (string | undefined)[] =>
  method.mock.contexts.map((input) => (input as { props: TextInputProps }).props.accessibilityLabel);

beforeEach(() => {
  resetApp();
  resetRouter();
  focus.mockClear();
  blur.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

const SEATS = ['Ana', 'Ben', 'Cléo'] as const;

describe('round sheet return key', () => {
  it('reads « next » on every field but the last, which reads « done »', async () => {
    await openRoundSheet();

    expect(SEATS.map((name) => scoreFieldOf(name).props.returnKeyType)).toEqual(['next', 'next', 'done']);
  });

  it('leaves the keyboard to the sheet on every field, as the default would blur it at each step', async () => {
    await openRoundSheet();

    expect(SEATS.map((name) => scoreFieldOf(name).props.submitBehavior)).toEqual(['submit', 'submit', 'submit']);
  });

  it('moves the focus to the next seat when a field is submitted, down to the last', async () => {
    await openRoundSheet();

    await fireEvent(scoreFieldOf('Ana'), 'submitEditing');
    await fireEvent(scoreFieldOf('Ben'), 'submitEditing');

    expect(labelsOf(focus)).toEqual(['Score de Ben', 'Score de Cléo']);
    expect(blur).not.toHaveBeenCalled();
  });

  it('closes the keyboard from the last field, and saves nothing nor asks anything', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');

    await fireEvent(scoreFieldOf('Cléo'), 'submitEditing');

    expect(labelsOf(blur)).toEqual(['Score de Cléo']);
    expect(focus).not.toHaveBeenCalled();
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('follows the seats in their new order once they are reordered', async () => {
    await openRoundSheet();
    await userEvent.press(screen.getByRole('button', { name: fr.round.orderA11y }));
    await userEvent.press(screen.getByRole('button', { name: fr.common.moveUp('Cléo') }));
    await userEvent.press(screen.getByRole('button', { name: fr.round.orderDoneA11y }));

    await fireEvent(scoreFieldOf('Ana'), 'submitEditing');

    expect(SEATS.map((name) => scoreFieldOf(name).props.returnKeyType)).toEqual(['next', 'done', 'next']);
    expect(labelsOf(focus)).toEqual(['Score de Cléo']);
  });
});
