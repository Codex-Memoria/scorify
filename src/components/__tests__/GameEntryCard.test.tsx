import React from 'react';
import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import { GameEntryCard } from '@/components/GameEntryCard';
import { toTemplateId } from '@/domain/game/ids';
import { QUICK_RULES } from '@/domain/game/scoring';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import type { CatalogueGameEntry, GameEntry } from '@/utils/gameSections';
import { gameCardLine, gameFacts } from '@/utils/gameCard';
import { rulesSummary } from '@/utils/ruleLabels';

function catalogueEntry(catalogId: string, name: string): CatalogueGameEntry {
  return { kind: 'catalogue', game: required(getCatalogGame(catalogId), `the catalogue game ${catalogId}`), name };
}

describe('GameEntryCard', () => {
  it('leads a catalogue game with its category, the name alone being its button', async () => {
    const entry = catalogueEntry('skyjo', 'Skyjo');
    const { game } = entry;
    await renderApp(<GameEntryCard entry={entry} onOpen={() => {}} />);

    expect(screen.getByRole('button', { name: 'Skyjo' })).toBeOnTheScreen();
    expect(screen.getByText(gameCardLine(fr.catalog.categories[game.category], gameFacts(fr, game.rules, game.box)))).toBeOnTheScreen();
  });

  it('leads an incomplete catalogue game with the note that its sheet is to complete', async () => {
    const entry = catalogueEntry('mouton-mouton', 'Mouton Mouton');
    const { game } = entry;
    await renderApp(<GameEntryCard entry={entry} onOpen={() => {}} />);

    expect(screen.getByText(gameCardLine(fr.catalog.incomplete, gameFacts(fr, game.rules, game.box)))).toBeOnTheScreen();
  });

  it('shows a game of one’s own with its plays, its rules and how many times it was played', async () => {
    const template = { ...QUICK_RULES, id: toTemplateId('t1'), name: 'Notre jeu', createdAt: 0 };
    await renderApp(<GameEntryCard entry={{ kind: 'mine', template, plays: 3, catalog: undefined }} onOpen={() => {}} />);

    expect(screen.getByRole('button', { name: fr.games.cardA11y('Notre jeu', 3) })).toBeOnTheScreen();
    expect(screen.getByText(fr.common.games(3))).toBeOnTheScreen();
    expect(screen.getByText(rulesSummary(fr, template))).toBeOnTheScreen();
  });

  it('says a game not confirmed at a table is new, in the catalogue and among the user’s games', async () => {
    const entry = catalogueEntry('cascadia', 'Cascadia');
    const { game } = entry;
    const template = { ...game.rules, id: toTemplateId('t1'), name: 'Cascadia', createdAt: 0, catalogId: game.id };
    await renderApp(
      <>
        <GameEntryCard entry={entry} onOpen={() => {}} />
        <GameEntryCard entry={{ kind: 'mine', template, plays: 1, catalog: game }} onOpen={() => {}} />
      </>
    );

    expect(screen.getAllByText(/Nouveau\s·\sPlateau/)).toHaveLength(2);
  });

  it('hands the entry back when pressed', async () => {
    const entry = catalogueEntry('skyjo', 'Skyjo');
    const opened: GameEntry[] = [];
    await renderApp(<GameEntryCard entry={entry} onOpen={(pressed) => opened.push(pressed)} />);

    await userEvent.press(screen.getByRole('button', { name: 'Skyjo' }));

    expect(opened).toEqual([entry]);
  });
});
