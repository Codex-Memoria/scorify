import { beforeEach, describe, expect, it } from '@jest/globals';
import { act, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { GameId } from '@/domain/game/ids';
import fr from '@/i18n/fr';
import { useUndoLastRound } from '@/hooks/useUndoLastRound';
import { TestProviders } from '@/test/render';
import { seatIdsOf } from '@/test/seats';
import { classic } from '@/theme/themes';
import { resetApp, testApp } from '@/test/testApp';
import { roundUndoQuestion } from '@/utils/undoQuestion';

beforeEach(() => {
  resetApp();
});

async function gameWithTwoRounds(): Promise<GameId> {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Belote',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [a, b] = seatIdsOf(game, 2);
  await testApp().services.games.submitRound(game.id, { [a]: 10, [b]: 4 });
  await testApp().services.games.submitRound(game.id, { [a]: 2, [b]: 8 });
  return game.id;
}

const roundsOf = (id: GameId) =>
  testApp()
    .store.getState()
    .games.find((g) => g.id === id)?.rounds.length;

describe('useUndoLastRound', () => {
  it('undoes the last round once confirmed', async () => {
    const id = await gameWithTwoRounds();
    const { result } = await renderHook(() => useUndoLastRound(id, roundUndoQuestion(fr.roundWords.round, 2)), { wrapper: TestProviders });

    await act(async () => result.current());
    await userEvent.press(await screen.findByRole('button', { name: fr.roundWords.round.undoConfirm }));

    await waitFor(() => expect(roundsOf(id)).toBe(1));
  });

  it('asks the question it is given, and runs what follows once the round is gone', async () => {
    const id = await gameWithTwoRounds();
    let undone = false;
    const question = { title: 'Corriger la volée ?', body: 'Elle revient dans la saisie.', confirm: 'Corriger' };
    const { result } = await renderHook(() => useUndoLastRound(id, question, () => (undone = true)), { wrapper: TestProviders });

    await act(async () => result.current());
    expect(screen.getByText('Elle revient dans la saisie.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Corriger' }));

    await waitFor(() => expect(undone).toBe(true));
    expect(roundsOf(id)).toBe(1);
  });

  it('asks in red by default, the scores of the round being lost', async () => {
    const id = await gameWithTwoRounds();
    const { result } = await renderHook(() => useUndoLastRound(id, roundUndoQuestion(fr.roundWords.round, 2)), { wrapper: TestProviders });

    await act(async () => result.current());

    expect(await screen.findByRole('button', { name: fr.roundWords.round.undoConfirm })).toHaveStyle({ backgroundColor: classic.colors.danger });
    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));
  });

  it('asks with a filled button when the question says nothing is lost', async () => {
    const id = await gameWithTwoRounds();
    const question = { ...roundUndoQuestion(fr.roundWords.round, 2), look: { destructive: false } };
    const { result } = await renderHook(() => useUndoLastRound(id, question), { wrapper: TestProviders });

    await act(async () => result.current());

    expect(await screen.findByRole('button', { name: fr.roundWords.round.undoConfirm })).toHaveStyle({ backgroundColor: classic.button.primary.bg });
    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));
  });

  it('keeps every round when the question is cancelled', async () => {
    const id = await gameWithTwoRounds();
    const { result } = await renderHook(() => useUndoLastRound(id, roundUndoQuestion(fr.roundWords.round, 2)), { wrapper: TestProviders });

    await act(async () => result.current());
    await userEvent.press(await screen.findByRole('button', { name: fr.common.cancel }));

    expect(roundsOf(id)).toBe(2);
  });
});
