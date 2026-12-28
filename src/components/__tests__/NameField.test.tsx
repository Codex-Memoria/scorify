import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { NameField } from '@/components/NameField';
import { SEAT_NAME_MAX_LENGTH } from '@/domain/game/playerNames';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import type { HostElement } from '@/test/hostElements';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetApp } from '@/test/testApp';
import { FocusedFieldProvider } from '@/ui/layout/FocusedFieldProvider';

let said: readonly string[] = [];

beforeEach(() => {
  resetApp();
  said = heardAnnouncements();
});

afterEach(() => {
  jest.restoreAllMocks();
});

interface TypedNameProps {
  readonly initial?: string;
  readonly hint?: string;
}

/** A name field holding what is typed in it, as a screen does. */
function TypedName({ initial = '', hint }: Readonly<TypedNameProps>): React.JSX.Element {
  const [name, setName] = useState(initial);
  return <NameField label="Nom" value={name} onChangeText={setName} hint={hint} />;
}

const letters = (count: number): string => 'a'.repeat(count);

describe('name field', () => {
  it('counts the characters typed against the limit, for sight only', async () => {
    await renderApp(<TypedName initial="Léa" />);

    expect(screen.getByText('3 / 20', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByText('3 / 20')).not.toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('Nom'), 'Léa-Rose');

    expect(screen.getByText('8 / 20', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('holds what is typed to the limit', async () => {
    await renderApp(<TypedName />);

    expect(screen.getByLabelText('Nom').props.maxLength).toBe(SEAT_NAME_MAX_LENGTH);
  });

  it('says the limit once, as the hint of the field, after the hint it is given', async () => {
    await renderApp(
      <>
        <TypedName />
        <NameField label="Équipe" value="" onChangeText={() => {}} hint={fr.errors.nameTaken} />
      </>
    );

    expect(fr.common.maxCharacters(SEAT_NAME_MAX_LENGTH)).toBe('20 caractères au plus');
    expect(screen.getByHintText('20 caractères au plus')).toBe(screen.getByLabelText('Nom'));
    expect(screen.getByHintText(`${fr.errors.nameTaken} 20 caractères au plus`)).toBe(screen.getByLabelText('Équipe'));
  });

  it('tells a screen reader once that the limit is reached, and nothing for the letters before', async () => {
    await renderApp(<TypedName />);
    const field = screen.getByLabelText('Nom');

    await fireEvent.changeText(field, letters(10));
    await fireEvent.changeText(field, letters(19));
    expect(said).toEqual([]);

    await fireEvent.changeText(field, letters(20));
    await fireEvent.changeText(field, letters(20) + 'b');

    expect(said).toEqual([fr.common.limitReached]);
  });

  it('tells again when the name goes back under the limit and reaches it again', async () => {
    await renderApp(<TypedName initial={letters(20)} />);
    const field = screen.getByLabelText('Nom');

    await fireEvent.changeText(field, letters(18));
    await fireEvent.changeText(field, letters(20));

    expect(said).toEqual([fr.common.limitReached]);
  });

  it('keeps a saved name longer than the limit whole, and says nothing while it is edited', async () => {
    const saved = letters(34);
    await renderApp(<TypedName initial={saved} />);
    const field = screen.getByLabelText('Nom');

    // The native limit cuts a longer value where it is set (Android) or freezes the field (iOS): it covers the name.
    expect(field.props.maxLength).toBeGreaterThanOrEqual(saved.length);
    expect(screen.getByDisplayValue(saved)).toBeOnTheScreen();
    expect(screen.getByText('34 / 20', { includeHiddenElements: true })).toBeOnTheScreen();

    await fireEvent.changeText(field, saved.slice(1));

    expect(screen.getByLabelText('Nom').props.maxLength).toBe(33);
    expect(said).toEqual([]);
  });

  it('tells the scroll view around it which block is typed in, and when it is left', async () => {
    const focused: unknown[] = [];
    const blurred: unknown[] = [];
    const tracker = { focus: (block: unknown) => focused.push(block), blur: (block: unknown) => blurred.push(block) };
    await renderApp(
      <FocusedFieldProvider tracker={tracker}>
        <TypedName />
      </FocusedFieldProvider>
    );

    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await fireEvent(screen.getByLabelText('Nom'), 'blur');

    expect(focused).toHaveLength(1);
    expect(blurred).toEqual(focused);
  });

  it("still tells the screen's own handlers about its focus", async () => {
    const heard: string[] = [];
    await renderApp(<NameField label="Nom" value="" onChangeText={() => {}} onFocus={() => heard.push('focus')} onBlur={() => heard.push('blur')} />);

    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await fireEvent(screen.getByLabelText('Nom'), 'blur');

    expect(heard).toEqual(['focus', 'blur']);
  });

  it('goes back to the limit once a longer name is shortened to it', async () => {
    await renderApp(<TypedName initial={letters(34)} />);

    await fireEvent.changeText(screen.getByLabelText('Nom'), letters(15));

    expect(screen.getByLabelText('Nom').props.maxLength).toBe(SEAT_NAME_MAX_LENGTH);
  });

  it('takes the free width of its row, the counter included, only when asked to', async () => {
    await renderApp(
      <>
        <NameField label="Nom" value="" onChangeText={() => {}} grow />
        <NameField label="Équipe" value="" onChangeText={() => {}} />
      </>
    );

    const columnOf = (label: string): HostElement => required(screen.getByLabelText(label).parent, 'the field and its counter');
    expect(styleOf(columnOf('Nom')).flex).toBe(1);
    expect(styleOf(columnOf('Équipe')).flex).toBe(0);
  });
});
