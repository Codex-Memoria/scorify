import React, { useState } from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { ToggleRow } from '@/ui/forms/ToggleRow';
import { renderApp } from '@/test/render';

function Setting(): React.JSX.Element {
  const [on, setOn] = useState(false);
  return <ToggleRow title="Temps forts" sub="Un mot après chaque tour" value={on} onChange={setOn} />;
}

describe('ToggleRow', () => {
  it('is one switch named by its title, its explanation read as the hint', async () => {
    await renderApp(<Setting />);

    expect(screen.getAllByRole('switch')).toHaveLength(1);
    expect(screen.getByHintText('Un mot après chaque tour')).toBe(screen.getByRole('switch', { name: 'Temps forts' }));
  });

  it('turns the setting on from a tap anywhere on the row', async () => {
    await renderApp(<Setting />);

    await userEvent.press(screen.getByText('Un mot après chaque tour'));

    expect(screen.getByRole('switch', { name: 'Temps forts' })).toBeChecked();
  });
});
