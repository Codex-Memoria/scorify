import { describe, expect, it } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { getCatalogGame } from '@/catalog/entries';
import { GameEntryCard } from '@/components/GameEntryCard';
import fr from '@/i18n/fr';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import type { CatalogueGameEntry, GameEntry } from '@/utils/gameSections';
import { gameCardLine, gameFacts } from '@/utils/gameCard';

function catalogueEntry(catalogId: string, name: string): CatalogueGameEntry {
  return { kind: 'catalogue', game: required(getCatalogGame(catalogId), `the catalogue game ${catalogId}`), name };
}

describe('GameEntryCard', () => {
  it('leads an incomplete catalogue game with the note that its sheet is to complete', async () => {
    const entry = catalogueEntry('mouton-mouton', 'Mouton Mouton');
    const { game } = entry;
    await renderApp(<GameEntryCard entry={entry} onOpen={() => {}} />);

    expect(screen.getByText(gameCardLine(fr.catalog.incomplete, gameFacts(fr, game.rules, game.box)))).toBeOnTheScreen();
  });

  it('hands the entry back when pressed', async () => {
    const entry = catalogueEntry('skyjo', 'Skyjo');
    const opened: GameEntry[] = [];
    await renderApp(<GameEntryCard entry={entry} onOpen={(pressed) => opened.push(pressed)} />);

    await userEvent.press(screen.getByRole('button', { name: 'Skyjo' }));

    expect(opened).toEqual([entry]);
  });
});
