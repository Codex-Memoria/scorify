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
  it('turns the setting on from a tap anywhere on the row', async () => {
    await renderApp(<Setting />);

    await userEvent.press(screen.getByText('Un mot après chaque tour'));

    expect(screen.getByRole('switch', { name: 'Temps forts' })).toBeChecked();
  });
});
