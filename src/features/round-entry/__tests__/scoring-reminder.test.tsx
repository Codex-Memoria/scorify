import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { qwixx } from '@/catalog/games/qwixx.game';
import { harmonies } from '@/catalog/games/harmonies.game';
import type { CatalogGame } from '@/catalog/types';
import { ScoringReminder } from '@/features/round-entry/components/ScoringReminder';
import { reminderRows } from '@/features/round-entry/utils/scoringReminder';
import fr from '@/i18n/fr';
import { atLargestText } from '@/test/atLargestText';
import { renderApp } from '@/test/render';
import { resetApp } from '@/test/testApp';

const rowsOf = (game: CatalogGame) => reminderRows(fr, 'fr', game, { lines: game.rules.sheetLines ?? [], seatCount: 2 });
/** The trees of Harmonies, counted by their height. */
const TREES = rowsOf(harmonies).filter(({ lines }) => lines.includes('trees'));

beforeEach(() => {
  resetApp();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('the scoring reminder on screen', () => {
  it('says which line comes off the total', async () => {
    await renderApp(<ScoringReminder rows={rowsOf(qwixx)} catalogId={qwixx.id} />);

    expect(screen.getByLabelText(new RegExp(`^${fr.sheetLines.penalties}\\..*${fr.finalScore.subtracted}`))).toBeOnTheScreen();
  });

  it('lays the steps of a scale side by side, under its unit written once', async () => {
    await renderApp(<ScoringReminder rows={TREES} catalogId={harmonies.id} />);

    expect(screen.getAllByText('Hauteur')).toHaveLength(1);
    expect(screen.queryByText('Hauteur 1')).not.toBeOnTheScreen();
  });

  it('gives each step of a scale its own line at the largest text size', async () => {
    atLargestText();
    await renderApp(<ScoringReminder rows={TREES} catalogId={harmonies.id} />);

    for (const step of ['Hauteur 1', 'Hauteur 2', 'Hauteur 3']) expect(screen.getByText(step)).toBeOnTheScreen();
  });
});
