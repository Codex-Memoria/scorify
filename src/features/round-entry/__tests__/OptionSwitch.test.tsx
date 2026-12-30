import React, { useState } from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { renderApp } from '@/test/render';

function Option({ sub }: Readonly<{ sub?: string }>): React.JSX.Element {
  const [on, setOn] = useState(false);
  return <OptionSwitch label="Sans atout" sub={sub} isOn={on} onPress={() => setOn(!on)} />;
}

describe('OptionSwitch', () => {
  it('reads its explanation as the hint, after the label, not as a second name', async () => {
    await renderApp(<Option sub="Les points marqués sont doublés." />);

    expect(screen.getByHintText('Les points marqués sont doublés.')).toBe(screen.getByRole('switch', { name: 'Sans atout' }));
  });

  it('turns on from a press on its explanation', async () => {
    await renderApp(<Option sub="Les points marqués sont doublés." />);

    await userEvent.press(screen.getByText('Les points marqués sont doublés.'));

    expect(screen.getByRole('switch', { name: 'Sans atout' })).toBeChecked();
  });
});
