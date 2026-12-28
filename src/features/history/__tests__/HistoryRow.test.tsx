import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { HistoryRow } from '@/features/history/components/HistoryRow';
import type { HistoryRowProps } from '@/features/history/components/HistoryRow';
import { finishGame } from '@/domain/game/lifecycle';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toGameId, toParticipantId } from '@/domain/game/ids';
import type { Game, Participant, RunningGame } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { TICK_ICON_ID } from '@/test/lucide.mock';
import { renderApp } from '@/test/render';
import { bySeat } from '@/test/seats';
import { resetApp } from '@/test/testApp';

jest.mock('lucide-react-native', () => jest.requireActual<typeof import('@/test/lucide.mock')>('@/test/lucide.mock').tickIcons);

const SEATS: readonly Participant[] = [
  { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
  { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
];
const [ANA] = SEATS;
const DATE = fr.format.relativeDay(0, 0);
const DAY_MS = 24 * 60 * 60 * 1000;

function aGame(scores: Readonly<Record<string, number>> | undefined): RunningGame {
  return {
    id: toGameId('g'),
    templateId: null,
    name: 'Mölkky',
    rulesSnapshot: QUICK_RULES,
    participants: SEATS,
    rounds: scores ? [{ index: 1, scores: bySeat(scores) }] : [],
    status: 'running',
    startedAt: 0,
  };
}

function rowProps(over: Partial<HistoryRowProps> = {}): HistoryRowProps {
  return {
    game: aGame({ a: 30, b: 10 }),
    leader: ANA,
    first: true,
    last: true,
    nowMs: 0,
    onOpen: () => undefined,
    selection: 'off',
    onSelect: () => undefined,
    ...over,
  };
}

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('history row', () => {
  it('says where a running game stands in a sentence, then its table and rounds', async () => {
    await renderApp(<HistoryRow {...rowProps()} />);

    expect(screen.getByRole('button')).toHaveTextContent(/Ana mène avec 30\s· 2\sjoueurs\s· 1\stour$/);
  });

  it('keeps each count whole and its dot at the end of the line', async () => {
    await renderApp(<HistoryRow {...rowProps()} />);

    const written = screen.getAllByText(/joueurs/).map((text) => text.props.children);
    expect(written).toContain('\xa0· 2\xa0joueurs\xa0· 1\xa0tour');
  });

  it('never cuts the state short with an ellipsis', async () => {
    await renderApp(<HistoryRow {...rowProps()} />);

    const texts = [...screen.getAllByText(/Ana mène avec 30/), ...screen.getAllByText(/2 joueurs/)];
    expect(texts.map((text) => text.props.numberOfLines)).toEqual(texts.map(() => undefined));
  });

  it('says a finished game’s winner', async () => {
    await renderApp(<HistoryRow {...rowProps({ game: finishGame(aGame({ a: 10, b: 49 }), 'manual', 0) })} />);

    expect(screen.getByRole('button')).toHaveTextContent(/Ben gagne avec 49\s· 2\sjoueurs\s· 1\stour$/);
  });

  it('says a game without a round has none, alone', async () => {
    await renderApp(<HistoryRow {...rowProps({ game: aGame(undefined), leader: undefined })} />);

    expect(screen.getByText('Aucun tour joué')).toBeOnTheScreen();
    expect(screen.queryByText(/joueurs/)).toBeNull();
  });

  it('is one button read as a sentence from the game’s name, its date and where it stands', async () => {
    await renderApp(<HistoryRow {...rowProps()} />);

    expect(screen.getByRole('button', { name: `Mölkky, ${DATE}, Ana mène avec 30, 2 joueurs, 1 tour` })).toBeOnTheScreen();
  });

  it('opens its game when pressed', async () => {
    const opened: string[] = [];
    await renderApp(<HistoryRow {...rowProps({ onOpen: (game) => void opened.push(game.name) })} />);

    await userEvent.press(screen.getByRole('button', { name: /Mölkky/ }));

    expect(opened).toEqual(['Mölkky']);
  });

  it('starts selecting with its game when a game in progress is long pressed', async () => {
    const selected: string[] = [];
    await renderApp(<HistoryRow {...rowProps({ onSelect: (game) => void selected.push(game.name) })} />);

    await userEvent.longPress(screen.getByRole('button', { name: /Mölkky/ }));

    expect(selected).toEqual(['Mölkky']);
  });

  it('offers a game in progress the screen reader’s « select » action, which starts selecting as a long press does', async () => {
    const selected: string[] = [];
    await renderApp(<HistoryRow {...rowProps({ onSelect: (game) => void selected.push(game.name) })} />);
    const row = screen.getByRole('button', { name: /Mölkky/ });

    await fireEvent(row, 'accessibilityAction', { nativeEvent: { actionName: 'select' } });

    expect(row.props.accessibilityActions).toEqual([{ name: 'select', label: fr.history.select }]);
    expect(selected).toEqual(['Mölkky']);
  });

  it('ignores a screen reader action that is not « select »', async () => {
    const selected: string[] = [];
    await renderApp(<HistoryRow {...rowProps({ onSelect: (game) => void selected.push(game.name) })} />);

    await fireEvent(screen.getByRole('button', { name: /Mölkky/ }), 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });

    expect(selected).toEqual([]);
  });

  it('keeps a finished game out of the selection: no long press, no « select » action', async () => {
    const selected: string[] = [];
    const finished = finishGame(aGame({ a: 10, b: 49 }), 'manual', 0);
    await renderApp(<HistoryRow {...rowProps({ game: finished, onSelect: (game) => void selected.push(game.name) })} />);
    const row = screen.getByRole('button', { name: /Mölkky/ });

    await userEvent.longPress(row);

    expect(row.props.accessibilityActions).toBeUndefined();
    expect(selected).toEqual([]);
  });

  it('reads a game in progress as an unchecked checkbox while games are selected, without a tick', async () => {
    await renderApp(<HistoryRow {...rowProps({ selection: 'unchecked' })} />);

    const row = screen.getByRole('checkbox', { name: /Mölkky/ });
    expect(row).not.toBeChecked();
    expect(within(row).queryByTestId(TICK_ICON_ID)).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('reads a game in progress as a checked checkbox once selected, with a tick', async () => {
    await renderApp(<HistoryRow {...rowProps({ selection: 'checked' })} />);

    const row = screen.getByRole('checkbox', { name: /Mölkky/ });
    expect(row).toBeChecked();
    expect(within(row).getByTestId(TICK_ICON_ID)).toBeOnTheScreen();
  });

  it('draws no tick on a finished game while games are selected', async () => {
    const finished = finishGame(aGame({ a: 10, b: 49 }), 'manual', 0);
    await renderApp(<HistoryRow {...rowProps({ game: finished, selection: 'unchecked' })} />);

    expect(screen.queryByTestId(TICK_ICON_ID)).toBeNull();
  });

  it('selects or deselects its game when pressed while games are selected, and opens nothing', async () => {
    const selected: string[] = [];
    const opened: string[] = [];
    const onOpen = (game: Game): void => void opened.push(game.name);
    await renderApp(<HistoryRow {...rowProps({ selection: 'unchecked', onOpen, onSelect: (game) => void selected.push(game.name) })} />);

    await userEvent.press(screen.getByRole('checkbox', { name: /Mölkky/ }));

    expect(selected).toEqual(['Mölkky']);
    expect(opened).toEqual([]);
  });

  it('reads a finished game as disabled while games are selected, and opens nothing', async () => {
    const opened: string[] = [];
    const finished = finishGame(aGame({ a: 10, b: 49 }), 'manual', 0);
    await renderApp(<HistoryRow {...rowProps({ game: finished, selection: 'unchecked', onOpen: (game) => void opened.push(game.name) })} />);
    const row = screen.getByRole('button', { name: /Mölkky/ });

    await userEvent.press(row);

    expect(row).toBeDisabled();
    expect(opened).toEqual([]);
  });

  it('dates a game in progress by its start', async () => {
    await renderApp(<HistoryRow {...rowProps({ nowMs: 3 * DAY_MS })} />);

    expect(screen.getByText(fr.format.relativeDay(0, 3 * DAY_MS))).toBeOnTheScreen();
  });

  it('dates a finished game by its end', async () => {
    const finished = finishGame(aGame({ a: 10, b: 49 }), 'manual', 3 * DAY_MS);
    await renderApp(<HistoryRow {...rowProps({ game: finished, nowMs: 3 * DAY_MS })} />);

    expect(screen.getByText(fr.format.relativeDay(3 * DAY_MS, 3 * DAY_MS))).toBeOnTheScreen();
  });

  it('puts the date beside the name', async () => {
    await renderApp(<HistoryRow {...rowProps()} />);

    expect(screen.getByText(DATE).parent).toBe(screen.getByText('Mölkky').parent);
  });

  it('puts the date under the name at the largest text size, where the name would break', async () => {
    atLargestText();
    await renderApp(<HistoryRow {...rowProps()} />);

    expect(screen.getByText(DATE).parent).not.toBe(screen.getByText('Mölkky').parent);
  });
});
