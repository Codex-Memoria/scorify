import { beforeEach, describe, expect, it } from '@jest/globals';
import { DomainError } from '@/domain/errors';
import type { TestApp } from '@/test/testApp';
import { held } from '@/test/held';
import { createTestApp } from '@/test/testApp';

let app: TestApp;

beforeEach(async () => {
  app = createTestApp({ nowMs: 1_000 });
  await app.services.app.start();
});

const diskFull = (): Promise<void> => Promise.reject(new Error('disk full'));
const names = (): string[] => app.store.getState().players.map((p) => p.name);

describe('saving players', () => {
  it('trims names and refuses duplicates whatever the case', async () => {
    const ana = await app.services.players.save({ name: '  Ana ', avatar: 'superhero' });

    expect(ana.name).toBe('Ana');
    await expect(app.services.players.save({ name: 'ana', avatar: 'alien' })).rejects.toThrow(new DomainError('nameTaken'));
    await expect(app.services.players.save({ name: '   ', avatar: 'alien' })).rejects.toThrow(new DomainError('nameRequired'));
  });

  it('throws a DomainError naming the broken rule, never translated text', async () => {
    await expect(app.services.players.save({ name: '  ', avatar: 'superhero' })).rejects.toEqual(new DomainError('nameRequired'));
    await app.services.players.save({ name: 'Ana', avatar: 'superhero' });

    await expect(app.services.players.save({ name: 'ana', avatar: 'alien' })).rejects.toMatchObject({ key: 'nameTaken' });
  });

  it('refuses the second of two players saved at once under the same name', async () => {
    const saves = await Promise.allSettled([
      app.services.players.save({ name: 'Ana', avatar: 'superhero' }),
      app.services.players.save({ name: 'ana', avatar: 'alien' }),
    ]);

    expect(saves[0].status).toBe('fulfilled');
    expect(saves[1]).toEqual({ status: 'rejected', reason: new DomainError('nameTaken') });
    expect(names()).toEqual(['Ana']);
    expect(app.db.tables.players.size).toBe(1);
  });

  it('saves the next player after a save that failed', async () => {
    const saves = await Promise.allSettled([
      app.services.players.save({ name: ' ', avatar: 'superhero' }),
      app.services.players.save({ name: 'Ana', avatar: 'alien' }),
    ]);

    expect(saves.map((s) => s.status)).toEqual(['rejected', 'fulfilled']);
    expect(names()).toEqual(['Ana']);
  });

  it('deletes a player being saved once the save is done, without bringing them back', async () => {
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'superhero' });
    const savePlayer = held(app.db.savePlayer);
    app.db.savePlayer = savePlayer.action;

    const renaming = app.services.players.save({ id: ana.id, name: 'Anna', avatar: 'superhero' });
    const deleting = app.services.players.delete(ana.id);
    savePlayer.release();
    await Promise.all([renaming, deleting]);

    expect([names(), app.db.tables.players.size]).toEqual([[], 0]);
  });

  it('keeps the players in name order', async () => {
    await app.services.players.save({ name: 'Zoé', avatar: 'superhero' });
    const ana = await app.services.players.save({ name: 'Ana', avatar: 'alien' });

    await app.services.players.save({ id: ana.id, name: 'Yann', avatar: 'alien' });

    expect(names()).toEqual(['Yann', 'Zoé']);
  });

  it('keeps the state as it was when the player cannot be saved', async () => {
    app.db.savePlayer = diskFull;

    await expect(app.services.players.save({ name: 'Ana', avatar: 'superhero' })).rejects.toThrow('disk full');

    expect(names()).toEqual([]);
  });
});
