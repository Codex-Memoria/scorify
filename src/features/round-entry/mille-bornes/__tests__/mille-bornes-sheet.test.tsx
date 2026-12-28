import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent, within } from '@testing-library/react-native';
import MilleBornesSheet from '@/features/round-entry/mille-bornes/screens/MilleBornesSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { atTextSize } from '@/test/atTextSize';
import { endConfirmation } from '@/test/endConfirmation';
import { styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

async function openSheet(targetScore?: number) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: '1000 Bornes',
    rules: { ...QUICK_RULES, calculator: 'milleBornes', ...(targetScore === undefined ? {} : { targetScore }) },
    participants: ['Ana', 'Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<MilleBornesSheet />);
  return game;
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

const lay = async (who: string, km: number, times = 1) => {
  for (let i = 0; i < times; i++) await userEvent.press(screen.getByRole('button', { name: `Ajouter ${km} bornes · ${who}` }));
};
const tap = (card: string, who: string, state: string) => userEvent.press(screen.getByRole('button', { name: `${card} · ${who} : ${state}` }));

const saved = async (game: Awaited<ReturnType<typeof openSheet>>) => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la manche' })));
  return game.participants.map((p) => round.scores[p.id]);
};

describe('Mille-bornes sheet', () => {
  it('scores the trip, a safe trip, the safeties and a coup fourré', async () => {
    const game = await openSheet();
    await lay('Ana', 100, 10);
    await tap('Citerne', 'Ana', '—');
    await tap('Citerne', 'Ana', 'posée');
    await tap('Prioritaire', 'Ana', '—');
    await lay('Ben', 100, 6);
    await lay('Ben', 50);
    await tap('As du volant', 'Ben', '—');
    await lay('Cléo', 200, 2);
    expect(screen.getByText('Trajet sûr, aucune carte 200 : +300')).toBeOnTheScreen();
    expect(screen.getByText('2 bottes, dont 1 coup fourré')).toBeOnTheScreen();
    expect(screen.getByText('Ana a fini la course.')).toBeOnTheScreen();
    expect(await saved(game)).toEqual([2200, 750, 400]);
  });

  it('asks before a hand that ends the game, naming the winner, and ends it once confirmed', async () => {
    await openSheet(1000);
    await lay('Ana', 100, 10);
    await userEvent.press(screen.getByRole('button', { name: 'Valider la manche' }));

    expect((await endConfirmation()).getByText(/^Ana gagne avec/)).toBeOnTheScreen();
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(testApp().store.getState().games[0]?.status).toBe('finished');
  });

  it('refuses a third 200 and a card past 1000 km', async () => {
    await openSheet();
    await lay('Ana', 200, 2);
    expect(screen.getByLabelText('Ajouter 200 bornes · Ana')).toBeDisabled();
    await lay('Ana', 100, 6);
    expect(screen.getByLabelText('Ajouter 25 bornes · Ana')).toBeDisabled();
    expect(screen.getByText('Pas de trajet sûr : une carte 200 jouée')).toBeOnTheScreen();
  });

  it('moves a safety to the player who taps it, and adds the delayed action and the shut-out', async () => {
    const game = await openSheet();
    await tap('Increvable', 'Ben', '—');
    await tap('Increvable', 'Ana', 'Ben');
    await lay('Ana', 200, 2);
    await lay('Ana', 100, 6);
    await userEvent.press(screen.getByRole('switch', { name: 'Action retardée' }));
    expect(screen.getByText('Shut-out : aucune borne chez les adversaires, +500.')).toBeOnTheScreen();
    // 1000 + 100 + 400 + 300 delayed + 500 shut-out.
    expect(await saved(game)).toEqual([2300, 0, 0]);
  });

  it('takes the delayed action back when its switch is pressed again', async () => {
    const game = await openSheet();
    await lay('Ana', 200, 2);
    await lay('Ana', 100, 6);

    await userEvent.press(screen.getByRole('switch', { name: 'Action retardée' }));
    await userEvent.press(screen.getByRole('switch', { name: 'Action retardée' }));

    expect(screen.getByRole('switch', { name: 'Action retardée' })).not.toBeChecked();
    // 1000 + 400 + 500 shut-out, no delayed action.
    expect((await saved(game))[0]).toBe(1900);
  });

  it('refuses a hand where two sides reach 1000 km, and scores neither', async () => {
    await openSheet();

    await lay('Ana', 100, 10);
    await lay('Ben', 100, 10);

    expect(screen.getByText('Un seul camp peut atteindre 1000 bornes.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Valider la manche' })).toBeDisabled();
    const footers = screen.getAllByText(fr.milleBornes.summary(0, 0)).map((note) => required(note.parent, 'footer of a side'));
    expect(footers).toHaveLength(3);
    for (const footer of footers) expect(within(footer).getByText('—')).toBeOnTheScreen();
  });

  it('closes from its header', async () => {
    await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.common.cancel }));

    expect(router.back).toHaveBeenCalledTimes(1);
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('reopens the round in free entry', async () => {
    const game = await openSheet();

    await userEvent.press(screen.getByRole('button', { name: fr.tarot.freeEntry }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).not.toHaveBeenCalled();
  });

  it('keeps the delayed action with the side it was ticked for', async () => {
    const game = await openSheet();
    await lay('Ana', 200, 2);
    await lay('Ana', 100, 6);
    await userEvent.press(screen.getByRole('switch', { name: 'Action retardée' }));
    await userEvent.press(screen.getByRole('button', { name: 'Remettre à zéro les bornes · Ana' }));
    await lay('Ben', 200, 2);
    await lay('Ben', 100, 6);
    expect(screen.getByLabelText('Action retardée')).not.toBeChecked();
    // 1000 + 400 + 500 shut-out, no delayed action.
    expect((await saved(game))[1]).toBe(1900);
  });

  describe('distance cards', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    /** The labels of the buttons sharing a row with Ana's `km` card. */
    const rowOf = (km: number): string[] => {
      let node = screen.getByRole('button', { name: `Ajouter ${km} bornes · Ana` }).parent;
      while (node && styleOf(node).flexDirection !== 'row') node = node.parent;
      if (!node) throw new Error(`no row holds the ${km} km card`);
      return within(node)
        .getAllByRole('button')
        .map((button) => String(button.props.accessibilityLabel));
    };

    it('sets the five cards and the reset in one row at the regular text size', async () => {
      await openSheet();

      expect(rowOf(25)).toHaveLength(6);
    });

    it('splits them into two rows of three from the large text tier, so « +200 » keeps one line', async () => {
      atTextSize(1.3);
      await openSheet();

      expect(rowOf(25)).toEqual(['Ajouter 25 bornes · Ana', 'Ajouter 50 bornes · Ana', 'Ajouter 75 bornes · Ana']);
      expect(rowOf(200)).toHaveLength(3);
      expect(screen.getAllByText('+200').map((amount) => amount.props.numberOfLines)).toEqual([1, 1, 1]);
    });
  });

  describe('safety tiles', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    const tileOf = (card: string) => screen.getByRole('button', { name: new RegExp(`^${card} · Ana`) });

    it('lets a safety name and its state wrap instead of cutting them', async () => {
      await openSheet();

      const names = screen.getAllByText('As du volant');
      expect(names.map((name) => name.props.numberOfLines)).toEqual(names.map(() => undefined));
      expect(within(tileOf('Citerne')).getByText('—').props.numberOfLines).toBeUndefined();
    });

    it('sets two tiles per row at the regular text size', async () => {
      await openSheet();

      expect(styleOf(tileOf('As du volant')).flexBasis).toBe('48%');
    });

    it('gives each tile its own row from the large text tier, where two would cut the words', async () => {
      atTextSize(1.3);
      await openSheet();

      expect(styleOf(tileOf('As du volant')).flexBasis).toBe('100%');
    });
  });
});
