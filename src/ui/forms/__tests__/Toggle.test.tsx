import React, { useState } from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { Toggle } from '@/ui/forms/Toggle';

function Setting(): React.JSX.Element {
  const [on, setOn] = useState(false);
  return <Toggle label="Temps forts" hint="Un mot après chaque tour" value={on} onChange={setOn} />;
}

describe('Toggle', () => {
  it('is a switch named by its label, its explanation read as the hint', async () => {
    await renderApp(<Setting />);

    expect(screen.getByHintText('Un mot après chaque tour')).toBe(screen.getByRole('switch', { name: 'Temps forts' }));
  });

  it('turns on and off as it is pressed', async () => {
    await renderApp(<Setting />);
    const toggle = screen.getByRole('switch', { name: 'Temps forts' });
    expect(toggle).not.toBeChecked();

    await userEvent.press(toggle);
    expect(screen.getByRole('switch', { name: 'Temps forts' })).toBeChecked();

    await userEvent.press(screen.getByRole('switch', { name: 'Temps forts' }));
    expect(screen.getByRole('switch', { name: 'Temps forts' })).not.toBeChecked();
  });
});
