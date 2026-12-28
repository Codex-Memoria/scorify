import React, { useState } from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';

function Option({ sub }: Readonly<{ sub?: string }>): React.JSX.Element {
  const [on, setOn] = useState(false);
  return <OptionSwitch label="Sans atout" sub={sub} isOn={on} onPress={() => setOn(!on)} />;
}

describe('OptionSwitch', () => {
  it('is one switch named by its label', async () => {
    await renderApp(<Option />);

    expect(screen.getAllByRole('switch')).toHaveLength(1);
    expect(screen.getByRole('switch', { name: 'Sans atout' })).not.toBeChecked();
  });

  it('turns on and off with each press', async () => {
    await renderApp(<Option />);

    await userEvent.press(screen.getByRole('switch', { name: 'Sans atout' }));
    expect(screen.getByRole('switch', { name: 'Sans atout' })).toBeChecked();

    await userEvent.press(screen.getByRole('switch', { name: 'Sans atout' }));
    expect(screen.getByRole('switch', { name: 'Sans atout' })).not.toBeChecked();
  });

  it('reads its explanation as the hint, after the label, not as a second name', async () => {
    await renderApp(<Option sub="Les points marqués sont doublés." />);

    expect(screen.getByHintText('Les points marqués sont doublés.')).toBe(screen.getByRole('switch', { name: 'Sans atout' }));
  });

  it('is one touch target high', async () => {
    await renderApp(<Option />);

    expect(Number(styleOf(screen.getByRole('switch', { name: 'Sans atout' })).minHeight)).toBeGreaterThanOrEqual(classic.size.touch);
  });

  it('turns on from a press on its explanation', async () => {
    await renderApp(<Option sub="Les points marqués sont doublés." />);

    await userEvent.press(screen.getByText('Les points marqués sont doublés.'));

    expect(screen.getByRole('switch', { name: 'Sans atout' })).toBeChecked();
  });
});
