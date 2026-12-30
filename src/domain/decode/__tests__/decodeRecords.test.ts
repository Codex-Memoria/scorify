import { describe, expect, it } from '@jest/globals';
import { templateFromCatalog } from '@/catalog/entries';
import { CATALOG } from '@/catalog/list';
import type { Decoded } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { decodeAll } from '@/domain/decode/reader';
import { QUICK_RULES } from '@/domain/game/scoring';
import { checkEnd } from '@/domain/game/endConditions';
import { toTemplateId } from '@/domain/game/ids';
import { MAX_PLAYERS } from '@/domain/game/playerRange';

/** The decoded value; fails the test on a refusal. */
function valueOf<T>(decoded: Decoded<T>): T {
  if (!decoded.ok) throw decoded.error;
  return decoded.value;
}

/** The refusal's message, or null for a record that decodes. */
const refusal = (decoded: Decoded<unknown>): string | null => (decoded.ok ? null : decoded.error.message);

const game = {
  id: 'g1',
  templateId: null,
  name: 'Test',
  rulesSnapshot: QUICK_RULES,
  participants: [
    { id: 'a', guestName: 'Ana', color: 2 },
    { id: 'b', guestName: 'Ben', color: 1 },
  ],
  rounds: [{ index: 1, scores: { a: 10, b: 4 } }],
  status: 'running',
  startedAt: 1,
};
const finished = { ...game, status: 'finished', endReason: 'target', endedAt: 2 };

describe('decoders', () => {
  it('accept well-formed records', () => {
    expect(decodeGame(game)).toEqual({ ok: true, value: game });
    expect(decodePlayer({ id: 'p', name: 'Ana', avatar: 'fox', createdAt: 0 }).ok).toBe(true);
    expect(decodeTemplate({ ...QUICK_RULES, id: 't', name: 'Uno', createdAt: 0 }).ok).toBe(true);
  });

  it('refuse damaged records', () => {
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: '10' } }] }).ok).toBe(false);
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: JSON.parse('1e999') } }] }).ok).toBe(false);
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 10 }, held: '81' }] }).ok).toBe(false);
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 25 }, yams: { a: { box: 'fullHouse' } } }] }).ok).toBe(false);
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 1 }, match: { a: 10 } }] }).ok).toBe(false);
    expect(decodeGame({ ...game, participants: [{ id: 'a' }] }).ok).toBe(false);
    expect(decodeGame({ ...game, status: 'paused' }).ok).toBe(false);
    expect(decodeGame({ ...finished, titles: { a: { id: 'champion', value: '9' } } }).ok).toBe(false);
    expect(decodeGame({ ...game, rulesSnapshot: {} }).ok).toBe(false);
    expect(decodePlayer({ id: 'p', name: 'Ana', avatar: 'unicorn', createdAt: 0 }).ok).toBe(false);
    expect(decodeTemplate({ id: 't', name: 'Uno', createdAt: 0 }).ok).toBe(false);
    expect(decodeGame(null).ok).toBe(false);
  });

  it('refuse fields outside the values the app knows', () => {
    const rules = (over: Record<string, unknown>) => ({ ...game, rulesSnapshot: { ...QUICK_RULES, ...over } });
    expect(decodeGame(rules({ calculator: 'molkky', molkky: { misses: 'reset' } })).ok).toBe(true);
    expect(decodeGame(rules({ calculator: 'poker' })).ok).toBe(false);
    expect(decodeGame(rules({ coinche: { failedBase: 161 } })).ok).toBe(false);
    expect(decodeGame(rules({ calculator: 'coinche', coinche: { capotScore: 'bidPlusPoints' } })).ok).toBe(true);
    expect(decodeGame(rules({ calculator: 'coinche', coinche: { capotScore: 'points' } })).ok).toBe(false);
    expect(decodeGame(rules({ teamPlay: 'yes' })).ok).toBe(false);
    expect(decodeGame({ ...finished, endReason: 'boredom' }).ok).toBe(false);
    expect(decodeGame({ ...game, status: 'finished' }).ok).toBe(false);
    expect(decodeGame({ ...game, participants: [{ id: 'a', playerId: 7, color: 0 }] }).ok).toBe(false);
    expect(decodeGame({ ...game, participants: [{ id: 'a', color: 0, members: [{ playerId: 'p1' }, { guestName: 3 }] }] }).ok).toBe(false);
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 5 }, yams: { a: { box: 'sevens', points: 5 } } }] }).ok).toBe(false);
    expect(decodeTemplate({ ...QUICK_RULES, id: 't', name: 'Uno', createdAt: 0, catalogId: 12 }).ok).toBe(false);
  });

  it('accept every catalogue game', () => {
    const refused = CATALOG.map((entry) => templateFromCatalog({ entry, id: toTemplateId(entry.id), locale: 'fr', createdAtMs: 0 })).filter(
      (template) => !decodeTemplate(JSON.parse(JSON.stringify(template))).ok
    );

    expect(refused.map(({ id }) => id)).toEqual([]);
  });

  it('read a null written by hand as a field left out', () => {
    const decoded = valueOf(decodeGame({ ...game, rulesSnapshot: { ...QUICK_RULES, targetScore: null, maxRounds: null } }));
    expect(decoded.rulesSnapshot.targetScore).toBeUndefined();
    expect(checkEnd(decoded).ended).toBe(false);
  });

  describe('a key no reader takes (decision 0034)', () => {
    const ben = { id: 'b', guestName: 'Ben', color: 1 };
    const round = (over: Record<string, unknown>) => ({ ...game, rounds: [{ index: 1, scores: { a: 1 }, ...over }] });

    it.each([
      ['a game', { ...game, extra: 1 }, 'extra'],
      ['its rules', { ...game, rulesSnapshot: { ...QUICK_RULES, newRule: true } }, 'rulesSnapshot.newRule'],
      [
        'a rules variant',
        { ...game, rulesSnapshot: { ...QUICK_RULES, coinche: { madeScore: 'bidOnly', newVariant: 1 } } },
        'rulesSnapshot.coinche.newVariant',
      ],
      ['the darts variants', { ...game, rulesSnapshot: { ...QUICK_RULES, darts: { exit: 'double', extra: 1 } } }, 'rulesSnapshot.darts.extra'],
      ['a seat', { ...game, participants: [{ id: 'a', guestName: 'Ana', color: 0, extra: 1 }, ben] }, 'participants[0].extra'],
      [
        'a solo seat naming a team',
        { ...game, participants: [{ id: 'a', guestName: 'Ana', color: 0, teamName: 'Solo' }, ben] },
        'participants[0].teamName',
      ],
      [
        'a team member',
        { ...game, participants: [{ id: 'a', color: 0, members: [{ guestName: 'Ana', extra: 1 }] }, ben] },
        'participants[0].members[0].extra',
      ],
      ['a round', round({ extra: 1 }), 'rounds[0].extra'],
      ['a Yams entry', round({ yams: { a: { box: 'chance', points: 1, extra: 1 } } }), 'rounds[0].yams.a.extra'],
      ['a Mölkky throw', round({ molkky: { by: 'a', pins: [1], extra: 1 } }), 'rounds[0].molkky.extra'],
      ['a darts visit', round({ darts: { by: 'a', darts: [], extra: 1 } }), 'rounds[0].darts.extra'],
      ['a dart', round({ darts: { by: 'a', darts: [{ sector: 1, ring: 'single', extra: 1 }] } }), 'rounds[0].darts.darts[0].extra'],
    ])('refuses %s holding one, naming the path of the key', (_name, record, path) => {
      expect(refusal(decodeGame(record))).toBe(`${path}: not a field this version knows`);
    });
  });

  it('refuse a seat or a team member naming both a player and a guest', () => {
    const both = { playerId: 'p1', guestName: 'Ana' };
    const seated = (seat: unknown) => refusal(decodeGame({ ...game, participants: [seat], rounds: [] }));

    expect(seated({ id: 'a', color: 0, ...both })).toBe('participants[0]: names both a player and a guest');
    expect(seated({ id: 'a', color: 0, members: [both] })).toBe('participants[0].members[0]: names both a player and a guest');
  });

  it.each([0, MAX_PLAYERS + 1])('refuse a table of %i seats', (seats) => {
    const participants = Array.from({ length: seats }, (_, i) => ({ id: `s${i}`, guestName: `s${i}`, color: 0 }));

    expect(refusal(decodeGame({ ...game, participants, rounds: [] }))).toBe(`participants: not from 1 to ${MAX_PLAYERS} seats`);
  });

  it('refuse a game whose seats do not hold together', () => {
    const ana = { id: 'a', guestName: 'Ana', color: 0 };
    expect(decodeGame({ ...game, participants: [ana, ana] }).ok).toBe(false);
    expect(decodeGame({ ...game, participants: [{ id: 'a', color: 0 }] }).ok).toBe(false);
    expect(decodeGame({ ...game, participants: [{ id: 'a', color: 0, members: [] }] }).ok).toBe(false);
    expect(decodeGame({ ...game, participants: [{ id: 'a', color: 0, members: [{}] }] }).ok).toBe(false);
    expect(decodeGame({ ...game, firstDealerId: 'z' }).ok).toBe(false);
    expect(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 3 }, molkky: { by: 'z', pins: [3] } }] }).ok).toBe(false);
    expect(decodeGame({ ...finished, titles: { z: { id: 'champion' } } }).ok).toBe(false);
  });

  it('refuse colours, names and a dealer seat no screen can show', () => {
    expect(refusal(decodeGame({ ...game, participants: [{ id: 'a', guestName: 'Ana', color: 2.5 }] }))).toBe('participants[0].color: not a colour');
    expect(refusal(decodeGame({ ...game, participants: [{ id: 'a', guestName: 'Ana', color: '#1F9D55' }] }))).toBe(
      'participants[0].color: not a colour'
    );
    expect(refusal(decodeGame({ ...game, participants: [{ id: 'a', guestName: ' ', color: 0 }] }))).toBe('participants[0].guestName: not a name');
    expect(refusal(decodeGame({ ...game, firstDealerSeat: 1.5 }))).toBe('firstDealerSeat: not a whole number of at least 0');
    expect(refusal(decodePlayer({ id: 'p', name: '', avatar: 'fox', createdAt: 0 }))).toBe('name: not a name');
    expect(refusal(decodePlayer({ id: 'p', name: 'Ana', color: 0, createdAt: 0 }))).toBe('avatar: not an avatar');
  });

  describe('the rival of a title', () => {
    /** The titles of the finished game `finished` with `titles` written in it. */
    function decodedTitles(titles: unknown): unknown {
      const decoded = valueOf(decodeGame({ ...finished, titles }));
      return decoded.status === 'finished' ? decoded.titles : undefined;
    }

    it('keeps a seat of the game', () => {
      const titles = { a: { id: 'nemesis', value: 5, rival: 'b' } };

      expect(decodedTitles(titles)).toEqual(titles);
    });

    it.each([
      ['a seat not in the game', 'z'],
      ['the seat itself', 'a'],
      ['something other than a seat id', 7],
    ])('drops a nemesis title whose rival is %s, and keeps the others', (_name, rival) => {
      const titles = { a: { id: 'nemesis', value: 5, rival }, b: { id: 'champion' } };

      expect(decodedTitles(titles)).toEqual({ b: { id: 'champion' } });
    });

    it('drops a nemesis title without a rival', () => {
      expect(decodedTitles({ a: { id: 'nemesis', value: 5 } })).toEqual({});
    });
  });

  it('keep the good items and locate each refused one', () => {
    const { items, refused } = decodeAll('games', [game, { ...game, id: 'g2', rulesSnapshot: { ...QUICK_RULES, scoreStep: 0 } }], decodeGame);
    expect(items).toEqual([game]);
    expect(refused.map((e) => e.message)).toEqual(['games[1].rulesSnapshot.scoreStep: not a whole number of at least 1']);
  });

  it('name the field a refusal is about, without its value', () => {
    expect(refusal(decodeGame({ ...game, participants: [{ id: 'a', guestName: 'Ana', color: 'red' }] }))).toBe('participants[0].color: not a colour');
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 1 }, yams: { a: { box: 'sevens', points: 5 } } }] }))).toBe(
      'rounds[0].yams.a.box: not a Yams box'
    );
    expect(refusal(decodeGame({ ...game, status: 'paused' }))).toBe('status: not one of running, finished');
  });

  describe('darts variants and visits', () => {
    const withDarts = (darts: unknown) => ({ ...game, rulesSnapshot: { ...QUICK_RULES, darts } });
    const withVisit = (darts: unknown, by = 'a') => ({ ...game, rounds: [{ index: 1, scores: { a: 60 }, darts: { by, darts } }] });
    const dart = { sector: 20, ring: 'triple' };

    it.each([
      ['an input it does not know', withDarts({ input: 'voice' }), 'rulesSnapshot.darts.input: not one of board, keypad'],
      ['fewer than one visit', withDarts({ visits: 0 }), 'rulesSnapshot.darts.visits: not a whole number of at least 1'],
      ['an exit it does not know', withDarts({ exit: 'triple' }), 'rulesSnapshot.darts.exit: not one of straight, double, master'],
      ['a dart off the board', withVisit([{ sector: 25, ring: 'triple' }]), 'rounds[0].darts.darts[0]: not a dart on the board'],
      ['a fourth dart', withVisit([dart, dart, dart, dart]), 'rounds[0].darts.darts: more than 3 darts'],
      ['a visit by a seat not in the game', withVisit([dart], 'z'), 'rounds[0].darts.by: names a seat not in the game'],
    ])('refuse %s', (_what, record, message) => {
      expect(refusal(decodeGame(record))).toBe(message);
    });
  });

  describe('baby-foot variants', () => {
    const withBabyfoot = (babyfoot: unknown) => ({ ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'babyfoot', babyfoot } });

    it.each([
      ['a demi rule it does not know', withBabyfoot({ demi: 'double' }), 'rulesSnapshot.babyfoot.demi: not one of goal, pending, penalized'],
      ['a gamelle that is not a switch', withBabyfoot({ gamelle: 'yes' }), 'rulesSnapshot.babyfoot.gamelle: not true or false'],
    ])('refuse %s', (_what, record, message) => {
      expect(refusal(decodeGame(record))).toBe(message);
    });
  });

  it.each([
    [{ teamPlay: true, teamCount: 4294967296 }, 'rulesSnapshot.teamCount: not a whole number from 2 to 20'],
    [{ teamCount: 0 }, 'rulesSnapshot.teamCount: not a whole number from 2 to 20'],
    [{ minPlayers: 9, maxPlayers: 2 }, 'rulesSnapshot: seats 9 to 2 cannot be played'],
    [{ scoreStep: -3 }, 'rulesSnapshot.scoreStep: not a whole number of at least 1'],
    [{ scoreStep: 2.5 }, 'rulesSnapshot.scoreStep: not a whole number of at least 1'],
    [{ maxRounds: 0 }, 'rulesSnapshot.maxRounds: not a whole number of at least 1'],
    [{ targetScore: -5 }, 'rulesSnapshot.targetScore: not above 0'],
    [{ quickButtons: 'yes' }, 'rulesSnapshot.quickButtons: not true or false'],
  ])('refuse rules no screen can play: %j', (over, message) => {
    expect(refusal(decodeGame({ ...game, rulesSnapshot: { ...QUICK_RULES, ...over } }))).toBe(message);
  });

  it('refuse a saved game whose seats no screen can play', () => {
    expect(refusal(decodeTemplate({ ...QUICK_RULES, id: 't', name: 'Uno', createdAt: 0, maxPlayers: 99 }))).toBe('seats 1 to 99 cannot be played');
  });

  describe('the quick buttons of stored rules', () => {
    const { quickButtons: _unset, ...withoutQuickButtons } = QUICK_RULES;
    const stored = (over: Record<string, unknown>) => ({ ...withoutQuickButtons, ...over });
    const gameWith = (over: Record<string, unknown>) => valueOf(decodeGame({ ...game, rulesSnapshot: stored(over) })).rulesSnapshot.quickButtons;

    it('read null as left out, as for the other optional rules', () => {
      expect(gameWith({ scoreStep: 100, quickButtons: null })).toBe(true);
    });
  });

  it('refuse rounds out of order and scores for a seat the game does not have', () => {
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 7, scores: { a: 1 } }] }))).toBe('rounds[0].index: not round 1');
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 1, scores: { zz: 1 } }] }))).toBe('rounds[0].scores: names a seat not in the game');
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 1 }, match: [{ a: 11, zz: 2 }] }] }))).toBe(
      'rounds[0].match[0]: names a seat not in the game'
    );
  });

  it('refuse a team seat that also names a player or a guest, which only its members stand for', () => {
    const team = { id: 'a', color: 0, members: [{ playerId: 'p1' }] };

    expect(refusal(decodeGame({ ...game, participants: [{ ...team, playerId: 'p2' }], rounds: [] }))).toBe(
      'participants[0].playerId: not a field this version knows'
    );
    expect(refusal(decodeGame({ ...game, participants: [{ ...team, guestName: 'Ben' }], rounds: [] }))).toBe(
      'participants[0].guestName: not a field this version knows'
    );
  });

  describe('the titles of a game', () => {
    it('refuse a game still running that holds them, or the end reason or time of a finished one', () => {
      const running = (over: Record<string, unknown>) => refusal(decodeGame({ ...game, ...over }));

      expect(running({ titles: { a: { id: 'champion' } } })).toBe('titles: not a field this version knows');
      expect(running({ endReason: 'manual' })).toBe('endReason: not a field this version knows');
      expect(running({ endedAt: 2 })).toBe('endedAt: not a field this version knows');
    });
  });

  // JSON.parse makes "__proto__" an own key, as a file does; an object literal would set the prototype.
  const parsed = (json: string): unknown => JSON.parse(json);

  it.each([
    ['scores', /^rounds\[0\]\.scores/, { ...game, rounds: [parsed('{"index": 1, "scores": {"a": 1, "__proto__": 1}}')] }],
    ['match', /^rounds\[0\]\.match\[0\]/, { ...game, rounds: [parsed('{"index": 1, "scores": {"a": 1}, "match": [{"a": 1, "__proto__": 1}]}')] }],
    [
      'yams',
      /^rounds\[0\]\.yams/,
      { ...game, rounds: [parsed('{"index": 1, "scores": {"a": 1}, "yams": {"__proto__": {"box": "yams", "points": 50}}}')] },
    ],
    ['titles', /^titles/, { ...finished, titles: parsed('{"__proto__": {"id": "champion"}}') }],
  ])('refuse a %s record keyed by a name every object answers to', (_name, path, record) => {
    expect(refusal(decodeGame(record))).toMatch(path);
  });

  it.each(['toString', '__proto__', 'constructor'])('refuse the seat id %s, which every record would answer to', (id) => {
    expect(refusal(decodeGame({ ...game, participants: [{ id, guestName: 'Ana', color: 0 }], rounds: [] }))).toBe(
      'participants[0].id: not a usable id'
    );
  });
});
