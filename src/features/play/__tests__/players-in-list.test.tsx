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

describe('score sheet list rows', () => {
  it('shows no rank number, the rows being in rank order', async () => {
    await listOf([300, 100]);

    expect(screen.queryByText('1')).not.toBeOnTheScreen();
    expect(screen.queryByText('2')).not.toBeOnTheScreen();
  });

  it('keeps the place in the accessible name of each row', async () => {
    await listOf([300, 100]);

    expect(lineOf('Ana').props.accessibilityLabel).toContain(fr.common.rankLabel(fr.format.ordinal(1), 'Ana'));
    expect(lineOf('Ben').props.accessibilityLabel).toContain(fr.common.rankLabel(fr.format.ordinal(2), 'Ben'));
  });

  it('puts the pill on the leading total and on every total tied with it, and draws the others plain', async () => {
    await listOf([300, 300, 100]);

    const pillOf = (total: string) => screen.getAllByText(total).map((t) => StyleSheet.flatten(t.parent?.props.style).backgroundColor);

    expect(pillOf('300')).toEqual([classic.colors.primarySoft, classic.colors.primarySoft]);
    expect(pillOf('100')).toEqual([NONE]);
  });
});

describe('score sheet list row layout', () => {
  it('keeps the note under the name outside the line the total shares with the name', async () => {
    await listOf([300, 100]);

    const note = screen.getByText(`${fr.game.ahead(200)} · ${fr.roundWords.round.last('300')}`);
    const nameLine = required(screen.getByText('Ana').parent?.parent, 'the line of the name and the total');
    expect(StyleSheet.flatten(nameLine.props.style).flexWrap).toBe('wrap');
    expect(within(nameLine).queryByText(note.props.children)).not.toBeOnTheScreen();
  });

  it('reads the gap and the last round aloud as separate phrases', async () => {
    await listOf([300, 100]);

    expect(lineOf('Ana').props.accessibilityLabel).toContain(`${fr.game.ahead(200)}, ${fr.roundWords.round.last('300')}`);
  });
});

describe('score sheet list medals', () => {
  it('marks the first three places with gold, silver and bronze, and none below', async () => {
    await listOf([500, 400, 300, 200, 100]);

    expect(NAMES.map(borderOf)).toEqual([medal.gold, medal.silver, medal.bronze, NONE, NONE]);
  });

  it('gives seats tied first the same gold, then the next place its own', async () => {
    await listOf([500, 500, 300, 200]);

    expect(NAMES.slice(0, 4).map(borderOf)).toEqual([medal.gold, medal.gold, medal.bronze, NONE]);
  });

  it('gives seats tied second the same silver, as the podium’s steps do', async () => {
    await listOf([500, 300, 300, 100]);

    expect(NAMES.slice(0, 4).map(borderOf)).toEqual([medal.gold, medal.silver, medal.silver, NONE]);
  });

  it('gives every seat tied first the gold, and none a medal after them', async () => {
    await listOf([500, 500, 500, 500]);

    expect(NAMES.slice(0, 4).map(borderOf)).toEqual([medal.gold, medal.gold, medal.gold, medal.gold]);
  });

  it('gives no seat a medal before the first round, when every seat ranks first', async () => {
    await listOf([0, 0, 0], false);

    expect(NAMES.slice(0, 3).map(borderOf)).toEqual([NONE, NONE, NONE]);
  });

  it('wears the theme’s card metals', async () => {
    await listOf([500, 400, 300]);

    const { gold, silver, bronze } = classic.colors.medalOnSurface;
    expect(NAMES.slice(0, 3).map(borderOf)).toEqual([gold, silver, bronze]);
  });
});
