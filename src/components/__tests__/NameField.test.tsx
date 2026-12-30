import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { NameField } from '@/components/NameField';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';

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
  it('tells again when the name goes back under the limit and reaches it again', async () => {
    await renderApp(<TypedName initial={letters(20)} />);
    const field = screen.getByLabelText('Nom');

    await fireEvent.changeText(field, letters(18));
    await fireEvent.changeText(field, letters(20));

    expect(said).toEqual([fr.common.limitReached]);
  });

  it("still tells the screen's own handlers about its focus", async () => {
    const heard: string[] = [];
    await renderApp(<NameField label="Nom" value="" onChangeText={() => {}} onFocus={() => heard.push('focus')} onBlur={() => heard.push('blur')} />);

    await fireEvent(screen.getByLabelText('Nom'), 'focus');
    await fireEvent(screen.getByLabelText('Nom'), 'blur');

    expect(heard).toEqual(['focus', 'blur']);
  });
});
