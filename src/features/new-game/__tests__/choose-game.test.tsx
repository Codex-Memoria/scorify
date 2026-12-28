import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent } from '@testing-library/react-native';
import { QUICK_RULES } from '@/domain/game/scoring';
import { toTemplateId } from '@/domain/game/ids';
import ChooseGameScreen from '@/features/new-game/screens/ChooseGameScreen';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { resetRouter, router } from '@/test/router';
import { resetApp, testApp } from '@/test/testApp';

beforeEach(() => {
  resetApp();
  resetRouter();
});

/** The list renders its first rows only, as on a phone before scrolling: searching brings a game into view. */
async function search(name: string): Promise<void> {
  await fireEvent.changeText(screen.getByLabelText(fr.catalog.search), name);
}

describe('choose a game', () => {
  it('lists the user’s games under « Tes jeux », then the catalogue under « Tous les jeux »', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Mon jeu' });
    await renderApp(<ChooseGameScreen />);

    const titles = screen.getAllByRole('header').map((header) => header.props.children);

    expect(titles).toEqual(expect.arrayContaining([fr.games.mine, fr.games.all]));
    expect(titles.indexOf(fr.games.mine)).toBeLessThan(titles.indexOf(fr.games.all));
  });

  it('goes on to the new game with the game the user picks', async () => {
    await testApp().services.templates.save({ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Mon jeu' });
    await renderApp(<ChooseGameScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.games.cardA11y('Mon jeu', 0) }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/new', params: { templateId: 't1' } });
  });

  it('goes on to the new game with a catalogue game, which is not the user’s own until that game starts', async () => {
    await renderApp(<ChooseGameScreen />);
    await search('Skyjo');

    await userEvent.press(screen.getByRole('button', { name: 'Skyjo' }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/new', params: { catalogId: 'skyjo' } });
    expect(testApp().store.getState().templates).toEqual([]);
  });

  it('offers a game made from scratch under the list', async () => {
    await renderApp(<ChooseGameScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.choose.create }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/games/[id]', params: { id: 'new' } });
  });

  it('goes back from the close button of its header', async () => {
    await renderApp(<ChooseGameScreen />);

    await userEvent.press(screen.getByRole('button', { name: fr.common.close }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('has no catalogue to browse and nothing to add', async () => {
    await renderApp(<ChooseGameScreen />);
    await search('Skyjo');

    expect(screen.queryByText(/catalogue|Ajouter/i)).not.toBeOnTheScreen();
  });
});
