import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import { AccessibilityInfo, Keyboard, Text } from 'react-native';
import fr from '@/i18n/fr';
import { atTextSize } from '@/test/atTextSize';
import { modalOf } from '@/test/a11y';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { FilterControl } from '@/ui/forms/FilterControl';
import type { FilterGroup } from '@/lib/filterGroups';
import type { TestInstance } from 'test-renderer';

type GroupKey = 'game' | 'player';
type Choices = Readonly<Record<GroupKey, string | undefined>>;

const GAMES = ['Skyjo', 'Tarot', 'Uno'];
const PLAYERS = ['Camille', 'Dan'];
const NOTHING: Choices = { game: undefined, player: undefined };

interface HarnessProps {
  readonly initial?: Choices;
  readonly children?: React.ReactNode;
}

function groupOf(key: GroupKey, label: string, allLabel: string, names: readonly string[], chosen: string | undefined): FilterGroup<GroupKey> {
  const options = names.map((name) => ({ key: name, label: name }));
  return { key, label, allLabel, options, selected: options.find((option) => option.key === chosen) };
}

/** The control over state of its own, as a screen's hook feeds it: a choice applies at once. */
function Harness({ initial = NOTHING, children }: Readonly<HarnessProps>): React.JSX.Element {
  const [chosen, setChosen] = useState<Choices>(initial);
  const groups = [
    groupOf('game', 'Jeu', 'Tous les jeux', GAMES, chosen.game),
    groupOf('player', 'Joueur', 'Tous les joueurs', PLAYERS, chosen.player),
  ];
  const choose = (groupKey: GroupKey, optionKey: string | undefined): void => setChosen((c) => ({ ...c, [groupKey]: optionKey }));
  return (
    <FilterControl filters={{ groups, choose }} onClear={() => setChosen(NOTHING)}>
      {children}
    </FilterControl>
  );
}

/** Whether a scrolling view stands between `element` and `boundary`, the sheet's panel. */
function isInsideScrollViewOf(boundary: TestInstance, element: TestInstance): boolean {
  for (let node = element.parent; node && node !== boundary; node = node.parent) {
    if (node.type === 'RCTScrollView') return true;
  }
  return false;
}

const filterButton = (count: number) => screen.getByRole('button', { name: fr.filters.buttonA11y(count) });
const removeButton = (name: string) => screen.getByRole('button', { name: fr.filters.remove(name) });
const sheetTitle = () => screen.getByRole('header', { name: fr.filters.title });
/** The radio group a screen reader enters by this name: not an element itself, so found by its label. */
const group = (name: string) => screen.getByLabelText(name);

// React Native's Jest preset already replaces it with a mock, whose calls pile up from one test to the next.
const focus = jest.mocked(AccessibilityInfo.sendAccessibilityEvent);

pressOnFakeClock();

beforeEach(() => {
  focus.mockClear();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('filter button', () => {
  it('closes the keyboard of a search field as it opens the sheet', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    await renderApp(<Harness />);

    await userEvent.press(filterButton(0));

    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it.each([
    { fontScale: 1, flexDirection: 'row' },
    { fontScale: 1.3, flexDirection: 'column' },
    { fontScale: 2, flexDirection: 'column' },
  ] as const)('sets the field and the button in a $flexDirection at text ×$fontScale', async ({ fontScale, flexDirection }) => {
    atTextSize(fontScale);
    await renderApp(
      <Harness>
        <Text>Champ</Text>
      </Harness>
    );

    expect(filterButton(0).parent).toHaveStyle({ flexDirection });
  });
});

describe('active filter chips', () => {
  it('lift their filter in one tap, and leave the others', async () => {
    await renderApp(<Harness initial={{ game: 'Tarot', player: 'Camille' }} />);

    await userEvent.press(removeButton('Tarot'));

    expect(screen.queryByRole('button', { name: fr.filters.remove('Tarot') })).not.toBeOnTheScreen();
    expect(removeButton('Camille')).toBeOnTheScreen();
    expect(filterButton(1)).toHaveTextContent('Filtres · 1');
  });
});

describe('filter sheet', () => {
  async function openSheet(initial: Choices = NOTHING): Promise<void> {
    await renderApp(<Harness initial={initial} />);
    await userEvent.press(filterButton(Object.values(initial).filter((choice) => choice !== undefined).length));
  }

  it('names each group for a screen reader as a radio group', async () => {
    await openSheet();

    expect(group('Jeu')).toHaveProp('accessibilityRole', 'radiogroup');
    expect(group('Joueur')).toHaveProp('accessibilityRole', 'radiogroup');
  });

  it('keeps « Tout afficher » out of the scrolling groups, so it stays in view whatever their length', async () => {
    await openSheet();

    const clearAll = screen.getByRole('button', { name: fr.filters.clearAll });
    const option = within(group('Jeu')).getByRole('radio', { name: 'Uno' });
    const panel = modalOf(sheetTitle());
    expect([clearAll, option].map((element) => isInsideScrollViewOf(panel, element))).toEqual([false, true]);
  });

  it('lifts a group’s filter with its « all » choice', async () => {
    await openSheet({ game: 'Tarot', player: 'Camille' });

    await userEvent.press(within(group('Jeu')).getByRole('radio', { name: 'Tous les jeux' }));

    expect(screen.queryByRole('button', { name: fr.filters.remove('Tarot') })).not.toBeOnTheScreen();
    expect(removeButton('Camille')).toBeOnTheScreen();
  });
});
