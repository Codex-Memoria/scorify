import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import type { TextInputProps } from 'react-native';
import { TextInput } from 'react-native';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { TextField } from '@/ui/forms/TextField';
import { useFieldChain } from '@/ui/forms/useFieldChain';

const KEYS = ['ana', 'bo', 'cy'] as const;

/** React Native's Jest stand-in gives every input the same `focus` and `blur` mocks: each call records the input it was made on. */
const focus = jest.mocked(TextInput.prototype.focus);
const blur = jest.mocked(TextInput.prototype.blur);

/** The labels of the inputs `method` was called on, in order. */
const labelsOf = (method: jest.Mock): (string | undefined)[] =>
  method.mock.contexts.map((input) => (input as { props: TextInputProps }).props.accessibilityLabel);

/** One field per key, each wired to the chain as a sheet of scores would. */
function Chain(): React.JSX.Element {
  const chain = useFieldChain(KEYS);
  return (
    <>
      {KEYS.map((key) => (
        <TextField key={key} label={key} value="" {...chain.get(key)} />
      ))}
    </>
  );
}

beforeEach(() => {
  focus.mockClear();
  blur.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('useFieldChain', () => {
  it('reads « next » on every field but the last, which reads « done »', async () => {
    await renderApp(<Chain />);

    expect(KEYS.map((key) => screen.getByLabelText(key).props.returnKeyType)).toEqual(['next', 'next', 'done']);
  });

  it('words the button iOS draws above a number pad in the app’s language', async () => {
    await renderApp(<Chain />);

    expect(KEYS.map((key) => screen.getByLabelText(key).props.inputAccessoryViewButtonLabel)).toEqual([fr.common.next, fr.common.next, fr.common.ok]);
  });

  it('keeps submit on every field, so the keyboard stays open from one to the next', async () => {
    await renderApp(<Chain />);

    expect(KEYS.map((key) => screen.getByLabelText(key).props.submitBehavior)).toEqual(['submit', 'submit', 'submit']);
  });

  it('moves the focus to the next field when a field is submitted', async () => {
    await renderApp(<Chain />);

    await fireEvent(screen.getByLabelText('ana'), 'submitEditing');
    await fireEvent(screen.getByLabelText('bo'), 'submitEditing');

    expect(labelsOf(focus)).toEqual(['bo', 'cy']);
    expect(blur).not.toHaveBeenCalled();
  });

  it('closes the keyboard from the last field', async () => {
    await renderApp(<Chain />);

    await fireEvent(screen.getByLabelText('cy'), 'submitEditing');

    expect(labelsOf(blur)).toEqual(['cy']);
    expect(focus).not.toHaveBeenCalled();
  });
});
