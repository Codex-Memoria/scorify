import React from 'react';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react-native';
import { toTemplateId } from '@/domain/game/ids';
import { playedGameKey } from '@/domain/game/playedGameKey';
import { TopGames } from '@/features/players/components/TopGames';
import { renderApp } from '@/test/render';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('TopGames', () => {
  it('lists two favourite games that share a name, each under its own key', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const saved = toTemplateId('saved');
    const games = [
      { gameKey: playedGameKey({ templateId: saved, catalogId: 'belote', name: 'Belote' }), name: 'Belote', played: 3, winRate: 1 },
      { gameKey: playedGameKey({ templateId: saved, name: 'Belote' }), name: 'Belote', played: 2, winRate: 0.5 },
    ];

    await renderApp(<TopGames games={games} />);

    expect(screen.getAllByText('Belote')).toHaveLength(2);
    expect(error).not.toHaveBeenCalledWith(expect.stringContaining('same key'), expect.anything());
  });
});
