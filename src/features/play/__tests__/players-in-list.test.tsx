import { StyleSheet } from 'react-native';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderInTheme } from '@/test/renderInTheme';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { ScoreSheetOf } from '@/test/ScoreSheetOf';
import { resetApp, testApp } from '@/test/testApp';
import { classic } from '@/theme/themes';

const NAMES = ['Ana', 'Ben', 'Cléo', 'Dan', 'Eve'] as const;
const medal = classic.colors.medalOnSurface;
const NONE = 'transparent';

/** A game of Ana, Ben… who scored `scores` in a single round, or in none with `played` false. */
async function listOf(scores: readonly number[], played = true): Promise<void> {
  const { services } = testApp();
  const started = await services.games.start({
    templateId: null,
    name: 'Test',
    rules: QUICK_RULES,
    participants: scores.map((_, color) => ({ guestName: required(NAMES[color], 'name'), color })),
  });
  if (played) {
    await services.games.submitRound(started.id, Object.fromEntries(started.participants.map((p, i) => [p.id, required(scores[i], 'score')])));
  }
  const game = required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === started.id),
    'started game'
  );
  await renderInTheme('classic', <ScoreSheetOf game={game} />);
}

/** The line of the seat called `name`, found by its accessible name, which starts with the place and the name. */
const lineOf = (name: string) => screen.getByLabelText(new RegExp(`^\\d+(er|e) : ${name},`));

const borderOf = (name: string): unknown => StyleSheet.flatten(lineOf(name).props.style).borderLeftColor;

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('score sheet list row layout', () => {
  it('keeps the note under the name outside the line the total shares with the name', async () => {
    await listOf([300, 100]);

    const note = screen.getByText(`${fr.game.ahead(200)} · ${fr.roundWords.round.last('300')}`);
    const nameLine = required(screen.getByText('Ana').parent?.parent, 'the line of the name and the total');
    expect(StyleSheet.flatten(nameLine.props.style).flexWrap).toBe('wrap');
    expect(within(nameLine).queryByText(note.props.children)).not.toBeOnTheScreen();
  });
});

describe('score sheet list medals', () => {
  it('gives seats tied first the same gold, then the next place its own', async () => {
    await listOf([500, 500, 300, 200]);

    expect(NAMES.slice(0, 4).map(borderOf)).toEqual([medal.gold, medal.gold, medal.bronze, NONE]);
  });

  it('gives no seat a medal before the first round, when every seat ranks first', async () => {
    await listOf([0, 0, 0], false);

    expect(NAMES.slice(0, 3).map(borderOf)).toEqual([NONE, NONE, NONE]);
  });
});
