import { describe, expect, it } from '@jest/globals';
import { templateFromCatalog } from '@/catalog/entries';
import { CATALOG } from '@/catalog/list';
import type { Decoded } from '@/domain/decode/reader';
import { decodeGame } from '@/domain/decode/decodeGame';
import { decodePlayer } from '@/domain/decode/decodePlayer';
import { decodeTemplate } from '@/domain/decode/decodeTemplate';
import { decodeAll, parseJson } from '@/domain/decode/reader';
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

describe('parseJson', () => {
  it('gives the value, or an error for damaged text', () => {
    expect(parseJson('{"a":1}')).toEqual({ ok: true, value: { a: 1 } });
    expect(parseJson('{')).toEqual({ ok: false, error: expect.any(SyntaxError) });
  });

  it('keeps the damaged text out of its error, which goes to the error log', () => {
    const json = parseJson('Ana Martin scored 12');

    expect(json.ok ? '' : `${json.error.message} ${String(json.error.cause)}`).not.toMatch(/Ana|12/);
  });
});

describe('decoders', () => {
  it('accept well-formed records', () => {
    expect(decodeGame(game)).toEqual({ ok: true, value: game });
    expect(decodePlayer({ id: 'p', name: 'Ana', avatar: 'fox', createdAt: 0 }).ok).toBe(true);
    expect(decodeTemplate({ ...QUICK_RULES, id: 't', name: 'Uno', createdAt: 0 }).ok).toBe(true);
  });

  it.each([
    ['held points', { ...game, rounds: [{ index: 1, scores: { a: 10 }, held: 81 }] }],
    ['a Yams entry', { ...game, rounds: [{ index: 1, scores: { a: 25 }, yams: { a: { box: 'fullHouse', points: 25 } } }] }],
    [
      'the sets of a match',
      {
        ...game,
        rounds: [
          {
            index: 1,
            scores: { a: 1 },
            match: [
              { a: 11, b: 7 },
              { a: 9, b: 11 },
            ],
          },
        ],
      },
    ],
    ['titles, one with a value', { ...finished, titles: { a: { id: 'champion' }, b: { id: 'bestRound', value: 9 } } }],
  ])('accept a game with %s as it was written', (_name, record) => {
    expect(decodeGame(record)).toEqual({ ok: true, value: record });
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

  it('read a Coinche game without the capot variant as one that sets none', () => {
    const coinche = { ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'coinche', coinche: { madeScore: 'bidOnly' } } };

    expect(valueOf(decodeGame(coinche)).rulesSnapshot.coinche).toEqual({ madeScore: 'bidOnly' });
  });

  it('keep the capot variant of a Coinche game', () => {
    const coinche = { ...game, rulesSnapshot: { ...QUICK_RULES, calculator: 'coinche', coinche: { capotScore: 'bidPlusPoints' } } };

    expect(valueOf(decodeGame(coinche)).rulesSnapshot.coinche).toEqual({ capotScore: 'bidPlusPoints' });
  });

  it('accept every catalogue game', () => {
    const refused = CATALOG.map((entry) => templateFromCatalog({ entry, id: toTemplateId(entry.id), locale: 'fr', createdAtMs: 0 })).filter(
      (template) => !decodeTemplate(JSON.parse(JSON.stringify(template))).ok
    );

    expect(refused.map(({ id }) => id)).toEqual([]);
  });

  it('keep the catalogue id of a game, read a game without one, and refuse one that is not text', () => {
    expect(decodeGame({ ...game, catalogId: 'belote' })).toEqual({ ok: true, value: { ...game, catalogId: 'belote' } });
    expect(valueOf(decodeGame(game))).not.toHaveProperty('catalogId');
    expect(decodeGame({ ...game, catalogId: 12 }).ok).toBe(false);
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

    it('refuses a saved game holding one beside its rules and its own fields', () => {
      expect(refusal(decodeTemplate({ ...QUICK_RULES, id: 't', name: 'Uno', createdAt: 0, script: 'x' }))).toBe(
        'script: not a field this version knows'
      );
    });

    it('refuses a player holding one', () => {
      expect(refusal(decodePlayer({ id: 'p', name: 'Ana', avatar: 'fox', createdAt: 0, admin: true }))).toBe('admin: not a field this version knows');
    });

    it('reads the keys two readers share: the rules of a saved game, the Belote variants of Coinche, the member of a solo seat', () => {
      const template = { ...QUICK_RULES, targetScore: 1000, id: 't', name: 'Coinche', createdAt: 0, catalogId: 'coinche' };
      const coinche = { ...game, rulesSnapshot: { ...QUICK_RULES, coinche: { failedBelote: 'defense', madeScore: 'bidOnly' } } };
      const seated = { ...game, participants: [{ id: 'a', playerId: 'p1', color: 0 }], rounds: [] };

      expect(decodeTemplate(template).ok).toBe(true);
      expect(decodeGame(coinche).ok).toBe(true);
      expect(decodeGame(seated).ok).toBe(true);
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

  it.each([
    ['the start of a game', decodeGame({ ...game, startedAt: 1e20 }), 'startedAt: not a date'],
    ['the end of a game', decodeGame({ ...finished, endedAt: 1e20 }), 'endedAt: not a date'],
    ['the creation of a player', decodePlayer({ id: 'p', name: 'Ana', avatar: 'fox', createdAt: 1e20 }), 'createdAt: not a date'],
    ['the creation of a saved game', decodeTemplate({ ...QUICK_RULES, id: 't', name: 'Uno', createdAt: 1e20 }), 'createdAt: not a date'],
  ])('refuse %s written as a moment no calendar can hold, naming the field', (_name, decoded, message) => {
    expect(refusal(decoded)).toBe(message);
  });

  it('drop titles this version does not know and keep the game', () => {
    expect(valueOf(decodeGame({ ...finished, titles: { a: { id: 'champion' }, b: { id: 'fromTheFuture' } } }))).toMatchObject({
      titles: { a: { id: 'champion' } },
    });
    expect(valueOf(decodeGame({ ...finished, titles: { b: { id: 'fromTheFuture' } } }))).toMatchObject({ titles: {} });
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

    it('leaves out a rival that is not a seat from a title that needs none', () => {
      expect(decodedTitles({ a: { id: 'champion', rival: 'z' } })).toEqual({ a: { id: 'champion' } });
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
    const miss = { sector: 0, ring: 'single' };

    it('read the variants and the darts of a visit', () => {
      expect(decodeGame(withDarts({ entry: 'double', exit: 'master', help: false, input: 'keypad', visits: 10 })).ok).toBe(true);
      expect(decodeGame(withVisit([dart, miss]))).toMatchObject({ ok: true, value: { rounds: [{ darts: { by: 'a', darts: [dart, miss] } }] } });
    });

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

    it('read the bar rules', () => {
      expect(decodeGame(withBabyfoot({ demi: 'pending', repeatedDemi: true, gamelle: true }))).toMatchObject({
        ok: true,
        value: { rulesSnapshot: { babyfoot: { demi: 'pending', repeatedDemi: true, gamelle: true } } },
      });
    });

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
    const templateWith = (over: Record<string, unknown>) =>
      valueOf(decodeTemplate({ ...stored(over), id: 't', name: 'Uno', createdAt: 0 })).quickButtons;

    it('follow the step of a game stored without them', () => {
      expect(gameWith({ scoreStep: 1 })).toBe(false);
      expect(gameWith({ scoreStep: 100 })).toBe(true);
    });

    it('follow the step of a template stored without them', () => {
      expect(templateWith({ scoreStep: 1 })).toBe(false);
      expect(templateWith({ scoreStep: 10 })).toBe(true);
    });

    it('read null as left out, as for the other optional rules', () => {
      expect(gameWith({ scoreStep: 100, quickButtons: null })).toBe(true);
    });

    it('keep the choice stored, whatever the step', () => {
      expect(gameWith({ scoreStep: 100, quickButtons: false })).toBe(false);
      expect(templateWith({ scoreStep: 1, quickButtons: true })).toBe(true);
    });
  });

  it('refuse rounds out of order and scores for a seat the game does not have', () => {
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 7, scores: { a: 1 } }] }))).toBe('rounds[0].index: not round 1');
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 1, scores: { zz: 1 } }] }))).toBe('rounds[0].scores: names a seat not in the game');
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: 1 }, match: [{ a: 11, zz: 2 }] }] }))).toBe(
      'rounds[0].match[0]: names a seat not in the game'
    );
  });

  it('read a game with no template as null, and refuse one that leaves the template out', () => {
    const { templateId: _left, ...withoutTemplate } = game;

    expect(valueOf(decodeGame({ ...game, templateId: 't1' })).templateId).toBe('t1');
    expect(valueOf(decodeGame({ ...game, templateId: null })).templateId).toBeNull();
    expect(refusal(decodeGame(withoutTemplate))).toBe('templateId: not text');
  });

  it('read a seat or a game field written as null as left out', () => {
    const decoded = valueOf(
      decodeGame({
        ...game,
        firstDealerId: null,
        firstDealerSeat: null,
        participants: [{ id: 'a', guestName: 'Ana', color: 0, members: null }],
        rounds: [],
      })
    );

    expect(decoded).not.toHaveProperty('firstDealerId');
    expect(decoded).not.toHaveProperty('firstDealerSeat');
    expect(decoded.participants).toStrictEqual([{ id: 'a', guestName: 'Ana', color: 0 }]);
  });

  it('refuse a member whose guest name is damaged, whether or not it names a player too', () => {
    const seat = (member: unknown) => decodeGame({ ...game, participants: [{ id: 'a', color: 0, members: [member] }], rounds: [] });

    expect(refusal(seat({ playerId: 'p1', guestName: 3 }))).toBe('participants[0].members[0].guestName: not a name');
    expect(refusal(seat({ guestName: 'Ana', playerId: 7 }))).toBe('participants[0].members[0].playerId: not text');
    expect(refusal(seat({}))).toBe('participants[0].members[0]: names neither a player nor a guest');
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

  it('keep the seats of a team in the shape they were written', () => {
    const team = { id: 'a', color: 0, members: [{ playerId: 'p1' }, { guestName: 'Ben' }], teamName: 'Duo' };

    expect(valueOf(decodeGame({ ...game, participants: [team], rounds: [] })).participants).toStrictEqual([team]);
  });

  describe('the titles of a game', () => {
    const titled = (titles: unknown) => decodeGame({ ...finished, titles });

    it('refuse a title whose id or value is damaged, even one this version does not know', () => {
      expect(refusal(titled({ a: { id: 7 } }))).toBe('titles.a.id: not text');
      expect(refusal(titled({ a: { id: 'fromTheFuture', value: '9' } }))).toBe('titles.a.value: not a number');
      expect(refusal(titled({ a: 'champion' }))).toBe('titles.a: not a record');
      expect(refusal(titled([]))).toBe('titles: not a record');
    });

    it('refuse a game still running that holds them, or the end reason or time of a finished one', () => {
      const running = (over: Record<string, unknown>) => refusal(decodeGame({ ...game, ...over }));

      expect(running({ titles: { a: { id: 'champion' } } })).toBe('titles: not a field this version knows');
      expect(running({ endReason: 'manual' })).toBe('endReason: not a field this version knows');
      expect(running({ endedAt: 2 })).toBe('endedAt: not a field this version knows');
    });

    it('leave out a key of a title no reader takes, keeping the title and the game', () => {
      const decoded = valueOf(titled({ a: { id: 'champion', extra: 1 } }));

      expect(decoded.status === 'finished' && decoded.titles).toStrictEqual({ a: { id: 'champion' } });
    });

    it('keep a title as written, with no key for a value or a rival it does not have', () => {
      const decoded = valueOf(titled({ a: { id: 'champion' } }));

      expect(decoded.status === 'finished' && decoded.titles).toStrictEqual({ a: { id: 'champion' } });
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

  it.each(['10', 0.5, 1e308])('refuse the score %p, not a whole number', (score) => {
    expect(refusal(decodeGame({ ...game, rounds: [{ index: 1, scores: { a: score } }] }))).toBe('rounds[0].scores: not whole numbers by seat');
  });

  it.each(['toString', '__proto__', 'constructor'])('refuse the seat id %s, which every record would answer to', (id) => {
    expect(refusal(decodeGame({ ...game, participants: [{ id, guestName: 'Ana', color: 0 }], rounds: [] }))).toBe(
      'participants[0].id: not a usable id'
    );
  });
});
