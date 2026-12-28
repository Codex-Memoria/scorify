import React from 'react';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import TarotSheet from '@/features/round-entry/tarot/screens/TarotSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { Rules } from '@/domain/game/types';
import { endConfirmation } from '@/test/endConfirmation';
import { hostChildren, styleOf } from '@/test/hostElements';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { resetRouter, router, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { pressOnFakeClock } from '@/test/pressClock';

async function openTarot(players: string[], targetScore?: number, rules: Partial<Rules> = {}) {
  const game = await testApp().services.games.start({
    templateId: null,
    name: 'Tarot',
    rules: {
      ...QUICK_RULES,
      allowNegative: true,
      calculator: 'tarot',
      roundTotal: 0,
      rotatingDealer: true,
      ...(targetScore === undefined ? {} : { targetScore }),
      ...rules,
    },
    participants: players.map((guestName, color) => ({ guestName, color })),
  });
  setParams({ id: game.id });
  await renderApp(<TarotSheet />);
  return game;
}

pressOnFakeClock();

beforeEach(() => {
  resetApp();
  resetRouter();
});

const saved = async (game: Awaited<ReturnType<typeof openTarot>>) => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la donne' })));
  return game.participants.map((p) => round.scores[p.id]);
};
const bout = (name: string) => userEvent.press(screen.getByRole('switch', { name: `${name} dans les plis de l’attaque` }));

describe('Tarot deal sheet', () => {
  it('announces each line as a radio group named after the player, with its taker and called pills', async () => {
    await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);

    const line = screen.getByLabelText('Alice');

    expect(line).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(line).getByRole('radio', { name: 'Alice prend' })).toBeOnTheScreen();
    expect(within(line).getByRole('radio', { name: 'Alice est appelé' })).toBeOnTheScreen();
    expect(within(line).getAllByRole('radio')).toHaveLength(2);
  });

  it('groups a line with only its taker pill when no partner is called', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);

    const line = screen.getByLabelText('Ben');

    expect(line).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(line).getByRole('radio', { name: 'Ben prend' })).toBeOnTheScreen();
    expect(within(line).queryByRole('radio', { name: 'Ben est appelé' })).toBeNull();
  });

  it('announces who takes and who is called as radios, the chosen ones checked', async () => {
    await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);
    expect(screen.getByRole('radio', { name: 'Alice prend' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Alice est appelé' })).toBeDisabled();

    await userEvent.press(screen.getByRole('radio', { name: 'Alice prend' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Chloé est appelé' }));

    expect(screen.getByRole('radio', { name: 'Alice prend' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Bruno prend' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Chloé est appelé' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Alice est appelé' })).toBeDisabled();
  });

  it('goes back to the game, or to the same round in free entry', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo']);

    await userEvent.press(screen.getByRole('button', { name: 'Saisir les scores à la main' }));
    await userEvent.press(screen.getByRole('button', { name: 'Annuler' }));

    expect(router.replace).toHaveBeenCalledWith({ pathname: '/game/[id]/round', params: { id: game.id } });
    expect(router.back).toHaveBeenCalled();
  });

  it('scores a garde made exactly with one oudler, four players', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    expect(screen.getByText('Touche « Prend » sur la ligne du preneur.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');
    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).toBeChecked();
    expect(screen.getAllByText('Fait tout juste').length).toBeGreaterThan(0);
    expect(screen.getByText('Ben joue seul contre 3.')).toBeOnTheScreen();
    expect(await saved(game)).toEqual([-50, 150, -50, -50]);
  });

  it('asks before a deal that ends the game, naming the winner, and ends it once confirmed', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan'], 100);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    expect((await endConfirmation()).getByText('Ben gagne avec 150.')).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(
      testApp()
        .store.getState()
        .games.find((g) => g.id === game.id)?.status
    ).toBe('finished');
  });

  it('keeps the deal, and saves nothing, when the end is not confirmed', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan'], 100);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Revenir au tour' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).toBeChecked();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
    expect(router.back).not.toHaveBeenCalled();
  });

  it('scores a garde with a called partner at five, failed by 3', async () => {
    const game = await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);
    await userEvent.press(screen.getByRole('radio', { name: 'Alice prend' }));
    expect(screen.getByText('Touche « Appelé » sur la ligne de celui qui avait le roi.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Chloé est appelé' }));
    await bout('Petit');
    await bout('Excuse');
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '38');
    expect(screen.getByText('Alice et Chloé contre 3.')).toBeOnTheScreen();
    expect(screen.getByText('56 par défenseur')).toBeOnTheScreen();
    expect(await saved(game)).toEqual([-112, 56, -56, 56, 56]);
  });

  it('lets the taker play alone after calling themselves', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ana prend' }));
    await userEvent.press(screen.getByRole('switch', { name: 'Le preneur s’est appelé : il joue seul' }));
    await bout('Petit');
    expect(await saved(game)).toEqual([200, -50, -50, -50, -50]);
  });

  it('steps the points, gives the half point to the winning side and shows who deals and cuts', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    expect(screen.getByText('Donne suivante : Ben distribue')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');
    await userEvent.press(screen.getByRole('button', { name: 'Retirer 1 à l’attaque' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 0,5 à l’attaque' }));
    // Garde with one oudler needs 51: 50.5 counts 50, 1 short, −(25 + 1) × 2 = −52 from each defender.
    expect(screen.getByLabelText('Points de l’attaque')).toHaveDisplayValue('50,5');
    expect(screen.getAllByText('Chuté de 1').length).toBeGreaterThan(0);
    expect(await saved(game)).toEqual([52, -156, 52, 52]);
  });

  it('steps the points by a half point from buttons that write it with the decimal comma, and offers no half-point switch', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo']);

    const plusHalf = screen.getByRole('button', { name: 'Ajouter 0,5 à l’attaque' });
    expect(plusHalf).toHaveTextContent('+0,5');
    expect(screen.getByRole('button', { name: 'Retirer 0,5 à l’attaque' })).toHaveTextContent('−0,5');
    expect(screen.queryByRole('switch', { name: '+ ½ point' })).toBeNull();
    await userEvent.press(plusHalf);

    expect(screen.getByLabelText('Points de l’attaque')).toHaveDisplayValue('51,5');
  });

  it('keeps a half point typed in the field when a step is added to it', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo']);
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '40,5');

    await userEvent.press(screen.getByRole('button', { name: 'Ajouter 1 à l’attaque' }));

    expect(screen.getByLabelText('Points de l’attaque')).toHaveDisplayValue('41,5');
  });

  it('reads an unannounced slam from 91 points, and asks to confirm one just under', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '91');
    expect(screen.getByText('Chelem de l’attaque sans annonce : +200')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '87');
    await userEvent.press(screen.getByRole('switch', { name: 'L’attaque a fait tous les plis' }));
    expect(screen.getByText('Chelem de l’attaque sans annonce : +200')).toBeOnTheScreen();
  });

  it('gives the handful thresholds for the number of players', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva']);
    for (const handful of ['8 atouts', '10 atouts', '13 atouts']) expect(screen.getByText(handful)).toBeOnTheScreen();
  });

  it('names the handfuls without a trump count at a table that has no rule for them', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan', 'Eva', 'Fay']);

    expect(screen.getByRole('radio', { name: 'Simple' })).toBeOnTheScreen();
    expect(screen.queryByText(/atouts/)).toBeNull();
  });

  it('shows who deals, cuts and deals next only when the game turns a dealer', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan'], undefined, { rotatingDealer: false });

    expect(screen.queryByText(/Distribue/)).toBeNull();
    expect(screen.queryByText(/Donne suivante/)).toBeNull();
  });

  it.each([
    ['Petite', [-25, 75, -25, -25]],
    ['Garde sans', [-100, 300, -100, -100]],
    ['Garde contre', [-150, 450, -150, -150]],
  ])('multiplies a deal made exactly by the contract picked: %s', async (contract, scores) => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(screen.getByRole('radio', { name: new RegExp(`^${contract}`) }));

    expect(await saved(game)).toEqual(scores);
  });

  it.each([
    ['Petit au bout', 'Attaque', [-70, 210, -70, -70]],
    ['Petit au bout', 'Défense', [-30, 90, -30, -30]],
    ['Poignée montrée', 'Double', [-80, 240, -80, -80]],
  ])('adds the bonus picked in %s: %s', async (group, choice, scores) => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(within(screen.getByLabelText(group)).getByRole('radio', { name: new RegExp(`^${choice}`) }));

    expect(await saved(game)).toEqual(scores);
  });

  it('takes the slam announced by the attack back off when the switch is pressed again', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    const announced = screen.getByRole('switch', { name: 'Chelem annoncé par l’attaque' });

    await userEvent.press(announced);
    expect(screen.getByText('Annoncé mais pas tous les plis : −200')).toBeOnTheScreen();
    await userEvent.press(announced);

    expect(screen.queryByText('Annoncé mais pas tous les plis : −200')).toBeNull();
  });

  it('loses 200 for a slam announced and not made', async () => {
    const game = await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');

    await userEvent.press(screen.getByRole('switch', { name: 'Chelem annoncé par l’attaque' }));

    expect(await saved(game)).toEqual([150, -450, 150, 150]);
  });

  it('withdraws the confirmation of a slam when the switch is pressed again', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '87');
    const allTricks = screen.getByRole('switch', { name: 'L’attaque a fait tous les plis' });

    await userEvent.press(allTricks);
    expect(screen.getByText('Chelem de l’attaque sans annonce : +200')).toBeOnTheScreen();

    await userEvent.press(allTricks);

    expect(screen.queryByText('Chelem de l’attaque sans annonce : +200')).toBeNull();
  });

  it('turns an oudler back over when it is pressed again', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
    await bout('Petit');
    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).toBeChecked();
    expect(screen.queryByText('Chuté de 5')).toBeNull();

    await bout('Petit');

    expect(screen.getByRole('switch', { name: 'Petit dans les plis de l’attaque' })).not.toBeChecked();
    expect(screen.getAllByText('Chuté de 5')).toHaveLength(2);
  });

  it('rewrites the points typed as the sheet reads them once the field is left', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    const field = screen.getByLabelText('Points de l’attaque');

    await fireEvent.changeText(field, '999');
    expect(field).toHaveDisplayValue('999');
    await fireEvent(field, 'endEditing');

    expect(field).toHaveDisplayValue('91');
  });

  it('drops the called partner who becomes the taker', async () => {
    await openTarot(['Alice', 'Bruno', 'Chloé', 'David', 'Emma']);
    await userEvent.press(screen.getByRole('radio', { name: 'Alice prend' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Chloé est appelé' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Chloé prend' }));
    expect(screen.getByText('Touche « Appelé » sur la ligne de celui qui avait le roi.')).toBeOnTheScreen();
  });

  it('keeps the confirmed slam with its side when the points change', async () => {
    await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '87');
    await userEvent.press(screen.getByRole('switch', { name: 'L’attaque a fait tous les plis' }));
    await fireEvent.changeText(screen.getByLabelText('Points de l’attaque'), '3');
    expect(screen.queryByText('Chelem de la défense : −200')).toBeNull();
  });

  describe('card headings', () => {
    /**
     * A card's title and its note share a row that wraps: the note drops under the title when they
     * do not fit, and neither claims a share of the line, which would squeeze the other to a column of letters.
     */
    const headingOf = (noteText: string) => {
      const note = screen.getByText(noteText);
      const row = required(note.parent, 'the heading row');
      const title = required(hostChildren(row)[0], 'the heading title');
      const sizing = (text: typeof note) => ({ flex: styleOf(text).flex, flexShrink: styleOf(text).flexShrink });
      return { wrap: styleOf(row).flexWrap, title: title.props.children, sizes: [sizing(title), sizing(note)] };
    };
    const wrapping = (title: string) => ({
      wrap: 'wrap',
      title,
      sizes: [
        { flex: undefined, flexShrink: 1 },
        { flex: undefined, flexShrink: 1 },
      ],
    });

    it('lets the result title keep its words while the pick-a-taker note wraps under it', async () => {
      await openTarot(['Ana', 'Ben', 'Cléo']);

      expect(headingOf('Choisis le preneur pour voir les scores.')).toEqual(wrapping('Résultat'));
    });

    it('wraps the result title and the per-defender note the same way once the deal is scored', async () => {
      await openTarot(['Ana', 'Ben', 'Cléo', 'Dan']);
      await userEvent.press(screen.getByRole('radio', { name: 'Ben prend' }));
      await bout('Petit');

      expect(headingOf('50 par défenseur')).toEqual(wrapping('Fait tout juste'));
    });
  });
});
