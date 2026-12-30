import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import type { Game, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { endConfirmation as confirmation } from '@/test/endConfirmation';
import { pressOnFakeClock } from '@/test/pressClock';
import { required } from '@/test/required';
import { resetRouter } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { MILLE_SABORDS_RULES, openRoundSheet, scoreFieldOf, storedGameOf, type OpenRoundSheetOptions } from '@/test/roundSheet';
import { resetApp, testApp } from '@/test/testApp';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

const LAST_TURN_RULES: Rules = { ...MILLE_SABORDS_RULES, onTarget: 'oneMoreRound' };

const openLastTurnSheet = (options: Readonly<OpenRoundSheetOptions> = {}): Promise<Game> => openRoundSheet({ rules: LAST_TURN_RULES, ...options });

const statusOf = (game: Game) => storedGameOf(game)?.status;

const target = fr.format.score(6000);

describe('a round that brings a seat to a target that gives a last turn', () => {
  it('draws the last-turn banner as a text that is no live region: the announcement is made once, apart', async () => {
    await openLastTurnSheet();

    await fireEvent.changeText(scoreFieldOf('Cléo'), '6000');

    const banner = screen.getByLabelText(`Cléo franchit ${target} : Ana et Ben jouent un dernier tour.`);
    expect(banner.props.accessibilityRole).toBe('text');
    expect(banner.props.accessibilityLiveRegion).toBe('none');
  });
});

describe('Mille Sabords from the catalogue', () => {
  it('gives a last turn to the seats before the one that reaches 6 000, without ending the game', async () => {
    const catalogGame = required(getCatalogGame('mille-sabords'), 'catalogue game mille-sabords');
    const template = await testApp().services.templates.ensureCatalogGame(catalogGame, 'fr');
    const game = await openRoundSheet({ template });

    await fireEvent.changeText(scoreFieldOf('Cléo'), '6000');

    expect(screen.getByLabelText(`Cléo franchit ${target} : Ana et Ben jouent un dernier tour.`)).toBeOnTheScreen();
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.validate })));
    expect(statusOf(game)).toBe('running');
  });
});

describe('the last turn', () => {
  const afterCleo: [number, number, number][] = [[1000, 2000, 6000]];

  it('stops the game on the spot for the next round that brings a seat to the target, with no new last turn', async () => {
    const game = await openLastTurnSheet({ played: [...afterCleo, [0, 0, -6000]] });

    await fireEvent.changeText(scoreFieldOf('Cléo'), '6000');

    expect(screen.getByLabelText(`Cléo franchit ${target} : la partie s’arrête, les joueurs suivants ne jouent pas.`)).toBeOnTheScreen();
    expect(screen.queryByText(/jouent un dernier tour/)).toBeNull();
    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));
    await userEvent.press((await confirmation()).getByRole('button', { name: 'Valider et terminer' }));
    await waitFor(() => expect(statusOf(game)).toBe('finished'));
  });
});
