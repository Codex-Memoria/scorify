import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';
import { findAdded, getCatalogGame } from '@/catalog/entries';
import TemplateEditor from '@/features/library/screens/TemplateEditorScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import { renderApp } from '@/test/render';
import { leaveScreen, left, resetRouter, router, setParams } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';
import { toTemplateId } from '@/domain/game/ids';
import type { GameTemplate } from '@/domain/game/types';
import { pressOnFakeClock } from '@/test/pressClock';
import { required } from '@/test/required';
import fr from '@/i18n/fr';
import { openDialogs } from '@/test/a11y';

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

afterEach(() => {
  jest.restoreAllMocks();
});

/** Opens the editor on a saved game with `rules` over the quick rules. */
async function openEditor(rules: Partial<GameTemplate> = {}): Promise<void> {
  await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Jeu', createdAt: 0, ...rules });
  setParams({ id: 't1' });
  await renderApp(<TemplateEditor />);
}

/** Saves the game from the editor and gives back what the database holds. */
async function saved(): Promise<unknown> {
  await userEvent.press(screen.getByRole('button', { name: 'OK' }));
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  return testApp().db.stored('templates', 't1');
}

describe('template editor', () => {
  it('takes off the round total, the dealer and the count at the end once their switches are off', async () => {
    await openEditor({ roundTotal: 162, rotatingDealer: true, finalScoring: true });

    for (const name of [fr.template.finalScoring, fr.template.roundTotal, fr.template.rotatingDealer]) {
      await userEvent.press(screen.getByRole('switch', { name }));
    }

    const game = await saved();
    for (const rule of ['finalScoring', 'roundTotal', 'rotatingDealer']) expect(game).not.toHaveProperty(rule);
  });

  it('keeps a game whose deletion is cancelled, the editor staying open', async () => {
    await openEditor();

    await userEvent.press(screen.getByRole('button', { name: fr.template.deleteButton }));
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(testApp().store.getState().templates).toHaveLength(1);
    expect(router.back).not.toHaveBeenCalled();
    expect(left).not.toHaveBeenCalled();
  });

  it('opens titled as a new game, its name focused and nothing to delete, when the route names no game', async () => {
    setParams({ id: 'new' });
    await renderApp(<TemplateEditor />);

    expect(screen.getByText(fr.template.newLabel)).toBeOnTheScreen();
    expect(screen.getByLabelText(fr.template.namePlaceholder)).toHaveProp('autoFocus', true);
    expect(screen.queryByRole('button', { name: fr.template.deleteButton })).not.toBeOnTheScreen();
  });

  it('sends a catalogue game back to « Tous les jeux » once its template is deleted, back on its guide', async () => {
    const skyjo = required(getCatalogGame('skyjo'), 'Skyjo');
    const template = await testApp().services.templates.ensureCatalogGame(skyjo, 'fr');
    setParams({ id: template.id });
    await renderApp(<TemplateEditor />);

    await userEvent.press(screen.getByRole('button', { name: fr.template.deleteButton }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(router.dismissAll).not.toHaveBeenCalled();
    expect(findAdded(skyjo, testApp().store.getState().templates)).toBeUndefined();
  });

  describe('on a catalogue game that is not the user’s own yet', () => {
    beforeEach(() => setParams({ id: 'new', catalogId: 'skyjo' }));

    it('opens on its name and its default rules, as an edit, with nothing to delete', async () => {
      await renderApp(<TemplateEditor />);

      expect(screen.getByDisplayValue('Skyjo')).toBeOnTheScreen();
      expect(screen.getByText(fr.template.editLabel)).toBeOnTheScreen();
      expect(screen.queryByRole('button', { name: fr.template.deleteButton })).not.toBeOnTheScreen();
    });

    it('creates no template when left as it is', async () => {
      await renderApp(<TemplateEditor />);

      await userEvent.press(screen.getByRole('button', { name: 'OK' }));

      await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
      expect(testApp().store.getState().templates).toEqual([]);
    });
  });

  it('asks before its back button drops changed rules, and leaves without saving once they are dropped', async () => {
    await openEditor();
    await fireEvent.changeText(screen.getByDisplayValue('Jeu'), 'Autre');

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));
    expect(left).not.toHaveBeenCalled();
    expect(screen.getByText(fr.template.leaveTitle)).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('button', { name: fr.template.leaveConfirm }));

    expect(left).toHaveBeenCalledTimes(1);
    expect(
      testApp()
        .store.getState()
        .templates.map((t) => t.name)
    ).toEqual(['Jeu']);
  });

  it('keeps the changes when the question is cancelled, and asks again on the phone’s back', async () => {
    await openEditor();
    await fireEvent.changeText(screen.getByDisplayValue('Jeu'), 'Autre');

    leaveScreen();
    await userEvent.press(await screen.findByRole('button', { name: fr.confirm.cancel }));

    expect(left).not.toHaveBeenCalled();
    expect(screen.getByDisplayValue('Autre')).toBeOnTheScreen();
  });

  it('leaves at once when nothing changed', async () => {
    await openEditor();

    await userEvent.press(screen.getByRole('button', { name: fr.common.back }));

    expect(left).toHaveBeenCalledTimes(1);
    expect(openDialogs(screen)).toEqual([]);
  });

  it('deletes a game with changed rules and leaves without asking about them', async () => {
    await openEditor();
    await fireEvent.changeText(screen.getByDisplayValue('Jeu'), 'Autre');

    await userEvent.press(screen.getByRole('button', { name: fr.template.deleteButton }));
    await userEvent.press(await screen.findByRole('button', { name: fr.common.delete }));

    await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
    expect(screen.queryByText(fr.template.leaveTitle)).not.toBeOnTheScreen();
  });

  it('does not blame the game for a save that fails on the phone', async () => {
    await openEditor();
    testApp().db.saveTemplate = () => Promise.reject(new Error('disk full'));

    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    expect(await screen.findByText(fr.errors.saveFailed)).toBeOnTheScreen();
    expect(screen.queryByText(fr.errors.gameNameRequired)).toBeNull();
    expect(router.back).not.toHaveBeenCalled();
  });

  it('saves a number typed in a field that is still focused', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo', maxRounds: 10 });
    setParams({ id: 't1' });
    await renderApp(<TemplateEditor />);

    await fireEvent.changeText(screen.getByDisplayValue('10'), '3');
    await userEvent.press(screen.getByRole('button', { name: 'OK' }));

    await waitFor(() => expect(testApp().store.getState().templates[0]?.maxRounds).toBe(3));
  });

  it('saves a target typed in its field', async () => {
    await openEditor({ targetScore: 500 });

    await fireEvent.changeText(screen.getByLabelText(fr.template.valueOf(fr.template.target)), '600');

    expect(await saved()).toMatchObject({ targetScore: 600 });
  });

  it('saves a round total typed in its field, a negative one included', async () => {
    await openEditor({ roundTotal: 0 });

    await fireEvent.changeText(screen.getByLabelText(fr.template.valueOf(fr.template.roundTotal)), '-5');

    expect(await saved()).toMatchObject({ roundTotal: -5 });
  });

  it('saves the lowest score as the win condition once chosen', async () => {
    await openEditor();

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.lowestOption }));

    expect(await saved()).toMatchObject({ winCondition: 'lowest' });
  });

  it('switches the target and the round limit on at their usual values, and the final scoring', async () => {
    await openEditor();

    await userEvent.press(screen.getByRole('switch', { name: 'Objectif de points' }));
    await userEvent.press(screen.getByRole('switch', { name: 'Nombre de tours' }));
    await userEvent.press(screen.getByRole('switch', { name: 'Décompte en fin de partie' }));

    expect(await saved()).toMatchObject({ targetScore: 1000, maxRounds: 10, finalScoring: true });
  });

  describe('what reaching the target does', () => {
    const choice = (name: string) => screen.getByRole('radio', { name });

    it('shows the end a saved game holds, and takes it back to the default', async () => {
      await openEditor({ targetScore: 6000, onTarget: 'oneMoreRound' });
      expect(choice(fr.rules.targetEnd.oneMoreRound)).toBeChecked();

      await userEvent.press(choice(fr.rules.targetEnd.finishRound));

      expect(await saved()).not.toHaveProperty('onTarget');
    });

    it('is not offered to a game whose calculator ends it', async () => {
      await openEditor({ calculator: 'darts', targetScore: 501 });

      expect(screen.queryByLabelText(fr.rules.targetEnd.title)).not.toBeOnTheScreen();
    });
  });

  it('offers a darts game no round limit, a round being one visit', async () => {
    await openEditor({ calculator: 'darts', targetScore: 501 });

    expect(screen.getByRole('switch', { name: 'Objectif de points' })).toBeOnTheScreen();
    expect(screen.queryByRole('switch', { name: 'Nombre de tours' })).toBeNull();
  });

  it('names the target once as its switch, and its field apart', async () => {
    await openEditor({ targetScore: 500 });

    expect(screen.queryByText('Objectif de points')).not.toBeOnTheScreen();
    expect(screen.getByRole('switch', { name: 'Objectif de points' })).toBeOnTheScreen();
    expect(screen.getByLabelText('Objectif de points, valeur')).toHaveDisplayValue('500');
  });

  it('allows negative scores, a round total, teams and a rotating dealer, and steps the score and the seats', async () => {
    await openEditor({ allowNegative: false });

    for (const name of ['Scores négatifs autorisés', 'Total par manche', 'Jeu en équipes', 'Donneur tournant'])
      await userEvent.press(screen.getByRole('switch', { name }));
    await userEvent.press(screen.getByRole('button', { name: 'Augmenter le pas' }));
    await userEvent.press(screen.getByRole('button', { name: 'Max : un de plus' }));
    await userEvent.press(screen.getByRole('button', { name: 'Min : un de plus' }));

    expect(await saved()).toMatchObject({
      allowNegative: true,
      roundTotal: 0,
      teamPlay: true,
      rotatingDealer: true,
      scoreStep: 5,
      minPlayers: QUICK_RULES.minPlayers + 1,
      maxPlayers: QUICK_RULES.maxPlayers + 1,
    });
  });

  describe('the quick buttons', () => {
    const quickButtons = () => screen.getByRole('switch', { name: fr.template.quickButtons });

    it('show a game that has them as on, and save them off once switched off', async () => {
      await openEditor({ scoreStep: 100, quickButtons: true });
      expect(quickButtons()).toBeChecked();

      await userEvent.press(quickButtons());

      expect(await saved()).toMatchObject({ scoreStep: 100, quickButtons: false });
    });

    it('are not offered to a Manille game, whose bar is its entry in total mode and always shows', async () => {
      await openEditor({ calculator: 'manille', teamPlay: true, minPlayers: 4, maxPlayers: 4 });

      expect(screen.queryByRole('switch', { name: fr.template.quickButtons })).not.toBeOnTheScreen();
    });

    it('are not offered to a game counted in wins, which types no score', async () => {
      await openEditor({ calculator: 'wins' });

      expect(screen.queryByRole('switch', { name: fr.template.quickButtons })).not.toBeOnTheScreen();
    });
  });

  it('stops the fewest players of a finish order at two, which places seats against each other', async () => {
    await openEditor({ calculator: 'finishOrder', allowNegative: false, minPlayers: 2 });

    await userEvent.press(screen.getByRole('button', { name: 'Min : un de moins' }));

    expect(await saved()).toMatchObject({ calculator: 'finishOrder', minPlayers: 2 });
  });

  describe('the total that does not go below 0', () => {
    const floor = () => screen.queryByRole('switch', { name: fr.rules.floorAtZero });

    it('is saved as no choice at all once switched off again', async () => {
      await openEditor({ allowNegative: true, floorAtZero: true });
      expect(floor()).toBeChecked();

      await userEvent.press(screen.getByRole('switch', { name: fr.rules.floorAtZero }));

      expect(await saved()).not.toHaveProperty('floorAtZero');
    });

    it('is not offered to a game whose calculator scores its rounds', async () => {
      await openEditor({ allowNegative: true, calculator: 'skyjo' });

      expect(floor()).not.toBeOnTheScreen();
    });

    it('is not offered to a game counted in wins', async () => {
      await openEditor({ allowNegative: true, floorAtZero: true });

      await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingWins }));

      expect(floor()).not.toBeOnTheScreen();
    });
  });

  it('counts a game in wins, with its wins to reach and only its players left to set', async () => {
    await openEditor({ targetScore: 500, rotatingDealer: true });

    await userEvent.press(screen.getByRole('radio', { name: fr.rules.countingWins }));
    await userEvent.press(screen.getByRole('switch', { name: fr.rules.winsTarget }));

    expect(screen.queryByRole('radiogroup', { name: fr.template.winCondition })).not.toBeOnTheScreen();
    expect(screen.queryByRole('switch', { name: fr.template.rotatingDealer })).not.toBeOnTheScreen();
    expect(screen.getByText(fr.rules.winsNote)).toBeOnTheScreen();
    expect(await saved()).toMatchObject({ calculator: 'wins', targetScore: 3 });
    expect(testApp().db.stored('templates', 't1')).not.toHaveProperty('rotatingDealer');
  });

  describe('on a game counted point by point', () => {
    const chooseCounter = () => userEvent.press(screen.getByRole('radio', { name: fr.rules.countingPerPoint }));
    const teams = () => screen.getByRole('switch', { name: fr.template.teamPlay });
    const oneMorePlayer = async (times: number) => {
      for (let i = 0; i < times; i++) await userEvent.press(screen.getByRole('button', { name: fr.template.oneMore(fr.template.max) }));
    };

    it('saves the points of a press, and a target that follows it one press at a time', async () => {
      await openEditor();
      await chooseCounter();

      await userEvent.press(screen.getByRole('radio', { name: fr.rules.pressPoints(5) }));
      await userEvent.press(screen.getByRole('button', { name: fr.newGame.targetUp }));

      expect(await saved()).toMatchObject({ name: 'Jeu', calculator: 'perPoint', scoreStep: 5, targetScore: 55, minPlayers: 2, maxPlayers: 6 });
    });

    it('takes more players in teams, and comes back to six without them', async () => {
      await openEditor();
      await chooseCounter();
      await userEvent.press(teams());
      await oneMorePlayer(4);
      expect(screen.getByText('2 – 10')).toBeOnTheScreen();

      await userEvent.press(teams());

      const stored = await saved();
      expect(stored).toMatchObject({ maxPlayers: 6 });
      expect(stored).not.toHaveProperty('teamPlay');
    });
  });

  it('offers no choice of counting to a game its own calculator counts', async () => {
    await openEditor({ calculator: 'molkky' });

    expect(screen.queryByRole('radio', { name: fr.rules.countingWins })).not.toBeOnTheScreen();
  });

  it('sets the moon of the Dame de pique', async () => {
    await openEditor({ calculator: 'hearts' });

    await userEvent.press(screen.getByRole('radio', { name: '−26 pour qui la fait' }));

    expect(await saved()).toMatchObject({ hearts: { moon: 'shooter' } });
  });

  it('sets what three misses in a row do at Mölkky', async () => {
    await openEditor({ calculator: 'molkky' });

    await userEvent.press(screen.getByRole('radio', { name: 'Retour à 0 seulement' }));

    expect(await saved()).toMatchObject({ molkky: { misses: 'reset' } });
  });
});
