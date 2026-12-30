import React, { useState } from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import { ChoicePicker } from '@/ui/forms/ChoicePicker';
import { atTextSize } from '@/test/atTextSize';
import { TICK_ICON_ID } from '@/test/lucide.mock';
import { renderApp } from '@/test/render';

// The shared icon stand-in draws nothing; this one draws a check that can be found.
jest.mock('lucide-react-native', () => jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').tickIcons);

type View = 'table' | 'chart' | 'podium';

const OPTIONS = [
  { value: 'table', label: 'Tableau' },
  { value: 'chart', label: 'Graphique' },
  { value: 'podium', label: 'Podium' },
] as const;

/** The picker holding its own choice, as a screen would. */
function Picker(): React.JSX.Element {
  const [view, setView] = useState<View>('table');
  return <ChoicePicker<View> label="Vue" options={OPTIONS} value={view} onChange={setView} />;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('choice picker', () => {
  it('marks the open option in the sheet with a tick and the selected state, and the mark follows the choice', async () => {
    atTextSize(2);
    await renderApp(<Picker />);

    await userEvent.press(screen.getByRole('button', { name: 'Vue : Tableau' }));
    expect(screen.getByRole('button', { name: 'Tableau' })).toBeSelected();
    expect(within(screen.getByRole('button', { name: 'Tableau' })).getByTestId(TICK_ICON_ID)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Graphique' })).not.toBeSelected();
    expect(screen.getByRole('button', { name: 'Podium' })).not.toBeSelected();
    expect(screen.getAllByTestId(TICK_ICON_ID)).toHaveLength(1);

    await userEvent.press(screen.getByRole('button', { name: 'Podium' }));
    await userEvent.press(screen.getByRole('button', { name: 'Vue : Podium' }));

    expect(screen.getByRole('button', { name: 'Podium' })).toBeSelected();
    expect(screen.getByRole('button', { name: 'Tableau' })).not.toBeSelected();
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));
  });
});
