import React from 'react';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, userEvent, within } from '@testing-library/react-native';
import BeloteSheet from '@/features/round-entry/belote/screens/BeloteSheetScreen';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { CoincheVariants } from '@/domain/game/types';
import { MOST_ANNOUNCEMENTS } from '@/domain/rulesets/belote/belote';
import fr from '@/i18n/fr';
import { endConfirmation } from '@/test/endConfirmation';
import { renderApp } from '@/test/render';
import { resetRouter, setParams } from '@/test/router';
import { roundAddedBy } from '@/test/roundAddedBy';
import { resetApp, testApp } from '@/test/testApp';
import { seatIdsOf } from '@/test/seats';
import { startTeamGame } from '@/test/startTeamGame';
import { pressOnFakeClock } from '@/test/pressClock';
import { atLargestText } from '@/test/atLargestText';

async function openSheet(calculator: 'belote' | 'coinche', held?: number, targetScore?: number) {
  const game = await startTeamGame(calculator, targetScore);
  const [, them] = seatIdsOf(game, 2);
  if (held) await testApp().services.games.submitRound(game.id, { [them]: 81 }, { held });
  setParams({ id: game.id });
  await renderApp(<BeloteSheet />);
  return game;
}

pressOnFakeClock();

afterEach(() => {
  jest.restoreAllMocks();
});

beforeEach(() => {
  resetApp();
  resetRouter();
});

const scoresOf = async (game: Awaited<ReturnType<typeof openSheet>>) => {
  const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la donne' })));
  const [us, them] = seatIdsOf(game, 2);
  return { us: round.scores[us], them: round.scores[them], held: round.held };
};

describe('Belote deal sheet', () => {
  it('stacks its header at the largest text size: the timer and « Annuler » above the title, which keeps its own line', async () => {
    atLargestText();
    await openSheet('belote');

    const header = ['0 min', 'Annuler', fr.belote.title(1)];

    const readingOrder = screen
      .getAllByText(/./)
      .map((text) => String(text.props.children))
      .filter((text) => header.includes(text));

    expect(readingOrder).toEqual(header);
  });

  it('announces the teams as one radio group asking who takes, the taker checked', async () => {
    await openSheet('belote');
    const group = screen.getByLabelText('Prend ?');
    expect(group).toHaveProp('accessibilityRole', 'radiogroup');
    expect(within(group).queryAllByRole('radio', { checked: true })).toHaveLength(0);

    await userEvent.press(within(group).getByRole('radio', { name: 'Eux, Prend ?' }));

    expect(within(group).getByRole('radio', { name: 'Eux, Preneur' })).toBeChecked();
    expect(within(group).getByRole('radio', { name: 'Nous, Défense' })).not.toBeChecked();
  });

  it('stops a team at the most announcements a deal keeps, greys its buttons and says why', async () => {
    await openSheet('belote');
    const addTierce = (): Promise<void> => userEvent.press(screen.getByRole('button', { name: 'Ajouter : Tierce · Nous' }));
    for (let n = 1; n < MOST_ANNOUNCEMENTS; n++) await addTierce();

    expect(screen.queryByText(fr.belote.mostAnnouncements(MOST_ANNOUNCEMENTS))).not.toBeOnTheScreen();
    await addTierce();

    expect(screen.getByText(fr.belote.mostAnnouncements(MOST_ANNOUNCEMENTS))).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Ajouter : Tierce · Nous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ajouter : Cinquante · Nous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ajouter : Tierce · Eux' })).toBeEnabled();
    expect(screen.getAllByRole('button', { name: 'Retirer : Tierce · Nous' })).toHaveLength(MOST_ANNOUNCEMENTS);
  });

  it('scores the taker’s belote and the defence’s tierce', async () => {
    const game = await openSheet('belote');
    await userEvent.press(screen.getByRole('radio', { name: 'Eux, Prend ?' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Eux'), '90');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Eux' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Tierce · Nous' }));
    expect(screen.getByText('Fait : chaque équipe marque ses points')).toBeOnTheScreen();
    expect(await scoresOf(game)).toEqual({ us: 92, them: 110, held: undefined });
  });

  it('keeps the deal it scored the round from, as the sheet reads it, so the round can be reopened', async () => {
    const game = await openSheet('belote');
    const [us, them] = seatIdsOf(game, 2);
    await userEvent.press(screen.getByRole('radio', { name: 'Eux, Prend ?' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Eux'), '90');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Eux' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Tierce · Nous' }));

    const round = await roundAddedBy(() => userEvent.press(screen.getByRole('button', { name: 'Valider la donne' })));

    expect(round.deal).toEqual({
      taker: them,
      takerPoints: 90,
      capot: 'none',
      belotes: { [them]: 1 },
      announced: { [us]: ['tierce'] },
      trump: undefined,
    });
  });

  it('asks before a deal that ends the game, naming the winning team, and ends it once confirmed', async () => {
    const game = await openSheet('belote', undefined, 80);
    await userEvent.press(screen.getByRole('radio', { name: 'Eux, Prend ?' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Eux'), '90');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    expect((await endConfirmation()).getByText('Victoire : Eux avec 90.')).toBeOnTheScreen();
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
    await roundAddedBy(async () => userEvent.press((await endConfirmation()).getByRole('button', { name: 'Valider et terminer' })));
    expect(
      testApp()
        .store.getState()
        .games.find((g) => g.id === game.id)?.status
    ).toBe('finished');
  });

  it('keeps the deal, and saves nothing, when the end is not confirmed', async () => {
    await openSheet('belote', undefined, 80);
    await userEvent.press(screen.getByRole('radio', { name: 'Eux, Prend ?' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Eux'), '90');
    await userEvent.press(screen.getByRole('button', { name: 'Valider la donne' }));

    await userEvent.press((await endConfirmation()).getByRole('button', { name: 'Revenir au tour' }));

    expect(screen.queryByText('Terminer la partie ?')).toBeNull();
    expect(screen.getByLabelText('Points de cartes · Eux')).toHaveDisplayValue('90');
    expect(testApp().store.getState().games[0]?.rounds).toHaveLength(0);
  });

  it('marks a taker who scores less than the defence « dedans », the defence taking all 162 points', async () => {
    await openSheet('belote');
    await userEvent.press(screen.getByRole('radio', { name: 'Eux, Prend ?' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Eux'), '60');
    expect(screen.getByLabelText('Points de cartes · Nous')).toHaveDisplayValue('102');
    expect(screen.getByText('Dedans : la défense marque 162')).toBeOnTheScreen();
  });

  it('holds the taker’s points on a litige', async () => {
    const game = await openSheet('belote');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    expect(screen.getByText('Litige : la défense marque ses points, 81 points remis en jeu')).toBeOnTheScreen();
    expect(await scoresOf(game)).toEqual({ us: 0, them: 81, held: 81 });
  });

  it('gives the points held by a litige to the next deal’s winner', async () => {
    await openSheet('belote', 81);
    expect(screen.getByText('81 points en jeu après le litige : ils vont à l’équipe qui gagne cette donne.')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Nous'), '100');
    expect(screen.getByText('181')).toBeOnTheScreen();
  });

  it('moves the belote to the team that calls it last', async () => {
    await openSheet('belote');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Eux' }));
    expect(screen.queryByLabelText('Retirer : Belote · Nous')).toBeNull();
    await userEvent.press(screen.getByRole('button', { name: 'Retirer : Belote · Eux' }));
    expect(screen.getAllByText('Aucune annonce')).toHaveLength(2);
  });

  it('gives every card point to the team that makes a capot', async () => {
    const game = await openSheet('belote');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Nous' }));
    expect(screen.getByLabelText('Points de cartes · Nous')).toHaveDisplayValue('162');
    expect(await scoresOf(game)).toEqual({ us: 252, them: 0, held: undefined });
  });

  it('marks the taker « dedans » and gives the defence 252 when the defence makes a capot', async () => {
    await openSheet('belote');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Eux' }));
    expect(screen.getByText('Dedans : la défense marque 252')).toBeOnTheScreen();
  });

  it('shares the card points a point at a time from the bar', async () => {
    await openSheet('belote');
    await fireEvent(screen.getByLabelText('Partage des points de cartes'), 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(screen.getByLabelText('Points de cartes · Nous')).toHaveDisplayValue('82');
    expect(screen.getByLabelText('Points de cartes · Eux')).toHaveDisplayValue('80');
  });

  it('steps a team’s card points a point at a time, the other team keeping the rest', async () => {
    await openSheet('belote');

    await userEvent.press(screen.getByRole('button', { name: 'Un point de plus · Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Un point de moins · Eux' }));

    expect(screen.getByLabelText('Points de cartes · Nous')).toHaveDisplayValue('83');
    expect(screen.getByLabelText('Points de cartes · Eux')).toHaveDisplayValue('79');
  });

  it('locks the point steppers under a capot', async () => {
    await openSheet('belote');

    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Nous' }));

    for (const name of ['Un point de moins · Nous', 'Un point de plus · Nous', 'Un point de moins · Eux', 'Un point de plus · Eux']) {
      expect(screen.getByRole('button', { name })).toBeDisabled();
    }
  });

  it('clears a capot pressed again, giving the card points back to the split', async () => {
    await openSheet('belote');
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Nous' }));

    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Nous' }));

    expect(screen.queryByRole('togglebutton', { checked: true })).toBeNull();
    expect(screen.getByLabelText('Points de cartes · Nous')).toHaveDisplayValue('81');
  });

  it('reads an emptied points field as 0, the other team taking all 162', async () => {
    await openSheet('belote');

    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Nous'), '');

    expect(screen.getByLabelText('Points de cartes · Nous')).toHaveDisplayValue('0');
    expect(screen.getByLabelText('Points de cartes · Eux')).toHaveDisplayValue('162');
  });

  it('takes back a held announcement by pressing it, keeping the others', async () => {
    await openSheet('belote');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Tierce · Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Cinquante · Nous' }));

    await userEvent.press(screen.getByRole('button', { name: 'Retirer : Cinquante · Nous' }));

    expect(screen.queryByRole('button', { name: 'Retirer : Cinquante · Nous' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Retirer : Tierce · Nous' })).toBeOnTheScreen();
  });
});

describe('Coinche deal sheet', () => {
  it('steps the bid up to « Capot »', async () => {
    await openSheet('coinche');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));

    for (let i = 0; i < 9; i++) await userEvent.press(screen.getByRole('button', { name: 'Contrat plus haut' }));

    expect(screen.getByText('Contrat · Nous · Capot')).toBeOnTheScreen();
  });

  it('steps the bid back down from « Capot »', async () => {
    await openSheet('coinche');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    for (let i = 0; i < 9; i++) await userEvent.press(screen.getByRole('button', { name: 'Contrat plus haut' }));

    await userEvent.press(screen.getByRole('button', { name: 'Contrat plus bas' }));

    expect(screen.getByText('Contrat · Nous · 180')).toBeOnTheScreen();
  });

  it('scores a coinched contract made with the belote', async () => {
    const game = await openSheet('coinche');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    await userEvent.press(screen.getByRole('button', { name: 'Contrat plus haut' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Cœur' }));
    expect(screen.getByText('Contrat · Nous · 110 ♥')).toBeOnTheScreen();
    await userEvent.press(screen.getByRole('radio', { name: '×2 Coinchée' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Nous'), '94');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Tierce · Eux' }));
    expect(screen.getByText('Contrat réussi')).toBeOnTheScreen();
    expect(await scoresOf(game)).toEqual({ us: 428, them: 20, held: undefined });
  });

  it('says how much a coinched contract that fails is multiplied', async () => {
    await openSheet('coinche');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    await userEvent.press(screen.getByRole('radio', { name: '×2 Coinchée' }));
    expect(screen.getByText('Chuté : la défense marque 520')).toBeOnTheScreen();
  });

  it('offers bids above 162, made with announcements', async () => {
    await openSheet('coinche');
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    for (let i = 0; i < 7; i++) await userEvent.press(screen.getByRole('button', { name: 'Contrat plus haut' }));
    await fireEvent.changeText(screen.getByLabelText('Points de cartes · Nous'), '150');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Cinquante · Nous' }));
    expect(screen.getByText('Contrat réussi')).toBeOnTheScreen();
    expect(screen.getByText('370')).toBeOnTheScreen();
  });

  it.each<[string, CoincheVariants, number]>([
    ['250 alone', {}, 250],
    ['250 + the points made when the game asks for them', { capotScore: 'bidPlusPoints' }, 412],
  ])('shows and saves a made capot bid at %s', async (_name, coinche, expected) => {
    const game = await testApp().services.games.start({
      templateId: null,
      name: 'coinche',
      rules: { ...QUICK_RULES, calculator: 'coinche', teamPlay: true, coinche },
      participants: [
        { color: 0, teamName: 'Nous', members: [{ guestName: 'Ana' }, { guestName: 'Cléo' }] },
        { color: 1, teamName: 'Eux', members: [{ guestName: 'Ben' }, { guestName: 'Dan' }] },
      ],
    });
    setParams({ id: game.id });
    await renderApp(<BeloteSheet />);
    await userEvent.press(screen.getByRole('radio', { name: 'Nous, Prend ?' }));
    for (let i = 0; i < 9; i++) await userEvent.press(screen.getByRole('button', { name: 'Contrat plus haut' }));
    await userEvent.press(screen.getByRole('togglebutton', { name: 'Capot Nous' }));

    expect(screen.getByText(String(expected))).toBeOnTheScreen();
    expect(await scoresOf(game)).toEqual({ us: expected, them: 0, held: undefined });
  });

  it('drops the belote at sans atout, where aces and tens make the dearest carrés', async () => {
    await openSheet('coinche');
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Carré de valets · Nous' }));
    await userEvent.press(screen.getByRole('radio', { name: 'Sans atout' }));
    expect(screen.queryByLabelText('Ajouter : Belote · Nous')).toBeNull();
    expect(screen.queryByLabelText('Retirer : Carré de valets · Nous')).toBeNull();
    expect(screen.getByLabelText('Retirer : Carré · Nous')).toBeOnTheScreen();
    expect(screen.getByLabelText('Ajouter : Carré d’as · Nous')).toBeOnTheScreen();
  });

  it('counts up to four belotes at tout atout', async () => {
    await openSheet('coinche');
    await userEvent.press(screen.getByRole('radio', { name: 'Tout atout' }));
    for (let i = 0; i < 3; i++) await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Nous' }));
    await userEvent.press(screen.getByRole('button', { name: 'Ajouter : Belote · Eux' }));
    expect(screen.getAllByLabelText('Retirer : Belote · Nous')).toHaveLength(3);
    expect(screen.getByText('+60')).toBeOnTheScreen();
    expect(screen.getByLabelText('Ajouter : Belote · Eux')).toBeDisabled();
  });
});
