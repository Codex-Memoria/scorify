import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AccessibilityInfo, Platform } from 'react-native';
import { fireEvent, screen, userEvent, waitFor, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { getCatalogGame } from '@/catalog/entries';
import RoundSheet from '@/features/round-entry/screens/RoundSheetScreen';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { classic } from '@/theme/themes';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { styleOf } from '@/test/hostElements';
import { MILLE_SABORDS_RULES, openRoundSheet, scoreFieldOf, storedGameOf } from '@/test/roundSheet';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { seatIdsOf } from '@/test/seats';
import { pressOnFakeClock } from '@/test/pressClock';
import { heardAnnouncements } from '@/test/a11y';
import { endConfirmation as confirmation } from '@/test/endConfirmation';
import { atLargestText } from '@/test/atLargestText';
import { numberKeyboard } from '@/ui/forms/numberKeyboard';
import { SHEET_GRABBER_TEST_ID } from '@/ui/layout/SheetGrabber';

/** Types the scores of a round Ana wins by passing the target, and presses the sheet's main button. */
async function validateWinningRound(): Promise<void> {
  await fireEvent.changeText(scoreFieldOf('Ana'), '6200');
  await fireEvent.changeText(scoreFieldOf('Ben'), '300');
  await fireEvent.changeText(scoreFieldOf('Cléo'), '0');
  await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('round sheet', () => {
  it.each([
    ['ios', 0],
    ['android', 1],
  ] as const)('marks itself as swipeable where it is a sheet, not where it is a page (%s)', async (os, grabbers) => {
    jest.replaceProperty(Platform, 'OS', os);
    await openRoundSheet();
    expect(screen.queryAllByTestId(SHEET_GRABBER_TEST_ID)).toHaveLength(grabbers);

    setParams({ id: 'gone' });
    await renderApp(<RoundSheet />);
    expect(screen.getByText(fr.game.missing)).toBeOnTheScreen();
    expect(screen.queryAllByTestId(SHEET_GRABBER_TEST_ID)).toHaveLength(grabbers);
  });

  it('folds and unfolds how to count the points for a catalogue game, with a way to its full guide', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'catalogue game skyjo');
    const template = await testApp().services.templates.ensureCatalogGame(skyjo, 'fr');
    await openRoundSheet({ template, names: ['Ana', 'Ben'] });

    const toggle = screen.getByRole('button', { name: 'Comment compter les points' });
    expect(screen.queryByText(skyjo.scoringHelp.fr)).toBeNull();
    expect(toggle).toBeCollapsed();
    await userEvent.press(toggle);
    expect(toggle).toBeExpanded();
    expect(screen.getByText(skyjo.scoringHelp.fr)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: 'Voir la fiche complète' }));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/games/guide', params: { catalogId: 'skyjo', rulesOnly: '1' } });
    await userEvent.press(toggle);
    expect(screen.queryByText(skyjo.scoringHelp.fr)).toBeNull();
  });

  it('says « En tête » on the seat of the leader, and on no other', async () => {
    const game = await openRoundSheet();
    expect(screen.queryByText('En tête')).toBeNull();
    await testApp().services.games.submitRound(game.id, Object.fromEntries(game.participants.map((p, i) => [p.id, i === 1 ? 300 : 100])));
    setParams({ id: game.id });
    await renderApp(<RoundSheet />);

    expect(screen.getAllByText('En tête')).toHaveLength(1);
  });

  it('shows no scoring help for a game made by hand', async () => {
    await openRoundSheet();
    expect(screen.queryByText('Comment compter les points')).toBeNull();
  });

  it('announces the end banner once while the winning score is typed digit by digit', async () => {
    const said = heardAnnouncements();
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ben'), '300');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '0');

    for (const typed of ['6', '60', '600', '6000', '6200']) await fireEvent.changeText(scoreFieldOf('Ana'), typed);

    expect(said.filter((message) => message.includes('franchit'))).toEqual([
      `Ana franchit ${fr.format.score(6000)}\u00A0: la partie se termine à la validation.`,
    ]);
  });

  it('tells who wins when validating ends the game, without raising an alert', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');
    await fireEvent.changeText(scoreFieldOf('Ben'), '300');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '0');

    const banner = screen.getByLabelText(`Ana franchit ${fr.format.score(6000)}\u00A0: Ana gagne avec ${fr.format.score(6200)}.`);

    expect(banner.props.accessibilityRole).toBe('text');
    expect(banner.props.accessibilityLiveRegion).toBe('none');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('saves the typed scores, negatives and a leading + included, then closes', async () => {
    const game = await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '+10000');
    await fireEvent.changeText(scoreFieldOf('Ben'), '-1000');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '300');
    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));
    const round = await roundAddedBy(async () => userEvent.press((await confirmation()).getByRole('button', { name: 'Valider et terminer' })));

    const [a, b, c] = seatIdsOf(game, 3);
    expect(round.scores).toEqual({ [a]: 10000, [b]: -1000, [c]: 300 });
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });

  it('asks before a round that ends the game, naming the winner, and saves nothing yet', async () => {
    const game = await openRoundSheet();

    await validateWinningRound();

    expect((await confirmation()).getByText('Terminer la partie ?')).toBeOnTheScreen();
    expect((await confirmation()).getByText(`Ana gagne avec ${fr.format.score(6200)}.`)).toBeOnTheScreen();
    expect(storedGameOf(game)?.rounds).toHaveLength(0);
  });

  it('gives back the round, untouched, when the end is not confirmed', async () => {
    const game = await openRoundSheet();
    await validateWinningRound();

    await userEvent.press((await confirmation()).getByRole('button', { name: 'Revenir au tour' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(scoreFieldOf('Ana').props.value).toBe('6200');
    expect(storedGameOf(game)?.rounds).toHaveLength(0);
    expect(router.back).not.toHaveBeenCalled();
  });

  it('does not offer « Annuler », which is already the header’s own button', async () => {
    await openRoundSheet();

    await validateWinningRound();

    expect((await confirmation()).queryByRole('button', { name: 'Annuler' })).toBeNull();
  });

  it('saves a round that does not end the game without asking', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '300');
    await fireEvent.changeText(scoreFieldOf('Ben'), '200');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '100');

    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider le tour' })));

    expect(Object.values(round.scores)).toEqual([300, 200, 100]);
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
  });

  it('waits on a score that is not a number, and says why on the main button and under the field', async () => {
    await openRoundSheet();

    await fireEvent.changeText(scoreFieldOf('Ben'), 'abc');

    const waiting = screen.getByRole('button', { name: fr.common.labelled(fr.roundWords.round.validate, fr.round.fixScore(1)) });
    expect(waiting).toBeDisabled();
    expect(within(waiting).getByText(fr.round.fixScore(1))).toBeOnTheScreen();
    expect(screen.getByText(fr.errors.notInteger)).toBeOnTheScreen();
  });

  it('answers a press on the waiting button by saying who to fix, the focus staying on the button and nothing saved', async () => {
    const said = heardAnnouncements();
    const sendEvent = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');
    const game = await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ben'), 'abc');

    await userEvent.press(screen.getByRole('button', { name: fr.common.labelled(fr.roundWords.round.validate, fr.round.fixScore(1)) }));

    expect(said).toContain(fr.common.labelled('Ben', fr.errors.notInteger));
    expect(screen.queryByText('Scores à corriger')).toBeNull();
    expect(sendEvent).not.toHaveBeenCalled();
    expect(storedGameOf(game)?.rounds).toHaveLength(0);
    expect(router.back).not.toHaveBeenCalled();
  });

  it('stops waiting once the score is fixed', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ben'), 'abc');

    await fireEvent.changeText(scoreFieldOf('Ben'), '200');

    expect(screen.getByRole('button', { name: fr.roundWords.round.validate })).toBeEnabled();
    expect(screen.queryByText(fr.errors.notInteger)).toBeNull();
  });

  it('writes the guidance once at the top and gives it to each field as its hint', async () => {
    await openRoundSheet();
    const guidance = 'Nombres entiers, négatifs possibles, par 100';

    expect(screen.getByText(guidance)).toBeOnTheScreen();
    for (const name of ['Ana', 'Ben', 'Cléo']) expect(scoreFieldOf(name)).toHaveProp('accessibilityHint', guidance);
  });

  it('leaves the step out of the guidance at a step of 1', async () => {
    await openRoundSheet({ name: 'Scrabble', names: ['Ana'], rules: { ...QUICK_RULES, allowNegative: false } });

    expect(screen.getByText('Nombres entiers')).toBeOnTheScreen();
    expect(scoreFieldOf('Ana')).toHaveProp('accessibilityHint', 'Nombres entiers');
  });

  it('reads each seat’s controls in the order they are drawn: minus, field, plus, then the quick bar', async () => {
    await openRoundSheet();

    const ana = screen.getAllByLabelText(/Ana/).map((element) => element.props.accessibilityLabel);

    expect(ana.slice(0, 3)).toEqual(['Retirer 100 à Ana', 'Score de Ana', 'Ajouter 100 à Ana']);
    expect(ana.slice(3).every((name) => /^(Retirer|Ajouter) .* à Ana$/.test(name))).toBe(true);
  });

  it('puts « Annuler » above the title at the largest text size, so focus reads it first', async () => {
    atLargestText();
    await openRoundSheet();

    const [first, second] = screen.getAllByText(/^(Annuler|Tour 01)$/);

    expect(first).toHaveTextContent('Annuler');
    expect(second).toHaveTextContent('Tour 01');
  });

  it('marks the field that has the focus', async () => {
    await openRoundSheet();

    await fireEvent(scoreFieldOf('Ana'), 'focus');

    expect(scoreFieldOf('Ana')).toHaveStyle({ borderColor: classic.colors.primary });
  });

  it('unmarks a field that loses the focus', async () => {
    await openRoundSheet();
    await fireEvent(scoreFieldOf('Ana'), 'focus');

    await fireEvent(scoreFieldOf('Ana'), 'blur');

    expect(scoreFieldOf('Ana')).not.toHaveStyle({ borderColor: classic.colors.primary });
  });

  it('moves a seat down in the playing order', async () => {
    await openRoundSheet();
    await userEvent.press(screen.getByRole('button', { name: fr.round.orderA11y }));

    await userEvent.press(screen.getByRole('button', { name: fr.common.moveDown('Ana') }));
    await userEvent.press(screen.getByRole('button', { name: fr.round.orderDoneA11y }));

    expect(screen.getAllByLabelText(/^Score de /).map((field) => field.props.accessibilityLabel)).toEqual([
      'Score de Ben',
      'Score de Ana',
      'Score de Cléo',
    ]);
  });

  it('does not move the first seat up, nor the last one down', async () => {
    await openRoundSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.round.orderA11y }));

    expect(screen.getByRole('button', { name: fr.common.moveUp('Ana') })).toBeDisabled();
    expect(screen.getByRole('button', { name: fr.common.moveDown('Cléo') })).toBeDisabled();
  });

  it('names the sheet by its round, as a header', async () => {
    await openRoundSheet();

    expect(screen.getByRole('header', { name: 'Tour 1' })).toBeOnTheScreen();
  });

  it('binds the round number to the title with a no-break space, so a title that wraps carries it along', async () => {
    await openRoundSheet();

    // The default normalizer reads any space as a plain one, which would let the number part from its noun.
    expect(screen.getByRole('header', { name: 'Tour 1' })).toHaveTextContent('Tour\u00a001', { normalizer: (text) => text });
  });

  it('closes from its header', async () => {
    await openRoundSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('badges the seat that deals the round, once', async () => {
    await openRoundSheet({ rules: { ...MILLE_SABORDS_RULES, rotatingDealer: true } });

    expect(screen.getAllByLabelText(fr.dealer.a11y)).toHaveLength(1);
  });

  it.each(['Ajouter 500 à Ana', `Retirer ${fr.format.score(1000)} à Ana`, fr.round.orderA11y])('draws "%s" one touch target high', async (name) => {
    await openRoundSheet();

    expect(Number(styleOf(screen.getByRole('button', { name })).minHeight)).toBeGreaterThanOrEqual(classic.size.touch);
  });

  it('draws no quick bar under a game without quick buttons, the buttons around each field staying', async () => {
    await openRoundSheet({ name: 'Scrabble', names: ['Ana'], rules: { ...QUICK_RULES, scoreStep: 100, quickButtons: false } });

    expect(screen.getByRole('button', { name: 'Ajouter 100 à Ana' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Ajouter 500 à Ana' })).toBeNull();
    expect(screen.queryByRole('button', { name: `Ajouter ${fr.format.score(1000)} à Ana` })).toBeNull();
  });

  it('draws the quick bar under a game with quick buttons, even at a step of 1', async () => {
    await openRoundSheet({ name: 'Scrabble', names: ['Ana'], rules: { ...QUICK_RULES, quickButtons: true } });

    expect(screen.getByRole('button', { name: 'Ajouter 5 à Ana' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Ajouter 10 à Ana' })).toBeOnTheScreen();
  });

  it('adds the quick-bar amounts to the active player', async () => {
    await openRoundSheet();
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 1 000 à Ana' }));
    expect(scoreFieldOf('Ana')).toHaveDisplayValue('1000');
  });

  it('says the score a button sets and the seat’s new total', async () => {
    const said = heardAnnouncements();
    await openRoundSheet();

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 1 000 à Ana' }));

    const thousand = fr.format.score(1000);
    expect(said).toEqual([fr.common.labelled('Ana', fr.roundWords.round.stepped(thousand, thousand))]);
    expect(screen.getByLabelText(fr.round.totalA11y(fr.format.score(0), thousand))).toBeOnTheScreen();
  });

  it('shows each seat’s total going into the round, already before a score is typed', async () => {
    await openRoundSheet({ names: ['Ana', 'Ben'], played: [[400, 0]] });

    const four = fr.format.score(400);
    expect(screen.getByText(`${four} → ${four}`)).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.round.totalA11y(four, four))).toBeOnTheScreen();
  });

  it('takes a negative score from the system keyboard, with no sign button of its own', async () => {
    await openRoundSheet();

    await fireEvent.changeText(scoreFieldOf('Ana'), '-300');

    expect(scoreFieldOf('Ana')).toHaveProp('keyboardType', numberKeyboard(true));
    expect(screen.getByText('0 → −300')).toBeOnTheScreen();
    expect(screen.queryByLabelText(/signe/)).toBeNull();
  });

  it('corrects an earlier round in place', async () => {
    const game = await openRoundSheet({
      name: 'Test',
      names: ['Ana', 'Ben'],
      rules: QUICK_RULES,
      played: [
        [5, 5],
        [7, 7],
      ],
      params: { edit: '1' },
    });
    const [a] = seatIdsOf(game, 1);

    expect(scoreFieldOf('Ana')).toHaveDisplayValue('5');
    await fireEvent.changeText(scoreFieldOf('Ana'), '50');
    await userEvent.press(screen.getByRole('button', { name: 'Enregistrer le tour' }));
    await waitFor(() =>
      expect(
        testApp()
          .store.getState()
          .games[0]?.rounds.map((r) => r.scores[a])
      ).toEqual([50, 7])
    );
  });

  it('asks once when the main button is pressed twice, and saves a single round', async () => {
    const game = await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');
    await fireEvent.changeText(scoreFieldOf('Ben'), '300');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '0');
    const main = screen.getByRole('button', { name: 'Valider et terminer' });

    await userEvent.press(main);
    await userEvent.press(main);

    expect(await screen.findAllByText('Terminer la partie ?')).toHaveLength(1);
    await userEvent.press((await confirmation()).getByRole('button', { name: 'Valider et terminer' }));
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(storedGameOf(game)?.rounds).toHaveLength(1);
  });

  it('names the score to fix instead of asking to end the game when the round cannot be saved', async () => {
    const said = heardAnnouncements();
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');
    await fireEvent.changeText(scoreFieldOf('Ben'), 'abc');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '0');

    await userEvent.press(screen.getByRole('button', { name: /^Valider/ }));

    expect(said).toContain(fr.common.labelled('Ben', fr.errors.notInteger));
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
  });

  it('names the seats tied at the top in the confirmation', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');
    await fireEvent.changeText(scoreFieldOf('Ben'), '6200');
    await fireEvent.changeText(scoreFieldOf('Cléo'), '0');

    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));

    expect((await confirmation()).getByText('Ana et Ben gagnent ensemble.')).toBeOnTheScreen();
  });

  it('asks with the title alone while a seat has no score yet: no winner to name, nothing of the banner repeated', async () => {
    await openRoundSheet();
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');

    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));

    const dialog = await confirmation();
    expect(dialog.getByText('Terminer la partie ?')).toBeOnTheScreen();
    expect(dialog.queryByText(/franchit|gagne|termine à la validation/)).toBeNull();
  });

  it('asks before a corrected last round that ends the game, and replaces that round', async () => {
    const game = await openRoundSheet({
      names: ['Ana', 'Ben'],
      played: [
        [500, 500],
        [700, 500],
      ],
      params: { edit: '2' },
    });
    const [a] = seatIdsOf(game, 1);
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');

    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));
    await userEvent.press((await confirmation()).getByRole('button', { name: 'Valider et terminer' }));

    await waitFor(() => expect(storedGameOf(game)?.status).toBe('finished'));
    expect(storedGameOf(game)?.rounds.map((r) => r.scores[a])).toEqual([500, 6200]);
  });

  it('asks before a corrected earlier round that ends the game, names the winner on every round, and keeps the later rounds', async () => {
    const game = await openRoundSheet({
      names: ['Ana', 'Ben'],
      played: [
        [500, 500],
        [700, 500],
      ],
      params: { edit: '1' },
    });
    const [a] = seatIdsOf(game, 1);
    await fireEvent.changeText(scoreFieldOf('Ana'), '6200');

    await userEvent.press(screen.getByRole('button', { name: 'Valider et terminer' }));

    expect((await confirmation()).getByText(`Ana gagne avec ${fr.format.score(6900)}.`)).toBeOnTheScreen();
    await userEvent.press((await confirmation()).getByRole('button', { name: 'Valider et terminer' }));
    await waitFor(() => expect(storedGameOf(game)?.status).toBe('finished'));
    expect(storedGameOf(game)?.rounds.map((r) => r.scores[a])).toEqual([6200, 700]);
  });

  it('saves a corrected earlier round that leaves the game open without asking', async () => {
    const game = await openRoundSheet({
      names: ['Ana', 'Ben'],
      played: [
        [500, 500],
        [700, 500],
      ],
      params: { edit: '1' },
    });
    const [a] = seatIdsOf(game, 1);
    await fireEvent.changeText(scoreFieldOf('Ana'), '800');

    await userEvent.press(screen.getByRole('button', { name: 'Enregistrer le tour' }));

    await waitFor(() => expect(storedGameOf(game)?.rounds.map((r) => r.scores[a])).toEqual([800, 700]));
    expect(storedGameOf(game)?.status).toBe('running');
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
  });

  it('names a corrected round as its game does', async () => {
    const rules = { ...QUICK_RULES, calculator: 'petanque' as const };
    await openRoundSheet({ names: ['Ana', 'Ben'], rules, played: [[2, 0]], params: { edit: '1' } });

    expect(screen.getByRole('header', { name: `${fr.roundWords.mene.editTitle} 1` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: fr.roundWords.mene.saveEdit })).toBeOnTheScreen();
  });

  it('saves a corrected round of a finished game without asking to end it again', async () => {
    const game = await openRoundSheet({ played: [[6200, 300, 0]], params: { edit: '1' } });
    const [a] = seatIdsOf(game, 1);
    await fireEvent.changeText(scoreFieldOf('Ana'), '6300');

    await userEvent.press(screen.getByRole('button', { name: 'Enregistrer le tour' }));

    await waitFor(() => expect(storedGameOf(game)?.rounds.map((r) => r.scores[a])).toEqual([6300]));
    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.queryByText(/se termine à la validation/)).toBeNull();
  });
});
