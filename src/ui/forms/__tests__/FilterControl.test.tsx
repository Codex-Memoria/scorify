import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, screen, userEvent, within } from '@testing-library/react-native';
import { AccessibilityInfo, Keyboard, Text } from 'react-native';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { textsInFixedHeights } from '@/test/fixedHeights';
import { modalOf, showOf } from '@/test/a11y';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { isUnderSheetSwipe } from '@/test/sheetSwipe';
import { classic } from '@/theme/themes';
import { FilterControl } from '@/ui/forms/FilterControl';
import { SHEET_GRABBER_TEST_ID } from '@/ui/layout/SheetGrabber';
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
  it('says « Filtres » alone while no filter is in force, with nothing under it', async () => {
    await renderApp(<Harness />);

    expect(filterButton(0)).toHaveTextContent('Filtres');
    expect(screen.queryByRole('button', { name: /^Retirer le filtre/ })).not.toBeOnTheScreen();
  });

  it('shows how many filters are in force', async () => {
    await renderApp(<Harness initial={{ game: 'Tarot', player: 'Camille' }} />);

    expect(filterButton(2)).toHaveTextContent('Filtres · 2');
  });

  it('opens the sheet', async () => {
    await renderApp(<Harness />);

    await userEvent.press(filterButton(0));

    expect(sheetTitle()).toBeOnTheScreen();
  });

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
  it('show the filters in force only, each with a name that says what it lifts', async () => {
    await renderApp(<Harness initial={{ game: 'Tarot', player: undefined }} />);

    expect(removeButton('Tarot')).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: /^Retirer le filtre/ })).toHaveLength(1);
  });

  it('are 48 pt tall to touch, the chip itself being no taller than its text needs', async () => {
    await renderApp(<Harness initial={{ game: 'Tarot', player: undefined }} />);

    expect(removeButton('Tarot')).toHaveStyle({ minHeight: classic.size.touch });
  });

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

  it('lists each group as a named set of single choices, « all » first', async () => {
    await openSheet();

    const games = within(group('Jeu')).getAllByRole('radio');
    const players = within(group('Joueur')).getAllByRole('radio');
    expect(games).toHaveLength(GAMES.length + 1);
    ['Tous les jeux', ...GAMES].forEach((name, i) => expect(games[i]).toHaveTextContent(name));
    expect(players).toHaveLength(PLAYERS.length + 1);
    ['Tous les joueurs', ...PLAYERS].forEach((name, i) => expect(players[i]).toHaveTextContent(name));
  });

  it('names each group for a screen reader as a radio group', async () => {
    await openSheet();

    expect(group('Jeu')).toHaveProp('accessibilityRole', 'radiogroup');
    expect(group('Joueur')).toHaveProp('accessibilityRole', 'radiogroup');
  });

  it('titles each group as a heading', async () => {
    await openSheet();

    expect(screen.getByRole('header', { name: 'Jeu' })).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Joueur' })).toBeOnTheScreen();
  });

  it('keeps « Tout afficher » out of the scrolling groups, so it stays in view whatever their length', async () => {
    await openSheet();

    const clearAll = screen.getByRole('button', { name: fr.filters.clearAll });
    const option = within(group('Jeu')).getByRole('radio', { name: 'Uno' });
    const panel = modalOf(sheetTitle());
    expect([clearAll, option].map((element) => isInsideScrollViewOf(panel, element))).toEqual([false, true]);
  });

  it('keeps every text out of a box of fixed height at the largest text size, chips and sheet included', async () => {
    atLargestText();
    await openSheet({ game: 'Tarot', player: 'Camille' });

    expect(textsInFixedHeights(screen.toJSON())).toEqual([]);
  });

  it('marks « all » while a group has no filter, and the choice made once it has', async () => {
    await openSheet({ game: 'Tarot', player: undefined });

    expect(within(group('Jeu')).getByRole('radio', { name: 'Tarot' })).toBeChecked();
    expect(within(group('Jeu')).getByRole('radio', { name: 'Tous les jeux' })).not.toBeChecked();
    expect(within(group('Joueur')).getByRole('radio', { name: 'Tous les joueurs' })).toBeChecked();
  });

  it('applies a choice at once and stays open', async () => {
    await openSheet();

    await userEvent.press(within(group('Jeu')).getByRole('radio', { name: 'Uno' }));

    expect(within(group('Jeu')).getByRole('radio', { name: 'Uno' })).toBeChecked();
    expect(sheetTitle()).toBeOnTheScreen();
    expect(removeButton('Uno')).toBeOnTheScreen();
  });

  it('lifts a group’s filter with its « all » choice', async () => {
    await openSheet({ game: 'Tarot', player: 'Camille' });

    await userEvent.press(within(group('Jeu')).getByRole('radio', { name: 'Tous les jeux' }));

    expect(screen.queryByRole('button', { name: fr.filters.remove('Tarot') })).not.toBeOnTheScreen();
    expect(removeButton('Camille')).toBeOnTheScreen();
  });

  it('lifts every filter with « Tout afficher »', async () => {
    await openSheet({ game: 'Tarot', player: 'Camille' });

    await userEvent.press(screen.getByRole('button', { name: fr.filters.clearAll }));

    expect(screen.queryByRole('button', { name: /^Retirer le filtre/ })).not.toBeOnTheScreen();
    expect(within(group('Jeu')).getByRole('radio', { name: 'Tous les jeux' })).toBeChecked();
    expect(within(group('Joueur')).getByRole('radio', { name: 'Tous les joueurs' })).toBeChecked();
  });

  it('keeps every choice at least 48 pt tall to touch', async () => {
    await openSheet();

    for (const radio of screen.getAllByRole('radio')) expect(radio).toHaveStyle({ minHeight: classic.size.touch });
  });

  it('closes by Fermer', async () => {
    await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(screen.queryByRole('header', { name: fr.filters.title })).not.toBeOnTheScreen();
  });

  it('closes when the backdrop is touched', async () => {
    await openSheet();
    const panel = modalOf(sheetTitle());

    await userEvent.press(panel.parent ?? panel);

    expect(screen.queryByRole('header', { name: fr.filters.title })).not.toBeOnTheScreen();
  });

  it('shows the handle, which a screen reader does not read', async () => {
    await openSheet();

    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).toBeOnTheScreen();
    expect(screen.getByTestId(SHEET_GRABBER_TEST_ID)).not.toHaveProp('accessible', true);
  });

  it('takes the swipe on its handle and title only, so the groups keep their vertical scroll', async () => {
    await openSheet();

    const option = within(group('Jeu')).getByRole('radio', { name: 'Uno' });
    expect([screen.getByTestId(SHEET_GRABBER_TEST_ID), sheetTitle(), option].map(isUnderSheetSwipe)).toEqual([true, true, false]);
  });

  it('asks the screen reader to land on its title once it is shown', async () => {
    await openSheet();

    await act(async () => showOf(sheetTitle())());

    expect(focus).toHaveBeenCalledTimes(1);
    expect(focus.mock.calls[0]?.[0]).toHaveProperty('props.children', fr.filters.title);
    expect(focus.mock.calls[0]?.[1]).toBe('focus');
  });
});
