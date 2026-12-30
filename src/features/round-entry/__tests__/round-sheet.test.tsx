import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { getCatalogGame } from '@/catalog/entries';
import fr from '@/i18n/fr';
import { classic } from '@/theme/themes';
import { resetRouter, router } from '@/test/router';
import { openRoundSheet, scoreFieldOf } from '@/test/roundSheet';
import { resetApp, testApp } from '@/test/testApp';
import { required } from '@/test/required';
import { pressOnFakeClock } from '@/test/pressClock';
import { heardAnnouncements } from '@/test/a11y';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('round sheet', () => {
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

  it('shows no scoring help for a game made by hand', async () => {
    await openRoundSheet();
    expect(screen.queryByText('Comment compter les points')).toBeNull();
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

  it('waits on a score that is not a number, and says why on the main button and under the field', async () => {
    await openRoundSheet();

    await fireEvent.changeText(scoreFieldOf('Ben'), 'abc');

    const waiting = screen.getByRole('button', { name: fr.common.labelled(fr.roundWords.round.validate, fr.round.fixScore(1)) });
    expect(waiting).toBeDisabled();
    expect(within(waiting).getByText(fr.round.fixScore(1))).toBeOnTheScreen();
    expect(screen.getByText(fr.errors.notInteger)).toBeOnTheScreen();
  });

  it('leaves the step out of the guidance at a step of 1', async () => {
    await openRoundSheet({ name: 'Scrabble', names: ['Ana'], rules: { ...QUICK_RULES, allowNegative: false } });

    expect(screen.getByText('Nombres entiers')).toBeOnTheScreen();
    expect(scoreFieldOf('Ana')).toHaveProp('accessibilityHint', 'Nombres entiers');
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

  it('says the score a button sets and the seat’s new total', async () => {
    const said = heardAnnouncements();
    await openRoundSheet();

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 1 000 à Ana' }));

    const thousand = fr.format.score(1000);
    expect(said).toEqual([fr.common.labelled('Ana', fr.roundWords.round.stepped(thousand, thousand))]);
    expect(screen.getByLabelText(fr.round.totalA11y(fr.format.score(0), thousand))).toBeOnTheScreen();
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
});
