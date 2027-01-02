import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { azul } from '@/catalog/games/azul.game';
import { guideText } from '@/catalog/guides';
import EndScreen from '@/features/play/screens/EndScreen';
import type { GameId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { modalOf, openDialogs } from '@/test/a11y';
import { atLargestText } from '@/test/atLargestText';
import { atTextSize } from '@/test/atTextSize';
import { haloCount, layOutCelebration } from '@/test/celebrationLayer';
import { playFinishOrder } from '@/test/finishOrderGame';
import type { HostElement } from '@/test/hostElements';
import { podiumSlotsOf } from '@/test/podiumSlots';
import { doubleTap, renderApp } from '@/test/render';
import { required } from '@/test/required';
import { redirected, resetRouter, router, setParams } from '@/test/router';
import { held } from '@/test/held';
import { resetApp, testApp } from '@/test/testApp';
import { allowUsage, usageSent } from '@/test/usageSent';
import { seatIdsOf } from '@/test/seats';

const WEEK_AND_19_H_MS = (7 * 24 + 19) * 60 * 60_000;

const TITLE_NAMES: readonly string[] = Object.values(fr.titles.names);

/** The ranking line of a seat, a button whose name starts with its place and name. */
const lineOf = (place: string, name: string) => screen.getByRole('button', { name: new RegExp(`^${place} : ${name}`) });

/** The podium step of a seat, read by its label: hidden from screen readers, so only a query that includes them finds it. */
const stepOf = (label: string) => screen.getByLabelText(label, { includeHiddenElements: true });

/** Ana and Ben ended by hand after one round, Ana ahead (30 to 10 unless `scores` says otherwise); the end screen's route is set to it. */
async function finishedGame(rules: Rules = QUICK_RULES, scores: readonly [number, number] = [30, 10]) {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [ana]: scores[0], [ben]: scores[1] });
  await services.games.finish(game.id);
  setParams({ id: game.id });
}

/** Two guests whose totals at Azul are `scores`, ended by hand; the end screen's route is set to it. */
async function finishedAzul(scores: readonly [number, number]) {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: (await services.templates.ensureCatalogGame(azul, 'fr')).id,
    name: 'Azul',
    rules: azul.rules,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = seatIdsOf(game, 2);
  await services.games.submitRound(game.id, { [ana]: scores[0], [ben]: scores[1] });
  await services.games.finish(game.id);
  setParams({ id: game.id });
}

/** The scroller that pages the tabs: the outermost scroll view above `element`, as a scroll event reaches only the view that scrolls. */
function pagerAbove(element: HostElement): HostElement {
  let pager: HostElement | undefined;
  for (let node = element.parent; node; node = node.parent) if (node.type === 'RCTScrollView') pager = node;
  return required(pager, 'the pager');
}

/** A finish order of guests, the first name placed first, played in one round; the end screen's route is set to it. */
async function finishOrderGame(names: readonly string[]): Promise<GameId> {
  const game = await playFinishOrder(names);
  setParams({ id: game.id });
  return game.id;
}

/** A game of three guests, Ana first, Ben second, Cléo third, ended by hand once `openMs` have passed. */
async function threeSeatGame(openMs = 0) {
  const { services } = testApp();
  const game = await services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben, cleo] = seatIdsOf(game, 3);
  await services.games.submitRound(game.id, { [ana]: 30, [ben]: 20, [cleo]: 10 });
  testApp().clock.nowMs += openMs;
  await services.games.finish(game.id);
  setParams({ id: game.id });
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('end screen', () => {
  describe('of a game whose rules settle a tie', () => {
    const tieBreak = required(guideText(azul, 'fr').tieBreak, 'the tie-break of Azul');

    it('says how when the first place is shared', async () => {
      await finishedAzul([81, 81]);
      await renderApp(<EndScreen />);

      expect(screen.getByText(tieBreak)).toBeOnTheScreen();
    });

    it('says nothing of it with a single winner', async () => {
      await finishedAzul([81, 64]);
      await renderApp(<EndScreen />);

      expect(screen.queryByText(tieBreak)).not.toBeOnTheScreen();
    });
  });

  it('registers a guest once from two taps while the first one saves', async () => {
    await finishedGame();
    const { db } = testApp();
    const savePlayer = held(db.savePlayer);
    db.savePlayer = savePlayer.action;
    await renderApp(<EndScreen />);
    await userEvent.press(lineOf('2e', 'Ben'));
    await doubleTap(screen.getByRole('button', { name: fr.end.registerWinner('Ben') }));
    savePlayer.release();

    await waitFor(() => expect(testApp().store.getState().games[0]?.participants[1]?.playerId).toBeDefined());
    expect(
      testApp()
        .store.getState()
        .players.map((p) => p.name)
    ).toEqual(['Ben']);
  });

  it.each<[counting: string, rules: Rules, scores: readonly [number, number]]>([
    ['points', QUICK_RULES, [30, 10]],
    ['wins', { ...QUICK_RULES, calculator: 'wins' }, [1, 0]],
  ])('stands a game of two seats counted in %s on the podium, its third step empty, and lists both seats', async (_counting, rules, scores) => {
    await finishedGame(rules, scores);
    await renderApp(<EndScreen />);

    const slots = podiumSlotsOf(stepOf('1er : Ana'));
    const empty = required(slots[2], 'the empty step');
    expect(stepOf('2e : Ben')).toBeOnTheScreen();
    expect(slots.slice(0, 2).some((slot) => slot.props['aria-hidden'] === true)).toBe(false);
    expect(empty.props['aria-hidden']).toBe(true);
    expect(within(empty).queryByText(/./, { includeHiddenElements: true })).not.toBeOnTheScreen();
    expect(screen.queryByLabelText(/^3e/, { includeHiddenElements: true })).not.toBeOnTheScreen();
    expect(lineOf('1er', 'Ana')).toBeOnTheScreen();
    expect(lineOf('2e', 'Ben')).toBeOnTheScreen();
  });

  it('writes the title of each seat of a game of two on its ranking line', async () => {
    await finishedGame();
    await renderApp(<EndScreen />);

    for (const line of [lineOf('1er', 'Ana'), lineOf('2e', 'Ben')]) {
      const texts = within(line)
        .getAllByText(/./)
        .map((text) => String(text.props.children));
      expect(texts.filter((text) => TITLE_NAMES.includes(text))).toHaveLength(1);
    }
  });

  it('opens a finish order on the podium and the scores only, its one round giving a chart nothing to draw', async () => {
    await finishOrderGame(['Ana', 'Ben']);

    await renderApp(<EndScreen />);

    expect(screen.getByRole('radio', { name: fr.end.tabPodium })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: fr.end.scores })).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: fr.end.tabChart })).not.toBeOnTheScreen();
  });

  it.each([2, 3])('stands a finish order of %i seats on podium steps that write the place alone, never the points', async (seats) => {
    atTextSize(1);
    await finishOrderGame(['Ana', 'Ben', 'Cléo'].slice(0, seats));

    await renderApp(<EndScreen />);

    const step = screen.getByLabelText('1er : Ana', { includeHiddenElements: true });
    // The one figure of the step is its place: with two seats the winner's points, 1, would read it twice.
    expect(
      within(step)
        .getAllByText(/^\d+$/, { includeHiddenElements: true })
        .map((text) => String(text.props.children))
    ).toEqual(['1']);
  });

  it('calls the one round of a finish order the order on the scores tab, in its detail, its card and its menu', async () => {
    await finishOrderGame(['Ana', 'Ben']);
    await renderApp(<EndScreen />);
    await userEvent.press(screen.getByRole('radio', { name: fr.end.scores }));

    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.detail }));

    expect(screen.getByRole('header', { name: fr.finishOrder.title })).toBeOnTheScreen();
    expect(screen.queryByText(fr.roundWords.round.title(1))).not.toBeOnTheScreen();
    // Beside the first seat a bare 1 would read as its place: the points say what they are.
    expect(screen.getByLabelText(`Ana, ${fr.finishOrder.points(1)}`)).toBeOnTheScreen();
    expect(screen.getByText(fr.finishOrder.points(0))).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: fr.finishOrder.actionsA11y }));
    const menu = modalOf(await screen.findByRole('button', { name: fr.common.delete }));
    expect(within(menu).getByText(fr.finishOrder.title)).toBeOnTheScreen();
  });

  it('sends the player back to the game, with why it plays on, when a correction undoes its end', async () => {
    const { services } = testApp();
    const game = await services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: { ...QUICK_RULES, targetScore: 100 },
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const [ana, ben] = seatIdsOf(game, 2);
    await services.games.submitRound(game.id, { [ana]: 40, [ben]: 10 });
    await services.games.submitRound(game.id, { [ana]: 70, [ben]: 10 });
    setParams({ id: game.id });
    await renderApp(<EndScreen />);
    expect(screen.queryByRole('button', { name: fr.end.resume })).not.toBeOnTheScreen();

    await services.games.deleteRound(game.id, 2);

    await waitFor(() => expect(redirected).toHaveBeenCalledWith({ pathname: '/game/[id]', params: { id: game.id, reopened: 'target' } }));
    expect(openDialogs(screen)).toEqual([]);
  });

  it('lists the ranking at ×2, one line per seat, the header on one line', async () => {
    atLargestText();
    await threeSeatGame();
    await renderApp(<EndScreen />);

    expect(screen.getByRole('button', { name: /^1er : Ana, invité, 30/ })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: /^3e : Cléo, invité, 10/ })).toBeOnTheScreen();
    expect(screen.getByText('Skyjo · 1 min')).toBeOnTheScreen();
    // The end reason and the rounds played move to the rounds tab.
    expect(screen.getByText('1 tour')).toBeOnTheScreen();
    expect(screen.getAllByText(fr.end.reasonManual)).toHaveLength(1);
  });

  it('reads a game left open for a week in days and hours at ×2 too', async () => {
    atLargestText();
    await threeSeatGame(WEEK_AND_19_H_MS);
    await renderApp(<EndScreen />);

    expect(screen.getByLabelText('Skyjo · 7 jours et 19 heures')).toHaveTextContent('Skyjo · 7 j 19 h');
  });

  it('opens the share sheet with the picture of the result card', async () => {
    await finishedGame();
    await renderApp(<EndScreen />);

    await userEvent.press(screen.getByRole('button', { name: 'Partager le résultat' }));

    await waitFor(() => expect(testApp().sharing.shared).toEqual(['Partager le résultat']));
  });

  it('tells that the result was shared, with the game alone', async () => {
    allowUsage(testApp());
    await finishedGame();
    await renderApp(<EndScreen />);

    await userEvent.press(screen.getByRole('button', { name: 'Partager le résultat' }));

    await waitFor(() => expect(usageSent(testApp()).at(-1)).toEqual(['result_shared', { game: 'quick' }]));
  });

  it('goes home from the footer', async () => {
    await finishedGame();
    await renderApp(<EndScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.end.home }));

    expect(router.replace).toHaveBeenCalledWith('/');
  });

  it('follows a swipe to the tab it lands on', async () => {
    atTextSize(1);
    await finishedGame();
    await renderApp(<EndScreen />);

    await fireEvent(pagerAbove(screen.getByRole('header', { name: fr.end.winnerTitle('Ana', 1) })), 'momentumScrollEnd', {
      nativeEvent: { contentOffset: { x: 360 } },
    });

    expect(screen.getByRole('radio', { name: fr.end.scores })).toBeChecked();
  });

  it('marks the round of a touched highlight, on the chart tab', async () => {
    const { services } = testApp();
    const game = await services.games.start({
      templateId: null,
      name: 'Skyjo',
      rules: QUICK_RULES,
      participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
    });
    const [ana, ben] = seatIdsOf(game, 2);
    await services.games.submitRound(game.id, { [ana]: 5, [ben]: 0 });
    await services.games.submitRound(game.id, { [ana]: 0, [ben]: 10 });
    await services.games.finish(game.id);
    setParams({ id: game.id });
    await renderApp(<EndScreen />);
    await userEvent.press(screen.getByRole('radio', { name: fr.end.tabChart }));
    const row = screen.getByRole('button', { name: new RegExp(`^${fr.roundWords.round.title(2)}`) });
    expect(row).not.toBeSelected();

    await userEvent.press(row);

    expect(row).toBeSelected();
  });

  it('lights no step at ×2, where the first line glows instead', async () => {
    atLargestText();
    await finishedGame();
    await renderApp(<EndScreen />);

    await layOutCelebration();

    expect(haloCount()).toBe(0);
  });
});

describe('a round deleted from the end screen', () => {
  /** The rounds tab of a game ended by hand, the menu of its first round open on its deletion. */
  async function deleteFirstRound(): Promise<void> {
    await finishedGame();
    await renderApp(<EndScreen />);
    await userEvent.press(screen.getByRole('radio', { name: 'Scores' }));
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(1) }));
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(1) }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));
  }

  it('goes from the screen when the player changes tab', async () => {
    await deleteFirstRound();

    await userEvent.press(screen.getByRole('radio', { name: fr.end.tabChart }));

    expect(screen.queryByLabelText(fr.roundWords.round.removed(1))).not.toBeOnTheScreen();
  });
});
