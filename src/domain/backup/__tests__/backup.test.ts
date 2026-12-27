import { describe, expect, it } from '@jest/globals';
import type { BackupData } from '@/domain/backup/backup';
import { applyBackup, BACKUP_VERSION, changedItems, createBackup, dataInconsistency, parseBackup } from '@/domain/backup/backup';
import { QUICK_RULES } from '@/domain/game/scoring';
import type { FinishedGame, Player } from '@/domain/game/types';
import { toGameId, toParticipantId, toPlayerId, toTemplateId } from '@/domain/game/ids';
import { aDeal } from '@/test/aDeal';
import { required } from '@/test/required';
import { bySeat } from '@/test/seats';

const game = (id: string): FinishedGame => ({
  id: toGameId(id),
  templateId: null,
  name: 'Test',
  rulesSnapshot: QUICK_RULES,
  participants: [{ id: toParticipantId('a'), guestName: 'Ana', color: 0 }],
  rounds: [{ index: 1, scores: bySeat({ a: 10 }) }],
  status: 'finished',
  endReason: 'manual',
  endedAt: 0,
  startedAt: 1,
});

/** A Belote game of two seats whose only round keeps the deal it was scored from. */
const dealtGame = (id: string): FinishedGame => ({
  ...game(id),
  rulesSnapshot: { ...QUICK_RULES, calculator: 'belote' },
  participants: [
    { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
    { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
  ],
  rounds: [{ index: 1, scores: bySeat({ a: 100, b: 62 }), deal: aDeal() }],
});

const data = (over: Partial<BackupData> = {}): BackupData => ({
  players: [{ id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 }],
  templates: [{ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Uno', createdAt: 0 }],
  games: [game('g1')],
  ...over,
});

describe('backup file', () => {
  it('round-trips through JSON', () => {
    const backup = createBackup(data(), 42);
    const parsed = parseBackup(JSON.stringify(backup));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.backup).toMatchObject({ app: 'scorify', version: BACKUP_VERSION, exportedAt: 42 });
    expect(parsed.backup.games).toEqual([game('g1')]);
  });

  it('keeps the rival of a title through JSON', () => {
    const titled: FinishedGame = {
      ...game('g1'),
      participants: [
        { id: toParticipantId('a'), guestName: 'Ana', color: 0 },
        { id: toParticipantId('b'), guestName: 'Ben', color: 1 },
      ],
      titles: { [toParticipantId('a')]: { id: 'nemesis', value: 5, rival: toParticipantId('b') } },
    };

    const parsed = parseBackup(JSON.stringify(createBackup(data({ games: [titled] }), 42)));

    expect(parsed.ok && parsed.backup.games).toEqual([titled]);
  });

  describe('what it cannot read', () => {
    const backup = createBackup(data(), 0);
    const { version: _v, ...noVersion } = createBackup(data(), 42);
    const { exportedAt: _d, ...noDate } = createBackup(data(), 42);

    // An invalid file carries the decoder's error as its cause; the other refusals carry nothing else.
    const ANY_CAUSE = { cause: expect.any(Error) };

    // The envelope is read in order: its app, its stamp, its version, then its lists.
    it.each([
      ['text that is not JSON', 'not json', 'notJson'],
      ['a file of another app', JSON.stringify({ app: 'other' }), 'notABackup'],
      ['a list in place of the file', JSON.stringify([backup]), 'notABackup'],
      ['null', 'null', 'notABackup'],
      [
        'a newer version, which may hold keys this one does not know',
        JSON.stringify({ ...backup, version: BACKUP_VERSION + 1, tournaments: [] }),
        'newerVersion',
      ],
      [
        'a newer version with damaged lists, which it reports first',
        JSON.stringify({ ...backup, version: BACKUP_VERSION + 1, players: 'nope', games: 7 }),
        'newerVersion',
      ],
      ['a game that is not whole', JSON.stringify({ ...backup, games: [{ id: 'g' }] }), 'invalid'],
      ['players that are not a list', JSON.stringify({ ...backup, players: 'nope' }), 'invalid'],
      ['a version that is not a number', JSON.stringify({ ...backup, version: '3' }), 'invalid'],
      ['games left out', JSON.stringify({ ...backup, games: undefined }), 'invalid'],
      ['a Scorify file without its version', JSON.stringify(noVersion), 'invalid'],
      ['a Scorify file without its date', JSON.stringify(noDate), 'invalid'],
      ['an export date no calendar can hold', JSON.stringify({ ...backup, exportedAt: 1e20 }), 'invalid'],
    ])('refuses %s', (_name, text, error) => {
      expect(parseBackup(text)).toEqual({ ok: false, error, ...(error === 'invalid' ? ANY_CAUSE : {}) });
    });
  });

  describe('a forged file', () => {
    const backup = createBackup(data(), 0);
    const forged = (over: Record<string, unknown>) => parseBackup(JSON.stringify({ ...backup, ...over }));
    const forgedGame = (over: Record<string, unknown>) => forged({ games: [{ ...game('g1'), ...over }] });
    const forgedRound = (over: Record<string, unknown>) => forgedGame({ rounds: [{ index: 1, scores: { a: 10 }, ...over }] });
    const dart = { sector: 20, ring: 'triple' };

    it.each([
      ['a field of the wrong type', forgedGame({ name: 7 }), 'games[0].name: not text'],
      ['a score that is not a number', forgedRound({ scores: { a: '10' } }), 'games[0].rounds[0].scores'],
      ['a rule outside its bounds', forgedGame({ rulesSnapshot: { ...QUICK_RULES, scoreStep: 0 } }), 'games[0].rulesSnapshot.scoreStep'],
      ['a calculator no screen knows', forgedGame({ rulesSnapshot: { ...QUICK_RULES, calculator: 'poker' } }), 'games[0].rulesSnapshot.calculator'],
      ['a fourth dart', forgedRound({ darts: { by: 'a', darts: [dart, dart, dart, dart] } }), 'games[0].rounds[0].darts.darts: more than 3 darts'],
      ['a Yams box that does not exist', forgedRound({ yams: { a: { box: 'sevens', points: 1 } } }), 'games[0].rounds[0].yams.a.box'],
      ['a seat that is not in the game', forgedRound({ scores: { z: 1 } }), 'games[0].rounds[0].scores: names a seat not in the game'],
      ['an avatar that does not exist', forged({ players: [{ id: 'p1', name: 'Ana', avatar: 'unicorn', createdAt: 0 }] }), 'players[0].avatar'],
      ['a saved game without its rules', forged({ templates: [{ id: 't1', name: 'Uno', createdAt: 0 }] }), 'templates[0]'],
      ['a key no reader takes on the file', forged({ tournaments: [] }), 'tournaments: not a field this version knows'],
      ['a version below the first', forged({ version: 0 }), 'version: not a whole number of at least 1'],
      ['a version that is not whole', forged({ version: 4.5 }), 'version: not a whole number of at least 1'],
      ['a key no reader takes on a game', forgedGame({ extra: 1 }), 'games[0].extra: not a field this version knows'],
      ['a key no reader takes in its rules', forgedGame({ rulesSnapshot: { ...QUICK_RULES, hack: 1 } }), 'games[0].rulesSnapshot.hack: not a field'],
      [
        'a key no reader takes on a dart',
        forgedRound({ darts: { by: 'a', darts: [{ ...dart, extra: 1 }] } }),
        'games[0].rounds[0].darts.darts[0].extra: not a field',
      ],
      [
        'a key no reader takes on a saved game',
        forged({ templates: [{ ...QUICK_RULES, id: 't1', name: 'Uno', createdAt: 0, script: 'x' }] }),
        'templates[0].script: not a field',
      ],
      [
        'a key no reader takes on a player',
        forged({ players: [{ id: 'p1', name: 'Ana', avatar: 'fox', createdAt: 0, admin: true }] }),
        'players[0].admin: not a field',
      ],
      [
        'the photo of a player, which could point outside the app',
        forged({ players: [{ id: 'p1', name: 'Ana', avatar: 'fox', createdAt: 0, photo: '../SQLite/scorify.db' }] }),
        'players[0].photo: not a field this version knows',
      ],
      [
        'a seat colour written #RRGGBB',
        forgedGame({ participants: [{ id: 'a', guestName: 'Ana', color: '#86AEE0' }] }),
        'games[0].participants[0].color: not a colour',
      ],
    ])('is refused for %s, with the field in its cause', (_name, parsed, field) => {
      expect(parsed).toMatchObject({ ok: false, error: 'invalid', cause: { message: expect.stringContaining(field) } });
    });

    it('is refused whole when one record among good ones is damaged', () => {
      const parsed = forged({ games: [game('g1'), { ...game('g2'), status: 'paused' }, game('g3')] });

      expect(parsed).toMatchObject({ ok: false, error: 'invalid', cause: { message: 'games[1].status: not one of running, finished' } });
    });

    it('is refused for a record keyed by a name every object answers to', () => {
      // Written as text: an object literal with "__proto__" sets the prototype instead of making a key, as a file does.
      const text = JSON.stringify({ ...backup, games: [{ ...game('g1'), rounds: [{ index: 1, scores: { a: 1 } }] }] }).replace(
        '"scores":{"a":1}',
        '"scores":{"a":1,"__proto__":1}'
      );

      expect(parseBackup(text)).toMatchObject({
        ok: false,
        error: 'invalid',
        cause: { message: expect.stringContaining('games[0].rounds[0].scores') },
      });
    });
  });

  it('keeps the catalogue id of a game through JSON', () => {
    const belote: FinishedGame = { ...game('g1'), catalogId: 'belote' };

    const parsed = parseBackup(JSON.stringify(createBackup(data({ games: [belote] }), 42)));

    expect(parsed.ok && parsed.backup.games).toEqual([belote]);
  });

  it('reads the file of an earlier version, which holds only fields this one knows', () => {
    const parsed = parseBackup(JSON.stringify({ ...createBackup(data({ games: [dealtGame('g1')] }), 0), version: BACKUP_VERSION - 1 }));

    expect(parsed).toMatchObject({ ok: true, backup: { version: BACKUP_VERSION - 1, games: [dealtGame('g1')] } });
  });

  it('reads a game whose deal no longer gives the scores of its round, which keeps what it was played with', () => {
    const played = dealtGame('g1');
    const rescored: FinishedGame = { ...played, rulesSnapshot: { ...played.rulesSnapshot, belote: { roundToTen: true } } };

    const parsed = parseBackup(JSON.stringify(createBackup(data({ games: [rescored] }), 0)));

    expect(parsed.ok && parsed.backup.games).toEqual([rescored]);
  });
});

describe('importing', () => {
  const current = data();
  const incoming = createBackup(
    data({
      players: [
        { id: toPlayerId('p1'), name: 'Changed', avatar: 'wizard', createdAt: 0 },
        { id: toPlayerId('p2'), name: 'Ben', avatar: 'alien', createdAt: 0 },
      ],
      games: [game('g2')],
    }),
    0
  );

  it('replaces everything with the file', () => {
    const next = applyBackup(current, incoming, 'replace');
    expect(next.games.map((g) => g.id)).toEqual(['g2']);
    expect(next.players.map((p) => p.name)).toEqual(['Changed', 'Ben']);
  });

  it('tells what a merge has to write: what is new', () => {
    const merged = applyBackup(current, incoming, 'merge');

    expect(changedItems(merged.games, current.games).map((g) => g.id)).toEqual(['g2']);
    expect(changedItems(merged.players, current.players).map((p) => p.id)).toEqual(['p2']);
  });

  it('tells what a replace has to write: every record that is no longer the phone’s own', () => {
    const replaced = applyBackup(current, incoming, 'replace');

    expect(changedItems(replaced.players, current.players).map((p) => p.id)).toEqual(['p1', 'p2']);
  });

  it('merges by adding what is missing and keeping what the phone has', () => {
    const next = applyBackup(current, incoming, 'merge');
    expect(next.games.map((g) => g.id)).toEqual(['g1', 'g2']);
    expect(next.players.map((p) => p.name)).toEqual(['Ana', 'Ben']);
  });
});

describe('backup validation', () => {
  const refusal = (file: unknown) => {
    const parsed = parseBackup(JSON.stringify(file));
    return parsed.ok === false && parsed.error === 'invalid' ? parsed.cause.message : parsed;
  };

  it('refuses a file with a damaged game, rather than importing part of it, and names the field', () => {
    const bad = { ...createBackup(data(), 0), games: [{ ...game('g1'), rounds: [{ index: 1, scores: { a: 'ten' } }] }] };
    expect(refusal(bad)).toBe('games[0].rounds[0].scores: not whole numbers by seat');
    const noColor = { ...createBackup(data(), 0), games: [{ ...game('g1'), participants: [{ id: 'a' }] }] };
    expect(refusal(noColor)).toBe('games[0].participants[0].color: not a colour');
  });

  it('refuses a file holding an id twice, which the database would keep once', () => {
    const ana: Player = { id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 };
    expect(refusal(createBackup(data({ players: [ana, { ...ana, name: 'Ben' }] }), 0))).toBe('Backup players hold id p1 twice');
    expect(refusal(createBackup(data({ games: [game('g1'), game('g1')] }), 0))).toBe('Backup games hold id g1 twice');
  });

  it('refuses a file naming two players alike, the name left out of the message', () => {
    const ana: Player = { id: toPlayerId('p1'), name: 'Ana', avatar: 'superhero', createdAt: 0 };
    expect(refusal(createBackup(data({ players: [ana, { ...ana, id: toPlayerId('p2'), name: ' ana' }] }), 0))).toBe(
      'Backup players hold a name twice, or an empty one'
    );
  });

  it('refuses a game that seats a player twice', () => {
    const twice: FinishedGame = {
      ...game('g1'),
      participants: [
        { id: toParticipantId('a'), playerId: toPlayerId('p1'), color: 0 },
        { id: toParticipantId('b'), color: 1, members: [{ playerId: toPlayerId('p1') }, { guestName: 'Ben' }] },
      ],
    };
    expect(refusal(createBackup(data({ games: [twice] }), 0))).toBe('Backup game g1 seats a player twice');
  });
});

describe('merging a backup from another phone', () => {
  it('matches players by name and catalogue games by entry, and points the imported games at them', () => {
    const phone = data({ templates: [{ ...QUICK_RULES, id: toTemplateId('t1'), name: 'Skyjo', createdAt: 0, catalogId: 'skyjo' }] });
    const other: FinishedGame = {
      ...game('g2'),
      templateId: toTemplateId('t9'),
      participants: [
        { id: toParticipantId('s1'), playerId: toPlayerId('p9'), color: 0 },
        { id: toParticipantId('s2'), color: 1, members: [{ playerId: toPlayerId('p9') }, { playerId: toPlayerId('p8') }] },
      ],
    };
    const file = createBackup(
      data({
        players: [
          { id: toPlayerId('p9'), name: ' ana ', avatar: 'wizard', createdAt: 0 },
          { id: toPlayerId('p8'), name: 'Ben', avatar: 'alien', createdAt: 0 },
        ],
        templates: [{ ...QUICK_RULES, id: toTemplateId('t9'), name: 'Skyjo', createdAt: 0, catalogId: 'skyjo' }],
        games: [other],
      }),
      0
    );
    const merged = applyBackup(phone, file, 'merge');
    expect(merged.players.map((p) => p.name)).toEqual(['Ana', 'Ben']);
    expect(merged.templates.map((t) => t.id)).toEqual(['t1']);
    const imported = required(
      merged.games.find((g) => g.id === 'g2'),
      'game g2'
    );
    expect(imported.templateId).toBe('t1');
    expect(imported.participants[0]?.playerId).toBe('p1');
    expect(imported.participants[1]?.members).toEqual([{ playerId: 'p1' }, { playerId: 'p8' }]);
  });

  it('keeps apart a player of the file named like one the file seats without holding them', () => {
    // The other phone deleted p1, whose games keep the id, then named p9 Ana.
    const shared: FinishedGame = {
      ...game('g2'),
      participants: [
        { id: toParticipantId('s1'), playerId: toPlayerId('p1'), color: 0 },
        { id: toParticipantId('s2'), playerId: toPlayerId('p9'), color: 1 },
      ],
      rounds: [],
    };
    const file = createBackup(data({ players: [{ id: toPlayerId('p9'), name: 'Ana', avatar: 'wizard', createdAt: 0 }], games: [shared] }), 0);

    const merged = applyBackup(data(), file, 'merge');

    expect(dataInconsistency(merged)).toBeUndefined();
    expect(merged.players.map((p) => [p.id, p.name])).toEqual([
      ['p1', 'Ana'],
      ['p9', 'Ana 2'],
    ]);
  });

  // The file's p1 was renamed Bob on the other phone and a new Alice joined there; the phone has p1 as Alice.
  it.each([
    ['in id order', ['p1', 'p2']],
    ['in export order, sorted by name', ['p2', 'p1']],
  ])('points two players of the file at two players, even when one matches the other by name, the file %s', (_order, fileOrder) => {
    const phone = data({ players: [{ id: toPlayerId('p1'), name: 'Alice', avatar: 'superhero', createdAt: 0 }], games: [] });
    const both: FinishedGame = {
      ...game('g2'),
      participants: [
        { id: toParticipantId('s1'), playerId: toPlayerId('p1'), color: 0 },
        { id: toParticipantId('s2'), playerId: toPlayerId('p2'), color: 1 },
      ],
    };
    const inFile: Record<string, Player> = {
      p1: { id: toPlayerId('p1'), name: 'Bob', avatar: 'superhero', createdAt: 0 },
      p2: { id: toPlayerId('p2'), name: 'Alice', avatar: 'alien', createdAt: 0 },
    };
    const players = fileOrder.map((id) => required(inFile[id], `file player ${id}`));
    const file = createBackup(data({ players, games: [both] }), 0);

    const merged = applyBackup(phone, file, 'merge');

    expect(merged.players.map((p) => [p.id, p.name])).toEqual([
      ['p1', 'Alice'],
      ['p2', 'Alice 2'],
    ]);
    expect(merged.games[0]?.participants.map((p) => p.playerId)).toEqual(['p1', 'p2']);
    expect(dataInconsistency(merged)).toBeUndefined();
  });
});
