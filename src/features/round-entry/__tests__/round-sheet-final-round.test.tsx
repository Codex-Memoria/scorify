import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import type { Game, Rules } from '@/domain/game/types';
import fr from '@/i18n/fr';
import { heardAnnouncements } from '@/test/a11y';
import { endConfirmation as confirmation } from '@/test/endConfirmation';
import { pressOnFakeClock } from '@/test/pressClock';
import { required } from '@/test/required';
import { resetRouter, router } from '@/test/router';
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
  it('says who plays the last turn, saves without asking, and leaves the game running', async () => {
    const game = await openLastTurnSheet();

    await fireEvent.changeText(scoreFieldOf('Cléo'), '6000');

    expect(screen.getByLabelText(`Cléo franchit ${target} : Ana et Ben jouent un dernier tour.`)).toBeOnTheScreen();
    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.validate })));
    expect(Object.values(round.scores)).toEqual([0, 0, 6000]);
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(statusOf(game)).toBe('running');
  });

  it('draws the last-turn banner as a text that is no live region: the announcement is made once, apart', async () => {
    await openLastTurnSheet();

    await fireEvent.changeText(scoreFieldOf('Cléo'), '6000');

    const banner = screen.getByLabelText(`Cléo franchit ${target} : Ana et Ben jouent un dernier tour.`);
    expect(banner.props.accessibilityRole).toBe('text');
    expect(banner.props.accessibilityLiveRegion).toBe('none');
  });

  it('announces the last turn once while the score is typed digit by digit', async () => {
    const said = heardAnnouncements();
    await openLastTurnSheet();

    for (const typed of ['6', '60', '600', '6000', '6100']) await fireEvent.changeText(scoreFieldOf('Cléo'), typed);

    expect(said.filter((message) => message.includes('dernier tour'))).toEqual([`Cléo franchit ${target} : Ana et Ben jouent un dernier tour.`]);
  });

  it('does not play a last turn for the first seat, the others having played theirs after it: the round ends the game', async () => {
    await openLastTurnSheet();

    await fireEvent.changeText(scoreFieldOf('Ana'), '6000');

    expect(screen.getByRole('button', { name: 'Valider et terminer' })).toBeOnTheScreen();
    expect(screen.queryByText(/jouent un dernier tour/)).toBeNull();
  });

  it('says only who plays when the seat that reached the target is in the middle', async () => {
    await openLastTurnSheet();

    await fireEvent.changeText(scoreFieldOf('Ben'), '6000');

    expect(screen.getByLabelText(`Ben franchit ${target} : Ana joue un dernier tour.`)).toBeOnTheScreen();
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

  it('says it is the last round, and asks before ending the game', async () => {
    const game = await openLastTurnSheet({ played: afterCleo });

    expect(screen.getByLabelText(fr.roundWords.round.lastRound)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));

    expect((await confirmation()).getByText('Terminer la partie ?')).toBeOnTheScreen();
    await userEvent.press((await confirmation()).getByRole('button', { name: 'Valider et terminer' }));
    await waitFor(() => expect(statusOf(game)).toBe('finished'));
  });

  it('names the winner by the highest total once the seats before the one who reached the target play', async () => {
    await openLastTurnSheet({ played: afterCleo });

    await fireEvent.changeText(scoreFieldOf('Ana'), '5500');
    await fireEvent.changeText(scoreFieldOf('Ben'), '0');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '0');
    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));

    expect((await confirmation()).getByText(`Ana gagne avec ${fr.format.score(6500)}.`)).toBeOnTheScreen();
  });

  it('claims nothing and saves without asking while the last turn leaves nobody at the target: the game goes on', async () => {
    const game = await openLastTurnSheet({ played: afterCleo });

    await fireEvent.changeText(scoreFieldOf('Cléo'), '-6000');

    expect(screen.queryByLabelText(fr.roundWords.round.lastRound)).toBeNull();
    expect(screen.queryByText(/dernier tour/i)).toBeNull();
    await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: fr.roundWords.round.validate })));
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(statusOf(game)).toBe('running');
    expect(router.back).toHaveBeenCalled();
  });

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

describe('a target that stops the game on the spot', () => {
  it('says the seats after the one that reached it do not play', async () => {
    await openLastTurnSheet({ rules: { ...LAST_TURN_RULES, onTarget: 'immediate' } });

    await fireEvent.changeText(scoreFieldOf('Ana'), '6000');

    expect(screen.getByLabelText(`Ana franchit ${target} : la partie s’arrête, les joueurs suivants ne jouent pas.`)).toBeOnTheScreen();
  });
});
