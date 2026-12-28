import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import EndScreen from '@/features/play/screens/EndScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { classic } from '@/theme/themes';
import { withAlpha } from '@/theme/color';

/** A finished game of guests, the first score going to the first name; the end screen's route is set to it. */
async function finishedGame(names: readonly string[], scores: readonly number[]): Promise<GameId> {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: names.map((guestName, color) => ({ guestName, color })),
  });
  await services.games.submitRound(game.id, Object.fromEntries(seatIdsOf(game, names.length).map((id, i) => [id, scores[i] ?? 0])));
  await services.games.finish(game.id);
  setParams({ id: game.id });
  return game.id;
}

/** The ranking line of a seat, a button whose name starts with its place and name. */
const lineOf = (place: string, name: string) => screen.getByRole('button', { name: new RegExp(`^${place} : ${name}`) });

/** The podium step of a seat, read by its rank: hidden from screen readers, so only a query that includes them finds it. */
const stepOf = (label: string) => screen.queryByLabelText(label, { includeHiddenElements: true });

/** A seat's avatar on the podium, a button named by the seat: hidden from screen readers, as the whole podium is. */
const podiumAvatarOf = (name: string) => screen.getByRole('button', { name, includeHiddenElements: true });

/** The rarity a line's accessible name ends with. */
const EARNED_RARITY = `(?:${Object.values(fr.titles.rarity).join('|')})`;

const GLOW = withAlpha(classic.colors.stage.highlight, 0.12);

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('end screen ranking list', () => {
  it.each([1, 1.3])('lists every seat under the podium’s steps at ×%s', async (fontScale) => {
    atTextSize(fontScale);
    await finishedGame(['Ana', 'Ben', 'Cléo', 'Dan'], [40, 30, 20, 10]);
    await renderApp(<EndScreen />);

    expect(lineOf('1er', 'Ana')).toBeOnTheScreen();
    expect(lineOf('4e', 'Dan')).toBeOnTheScreen();
    expect(stepOf('1er : Ana')).toBeOnTheScreen();
    expect(stepOf('3e : Cléo')).toBeOnTheScreen();
  });

  it('lists every seat at ×2 and draws no step', async () => {
    atLargestText();
    await finishedGame(['Ana', 'Ben', 'Cléo', 'Dan'], [40, 30, 20, 10]);
    await renderApp(<EndScreen />);

    expect(lineOf('4e', 'Dan')).toBeOnTheScreen();
    expect(stepOf('1er : Ana')).not.toBeOnTheScreen();
  });

  it('shows each seat’s avatar on its line at the regular text size', async () => {
    atTextSize(1);
    await finishedGame(['Ana', 'Ben', 'Cléo', 'Dan'], [40, 30, 20, 10]);
    await renderApp(<EndScreen />);

    // A guest's avatar shows their initials, hidden from screen readers.
    expect(within(lineOf('1er', 'Ana')).getByText('AN', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('gives the avatars’ width to the names at ×2', async () => {
    atLargestText();
    await finishedGame(['Ana', 'Ben', 'Cléo', 'Dan'], [40, 30, 20, 10]);
    await renderApp(<EndScreen />);

    expect(lineOf('1er', 'Ana')).toBeOnTheScreen();
    // A guest's avatar shows their initials, hidden from screen readers.
    expect(within(lineOf('1er', 'Ana')).queryByText('AN', { includeHiddenElements: true })).not.toBeOnTheScreen();
  });

  it('sizes the place column by the last place, one digit below ten seats', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    // The first line holds the last place's digit, unseen, whose width its own place's column keeps.
    expect(within(lineOf('1er', 'Ana')).getByText('3', { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it('keeps the steps out of the reading order, where the list already names each seat', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    expect(screen.queryByLabelText('1er : Ana')).not.toBeOnTheScreen();
    expect(lineOf('1er', 'Ana')).toBeOnTheScreen();
  });

  it('glows on every line ranked first, a tie included, and on no other', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 30, 10]);
    await renderApp(<EndScreen />);

    expect(lineOf('1er', 'Ana')).toHaveStyle({ backgroundColor: GLOW });
    expect(lineOf('1er', 'Ben')).toHaveStyle({ backgroundColor: GLOW });
    expect(lineOf('3e', 'Cléo')).not.toHaveStyle({ backgroundColor: GLOW });
  });

  it('opens the detail sheet of a line at the regular text size', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    await userEvent.press(lineOf('2e', 'Ben'));

    expect(screen.getByRole('header', { name: 'Ben' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
  });

  it('opens the same detail sheet from a seat’s avatar on the podium as from its line', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    await userEvent.press(podiumAvatarOf('Ben'));

    expect(screen.getByRole('header', { name: 'Ben' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.common.close })).toBeOnTheScreen();
  });

  it('keeps the podium’s avatars from screen readers, the lines offering the same detail', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    expect(podiumAvatarOf('Ben')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Ben' })).not.toBeOnTheScreen();
  });

  it('writes the title of a line in the shared image as well, which the screen reader skips', async () => {
    await finishedGame(['Ana', 'Ben', 'Cléo'], [30, 20, 10]);
    await renderApp(<EndScreen />);

    const label = String(lineOf('1er', 'Ana').props.accessibilityLabel);
    const title = required(new RegExp(`, ${fr.common.guest}, 30, (.+), ${EARNED_RARITY}$`).exec(label)?.[1], 'the title in the line’s name');

    // Once in the visible line and once on the off-screen card.
    expect(screen.getAllByText(title, { includeHiddenElements: true })).toHaveLength(2);
    expect(screen.getAllByText(title)).toHaveLength(1);
  });
});
