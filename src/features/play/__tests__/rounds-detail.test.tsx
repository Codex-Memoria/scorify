import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { ScoreSheetOf } from '@/test/ScoreSheetOf';
import { resetApp, testApp } from '@/test/testApp';

/** Draws the sheet of a game of Ana and Ben, each round scored `[ana, ben]`. */
async function sheetOf(rounds: readonly (readonly [ana: number, ben: number])[], readOnly = false): Promise<void> {
  const { services } = testApp();
  const started = await services.games.start({
    templateId: null,
    name: 'Test',
    rules: QUICK_RULES,
    participants: ['Ana', 'Ben'].map((guestName, color) => ({ guestName, color })),
  });
  const [ana, ben] = started.participants.map((p) => p.id);
  for (const [anaScore, benScore] of rounds) {
    await services.games.submitRound(started.id, { [required(ana, 'Ana')]: anaScore, [required(ben, 'Ben')]: benScore });
  }
  const game = required(
    testApp()
      .store.getState()
      .games.find((g) => g.id === started.id),
    'started game'
  );
  await renderApp(<ScoreSheetOf game={game} readOnly={readOnly} />);
}

beforeEach(() => {
  resetApp();
  resetRouter();
});

describe('rounds detail', () => {
  it('keeps the rounds folded under « Détail des N tours » until it is opened', async () => {
    await sheetOf([
      [300, 100],
      [50, 60],
    ]);
    const detail = screen.getByRole('button', { name: fr.roundWords.round.detail(2) });

    expect(detail).toBeCollapsed();
    expect(screen.queryByText(fr.roundWords.round.title(1))).not.toBeOnTheScreen();

    await userEvent.press(detail);

    expect(screen.getByRole('button', { name: fr.roundWords.round.detail(2) })).toBeExpanded();
    expect(screen.getByText(fr.roundWords.round.title(1))).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.roundWords.round.cellA11y('Ben', 2, '60'))).toBeOnTheScreen();
  });

  it('lists the latest round first once opened', async () => {
    await sheetOf([
      [300, 100],
      [50, 60],
    ]);
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(2) }));

    expect(screen.getAllByRole('header').map((t) => t.props.children)).toEqual([fr.roundWords.round.title(2), fr.roundWords.round.title(1)]);
  });

  it('lists the seats of a round in rank order and lets their scores grow with the text size', async () => {
    await sheetOf([[100, 300]]);
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(1) }));

    const line = screen.getByLabelText(fr.roundWords.round.cellA11y('Ben', 1, '300'));
    expect(within(line).getByText('300').props.maxFontSizeMultiplier).toBeUndefined();
    expect(screen.getAllByLabelText(/, tour 1 : /).map((l) => l.props.accessibilityLabel)).toEqual([
      fr.roundWords.round.cellA11y('Ben', 1, '300'),
      fr.roundWords.round.cellA11y('Ana', 1, '100'),
    ]);
  });

  it('opens a round’s menu from its title to correct or delete it', async () => {
    await sheetOf([[300, 100]]);
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(1) }));
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.actionsA11y(1) }));

    expect(screen.getByText(fr.rounds.editShort)).toBeOnTheScreen();
    expect(screen.getByText(fr.common.delete)).toBeOnTheScreen();
  });

  it('offers no round menu on a read-only sheet', async () => {
    await sheetOf([[300, 100]], true);
    await userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.detail(1) }));

    expect(screen.getByText(fr.roundWords.round.title(1))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: fr.roundWords.round.actionsA11y(1) })).not.toBeOnTheScreen();
  });

  it('has no detail button before the first round', async () => {
    await sheetOf([]);

    expect(screen.queryByRole('button', { name: /^Détail/ })).not.toBeOnTheScreen();
  });

  it('says « Détail du tour » for a single round', async () => {
    await sheetOf([[300, 100]]);

    expect(screen.getByRole('button', { name: 'Détail du tour' })).toBeOnTheScreen();
  });
});
