import React from 'react';
import { Dimensions } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen, userEvent } from '@testing-library/react-native';
import { finishedWithTitle } from '@/features/players/__tests__/finishedWithTitle';
import { TitleShowcase } from '@/features/players/components/TitleShowcase';
import type { TitleId } from '@/domain/awards/titleCatalog';
import { titleCollection } from '@/domain/awards/titleCollection';
import { TITLES } from '@/domain/awards/titleCatalog';
import type { FinishedGame, Game } from '@/domain/game/types';
import { renderApp } from '@/test/render';
import { toPlayerId } from '@/domain/game/ids';

const PLAYER = toPlayerId('pa');

const collectionOf = (games: Game[]) => titleCollection(games, PLAYER);

const finished = (id: string, title: TitleId): FinishedGame => finishedWithTitle(PLAYER, id, title);

/** The showcase of the titles of `games`, every one listed, folded or not as given. */
async function showcaseOf(games: Game[], props: { canExpand?: boolean; isExpanded?: boolean; onToggle?: () => void } = {}): Promise<void> {
  const collection = collectionOf(games);
  await renderApp(
    <TitleShowcase
      titles={collection}
      found={collection.length}
      canExpand={props.canExpand ?? false}
      isExpanded={props.isExpanded ?? false}
      onToggle={props.onToggle ?? (() => {})}
    />
  );
}

/** How many rows the listed titles take: no role or label names a row, so the cells that share a parent stand for it. */
const rowsShown = (): number => new Set(screen.getAllByLabelText(/×\d+$/).map((title) => title.parent?.parent)).size;

afterEach(() => {
  jest.restoreAllMocks();
});

describe('title showcase', () => {
  it('shows the titles earned, how often, and how many are left', async () => {
    await showcaseOf([finished('g1', 'champion'), finished('g2', 'champion'), finished('g3', 'miracle')]);
    expect(screen.getByText('Miracle')).toBeOnTheScreen();
    expect(screen.getByText('Champion')).toBeOnTheScreen();
    expect(screen.getByText('×2')).toBeOnTheScreen();
    expect(screen.getByText(/titres à découvrir/)).toBeOnTheScreen();
  });

  it('counts a title earned once as ×1, on screen and in its accessible name', async () => {
    await showcaseOf([finished('g1', 'champion'), finished('g2', 'miracle'), finished('g3', 'miracle')]);

    expect(screen.getByText('×1')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Champion, .*, ×1$/)).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Miracle, .*, ×2$/)).toBeOnTheScreen();
  });

  it('counts the titles earned out of the titles to earn', async () => {
    await showcaseOf([finished('g1', 'miracle'), finished('g2', 'champion')]);

    expect(screen.getByText(new RegExp(`\\b2\\s/\\s${TITLES.length}$`))).toBeOnTheScreen();
    expect(screen.getByText(new RegExp(`^${TITLES.length - 2}\\s+titres à découvrir`))).toBeOnTheScreen();
  });

  it('lays the titles two to a row, and one to a row at the largest text', async () => {
    const titles: TitleId[] = ['miracle', 'comeback', 'revenge', 'silver', 'bronze', 'woodenSpoon'];
    const games = titles.map((title, i) => finished(`g${i}`, title));
    await showcaseOf(games);
    expect(rowsShown()).toBe(3);

    jest.spyOn(Dimensions, 'get').mockReturnValue({ width: 360, height: 740, scale: 3, fontScale: 2 });
    await showcaseOf(games);
    expect(rowsShown()).toBe(6);
  });

  it('offers « Tout voir » when folded and « Réduire » when unfolded, as the history does', async () => {
    const onToggle = jest.fn();
    await showcaseOf([finished('g1', 'miracle')], { canExpand: true, onToggle });

    await userEvent.press(screen.getByText('Tout voir'));
    expect(onToggle).toHaveBeenCalledTimes(1);

    await showcaseOf([finished('g1', 'miracle')], { canExpand: true, isExpanded: true });
    expect(screen.getByText('Réduire')).toBeOnTheScreen();
  });

  it('says nothing is left to discover once every title is earned', async () => {
    await showcaseOf(TITLES.map((t) => finished(t.id, t.id)));
    expect(screen.queryByText(/à découvrir/)).toBeNull();
  });

  it('invites to play when nothing is earned yet', async () => {
    await renderApp(<TitleShowcase titles={[]} found={0} canExpand={false} isExpanded={false} onToggle={() => {}} />);
    expect(screen.getByText('Aucun titre pour l’instant : ils se gagnent en fin de partie.')).toBeOnTheScreen();
  });
});
