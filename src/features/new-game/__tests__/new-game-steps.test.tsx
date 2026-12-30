import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, waitFor } from '@testing-library/react-native';
import NewGameScreen from '@/features/new-game/screens/NewGameScreen';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Game, NewSeat, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { pressOnFakeClock } from '@/test/pressClock';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { inlineList } from '@/utils/inlineList';

const SKYJO = { ...QUICK_RULES, id: toTemplateId('skyjo'), name: 'Skyjo', targetScore: 100 } as const;
const GUESTS = ['Léa', 'Tom'].map((guestName, color) => ({ guestName, color }));

pressOnFakeClock();

beforeEach(async () => {
  resetApp();
  resetRouter();
  await testApp().services.templates.save(SKYJO);
  for (const name of ['Ana', 'Ben']) await testApp().services.players.save({ name, avatar: 'superhero' });
  setParams({ templateId: 'skyjo' });
});

/** Plays Skyjo to `targetScore`, among guests unless told. */
function playSkyjo(
  targetScore: number,
  { rules, participants = GUESTS }: { rules?: Partial<Rules>; participants?: readonly NewSeat[] } = {}
): Promise<Game> {
  const { id: templateId, name, ...own } = SKYJO;
  return testApp().services.games.start({ templateId, name, rules: { ...own, targetScore, ...rules }, participants });
}

async function seatPlayers(): Promise<void> {
  for (const name of ['Ana', 'Ben']) await userEvent.press(screen.getByRole('checkbox', { name }));
}

const pressButton = (name: string): Promise<void> => userEvent.press(screen.getByRole('button', { name }));

/** The game started from the screen, once there are `count` of them. */
async function startedGame(count: number): Promise<Game> {
  await waitFor(() => expect(testApp().store.getState().games).toHaveLength(count));
  const [path] = required([...router.replace.mock.calls, ...router.push.mock.calls].at(-1), 'the opened game');
  return required(
    testApp()
      .store.getState()
      .games.find((g) => path === `/game/${g.id}`),
    'the started game'
  );
}

describe('a game played before', () => {
  beforeEach(() => playSkyjo(150));

  it('starts from its players with its own rules, which it recalls, whatever its last game was played with', async () => {
    await renderApp(<NewGameScreen />);
    await seatPlayers();
    expect(screen.getByText(fr.common.labelled(fr.newGame.rulesTitle, inlineList([fr.rules.target(100)])))).toBeOnTheScreen();

    await pressButton(fr.newGame.launch);

    expect((await startedGame(2)).rulesSnapshot.targetScore).toBe(100);
  });

  it('lets its rules be changed from their recap, for this game only', async () => {
    await renderApp(<NewGameScreen />);
    await seatPlayers();

    await pressButton(fr.gameRules.title);
    await pressButton(fr.newGame.targetUp);
    await pressButton(fr.newGame.launch);

    expect((await startedGame(2)).rulesSnapshot.targetScore).toBeGreaterThan(100);
    expect(testApp().store.getState().templates).toMatchObject([{ id: SKYJO.id, targetScore: 100 }]);
  });
});

it('leads to its rules from their recap at the largest text too, where it leaves the footer for the page', async () => {
  atLargestText();
  await playSkyjo(150);
  await renderApp(<NewGameScreen />);
  await seatPlayers();

  await pressButton(fr.gameRules.title);

  expect(screen.getByRole('button', { name: fr.newGame.targetUp })).toBeOnTheScreen();
});

describe('the switch that keeps the rules', () => {
  const keepSwitch = () => screen.queryByRole('switch', { name: fr.newGame.keepRules });
  const keep = (): Promise<void> => userEvent.press(required(keepSwitch(), 'the switch'));

  it('keeps what the card shows of an older game played again, not the rest of its rules, edited since', async () => {
    const first = await playSkyjo(150, { rules: { scoreStep: 5 } });
    setParams({ rematch: first.id });
    await renderApp(<NewGameScreen />);

    await keep();
    await pressButton(fr.newGame.launch);
    await startedGame(2);

    expect(testApp().store.getState().templates).toMatchObject([{ targetScore: 150, scoreStep: SKYJO.scoreStep }]);
  });

  it('keeps those of a catalogue game in the saved game its first game creates, expansions included', async () => {
    setParams({ catalogId: '7-wonders-duel' });
    await renderApp(<NewGameScreen />);
    await seatPlayers();
    await pressButton(fr.newGame.toRules);
    await userEvent.press(screen.getByRole('switch', { name: fr.newGame.expansion('Panthéon') }));

    await keep();
    await pressButton(fr.newGame.launch);

    const { templateId, rulesSnapshot } = await startedGame(1);
    const saved = testApp()
      .store.getState()
      .templates.filter((t) => t.catalogId === '7-wonders-duel');
    expect(saved).toMatchObject([{ id: templateId, sheetLines: rulesSnapshot.sheetLines }]);
  });

  it('keeps those of a quick game for the next ones', async () => {
    setParams({});
    const { unmount } = await renderApp(<NewGameScreen />);
    await seatPlayers();
    await pressButton(fr.newGame.toRules);
    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingPerPoint }));
    await keep();
    await pressButton(fr.newGame.launch);
    await startedGame(1);
    await unmount();

    await renderApp(<NewGameScreen />);
    await seatPlayers();
    await pressButton(fr.newGame.toRules);

    expect(screen.getByRole('radio', { name: fr.rules.countingPerPoint })).toBeChecked();
    expect(keepSwitch()).not.toBeOnTheScreen();
  });

  it('is not offered to the rematch of a hand-made game removed since, which has nowhere to keep them', async () => {
    const { templates, games } = testApp().services;
    const { id, name, createdAt: _createdAt, ...rules } = await templates.save({ ...QUICK_RULES, name: 'Jeu de la cave', targetScore: 100 });
    const first = await games.start({ templateId: id, name, rules, participants: GUESTS });
    await templates.delete(id);
    setParams({ rematch: first.id });
    await renderApp(<NewGameScreen />);

    await pressButton(fr.newGame.targetUp);

    expect(keepSwitch()).not.toBeOnTheScreen();
  });
});

describe('a rematch', () => {
  it('keeps the teams of a team game', async () => {
    const teams = [
      { color: 0, members: [{ guestName: 'Léa' }, { guestName: 'Tom' }], teamName: 'Les Rois' },
      { color: 1, members: [{ guestName: 'Zoé' }] },
    ];
    const first = await playSkyjo(150, { rules: { teamPlay: true }, participants: teams });
    setParams({ rematch: first.id });
    await renderApp(<NewGameScreen />);

    await pressButton(fr.newGame.launch);

    const { participants } = await startedGame(2);
    expect(participants.map((p) => p.members?.map((m) => m.guestName))).toEqual([['Léa', 'Tom'], ['Zoé']]);
    expect(participants[0]?.teamName).toBe('Les Rois');
  });

  it('opens on the players when one of them was deleted, the others seated', async () => {
    const [ana, ben] = testApp().store.getState().players;
    const seats = [ana, ben].map((p, color) => ({ playerId: required(p, 'a player').id, color }));
    const first = await playSkyjo(150, { participants: seats });
    await testApp().services.players.delete(required(ben, 'Ben').id);
    setParams({ rematch: first.id });

    await renderApp(<NewGameScreen />);

    expect(screen.getByRole('checkbox', { name: 'Ana' })).toBeChecked();
    expect(screen.queryByRole('checkbox', { name: 'Ben' })).not.toBeOnTheScreen();
  });
});
