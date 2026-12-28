import { describe, expect, it } from '@jest/globals';
import { QUICK_RULES } from '@/domain/game/scoring';
import { createTestApp } from '@/test/testApp';
import { draftsKept, keepDrafts } from '@/test/gameDrafts';
import { firstOf } from '@/test/required';

async function startedApp() {
  const app = createTestApp();
  app.db.tables.games.set('damaged', '{');
  await app.services.app.start();
  await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
  await app.services.games.start({
    templateId: null,
    name: 'Skyjo',
    rules: QUICK_RULES,
    participants: ['Ben', 'Cléo'].map((guestName, color) => ({ guestName, color })),
  });
  return app;
}

describe('erasing all data', () => {
  it('empties the database, the damaged records included, and the store', async () => {
    const app = await startedApp();

    await app.services.erasure.eraseAll();

    expect([...app.db.tables.players.keys(), ...app.db.tables.templates.keys(), ...app.db.tables.games.keys()]).toEqual([]);
    const { players, templates, games, ready } = app.store.getState();
    expect({ players, templates, games, ready }).toEqual({ players: [], templates: [], games: [], ready: true });
  });

  it('forgets every draft of the games and keeps the settings', async () => {
    const app = await startedApp();
    const game = firstOf(app.store.getState().games, 1, 'games')[0];
    keepDrafts(app.services, game);
    app.storage.set('theme', 'galaxy');

    await app.services.erasure.eraseAll();

    expect(draftsKept(app.services, game)).toEqual([]);
    expect(app.storage.values.get('theme')).toBe('galaxy');
  });

  it('clears the error log', async () => {
    const app = await startedApp();
    app.errorLog.record('error', new Error('boom'));

    await app.services.erasure.eraseAll();

    expect(app.errorLog.count()).toBe(0);
  });

  it('forgets the errors kept to be sent', async () => {
    const app = await startedApp();
    app.storage.set('keptErrors', '["{}"]');

    await app.services.erasure.eraseAll();

    expect(app.storage.get('keptErrors')).toBeNull();
  });

  it('shows the store erased and rethrows when the error log cannot be cleared', async () => {
    const app = await startedApp();
    const cause = new Error('read-only file system');
    app.errorLog.clear = () => {
      throw new Error('Error log not cleared', { cause });
    };

    await expect(app.services.erasure.eraseAll()).rejects.toThrow('Error log not cleared');

    expect(app.store.getState().players).toEqual([]);
  });

  it('leaves the store as it was when the database refuses', async () => {
    const app = await startedApp();
    app.db.runInTransaction = () => Promise.reject(new Error('disk full'));

    await expect(app.services.erasure.eraseAll()).rejects.toThrow('disk full');

    expect(app.store.getState().players).toHaveLength(1);
  });
});
