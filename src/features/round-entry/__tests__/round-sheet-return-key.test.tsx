import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import type { TextInputProps } from 'react-native';
import { Platform, TextInput } from 'react-native';
import fr from '@/i18n/fr';
import { pressOnFakeClock } from '@/test/pressClock';
import { resetRouter } from '@/test/router';
import { openRoundSheet, scoreFieldOf } from '@/test/roundSheet';
import { resetApp } from '@/test/testApp';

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
  jest.replaceProperty(Platform, 'OS', 'android');
  focus.mockClear();
  blur.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

const SEATS = ['Ana', 'Ben', 'Cléo'] as const;

describe('round sheet return key', () => {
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
