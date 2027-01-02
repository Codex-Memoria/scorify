import {
  at,
  decodeStored,
  field,
  keyOf,
  oneOf,
  optional,
  readBoolean,
  readKey,
  readList,
  readName,
  readNumber,
  readPositive,
  readWhole,
  recordOf,
  Refused,
} from './reader';
import type { Decoded, Fields } from './reader';
import { applicableRules } from '@/domain/game/applicableRules';
import { CALCULATORS } from '@/domain/game/calculators';
import { isPlayableRange, MAX_PLAYERS } from '@/domain/game/playerRange';
import { hasQuickButtonsByDefault } from '@/domain/game/scoring';
import { isSheetLineKey, MAX_SHEET_BOXES, sheetBoxes } from '@/domain/game/sheetLines';
import type {
  BabyfootVariants,
  BeloteVariants,
  CoincheVariants,
  DartsVariants,
  DoppelkopfVariants,
  HeartsVariants,
  KlaverjasVariants,
  ManilleVariants,
  MolkkyVariants,
  Rules,
  SheetLine,
  SkatVariants,
} from '@/domain/game/types';

/** Reads back the rules quick games start from (QuickRulesService), or the refusal. */
export const decodeQuickRules = (raw: string): Decoded<Rules> => decodeStored(raw, 'Quick game rules', rulesOf);

/** The rules held by a saved record, a game or a template. Throws `Refused` when a field cannot be played. */
export const rulesOf = (v: unknown): Rules => recordOf(v, rulesIn);

/**
 * Rules the app can play, among the fields of `r`, which a saved game shares: the bounds the editor
 * and the catalogue keep to, so a file cannot set up a game no screen handles. Left out,
 * `quickButtons` follows the step (hasQuickButtonsByDefault). A field its calculator never reads is
 * read, then left out (applicableRules), never refused: older records keep opening (decision 0034).
 */
export function rulesIn(r: Fields): Rules {
  const scoreStep = field(r, 'scoreStep', readWhole(1));
  const rules: Rules = {
    winCondition: field(r, 'winCondition', oneOf('highest', 'lowest')),
    ...optional(r, 'targetScore', readPositive),
    ...optional(r, 'onTarget', oneOf('immediate', 'finishRound', 'oneMoreRound')),
    ...optional(r, 'maxRounds', readWhole(1)),
    ...optional(r, 'roundTotal', readNumber),
    ...optional(r, 'teamPlay', readBoolean),
    ...optional(r, 'teamCount', readWhole(2, MAX_PLAYERS)),
    ...optional(r, 'calculator', keyOf(CALCULATORS)),
    ...optional(r, 'belote', beloteVariantsOf),
    ...optional(r, 'coinche', coincheVariantsOf),
    ...optional(r, 'hearts', heartsVariantsOf),
    ...optional(r, 'manille', manilleVariantsOf),
    ...optional(r, 'klaverjas', klaverjasVariantsOf),
    ...optional(r, 'skat', skatVariantsOf),
    ...optional(r, 'doppelkopf', doppelkopfVariantsOf),
    ...optional(r, 'molkky', molkkyVariantsOf),
    ...optional(r, 'darts', dartsVariantsOf),
    ...optional(r, 'babyfoot', babyfootVariantsOf),
    ...optional(r, 'rotatingDealer', readBoolean),
    ...optional(r, 'finalScoring', readBoolean),
    ...optional(r, 'sheetLines', sheetLinesOf),
    allowNegative: field(r, 'allowNegative', readBoolean),
    ...optional(r, 'floorAtZero', readBoolean),
    scoreStep,
    quickButtons: optional(r, 'quickButtons', readBoolean).quickButtons ?? hasQuickButtonsByDefault(scoreStep),
    minPlayers: field(r, 'minPlayers', readNumber),
    maxPlayers: field(r, 'maxPlayers', readNumber),
  };
  if (!isPlayableRange(rules)) throw new Refused(`seats ${rules.minPlayers} to ${rules.maxPlayers} cannot be played`);
  return applicableRules(rules);
}

const beloteVariantsOf = (v: unknown): BeloteVariants => recordOf(v, beloteVariantsIn);

/** The Belote variants among the fields of `b`, which Coinche shares. */
function beloteVariantsIn(b: Fields): BeloteVariants {
  return {
    ...optional(b, 'failedAnnouncements', oneOf('defense', 'kept', 'lost')),
    ...optional(b, 'failedBelote', oneOf('holder', 'defense')),
    ...optional(b, 'roundToTen', readBoolean),
    ...optional(b, 'winnerTakesAnnouncements', readBoolean),
  };
}

function coincheVariantsOf(v: unknown): CoincheVariants {
  return recordOf(v, (c) => ({
    ...beloteVariantsIn(c),
    ...optional(c, 'madeScore', oneOf('bidPlusPoints', 'bidOnly')),
    ...optional(c, 'capotScore', oneOf('bidPlusPoints', 'bidOnly', 'capotPlusBid')),
    ...optional(c, 'coinchedScore', oneOf('made', 'failedBase')),
    ...optional(c, 'mustBeatDefense', readBoolean),
    ...optional(c, 'failedBase', oneOf(160, 162)),
    ...optional(c, 'multiplies', oneOf('all', 'bid')),
    ...optional(c, 'beloteHelpsBid', readBoolean),
    ...optional(c, 'multipliesAnnouncements', readBoolean),
    ...optional(c, 'defenseKeepsPoints', readBoolean),
  }));
}

const heartsVariantsOf = (v: unknown): HeartsVariants =>
  recordOf(v, (h) => ({ ...optional(h, 'moon', oneOf('others', 'shooter')), ...optional(h, 'jackOfDiamonds', readBoolean) }));

const manilleVariantsOf = (v: unknown): ManilleVariants => recordOf(v, (m) => optional(m, 'contre', readBoolean));
const doppelkopfVariantsOf = (v: unknown): DoppelkopfVariants => recordOf(v, (d) => optional(d, 'bock', readBoolean));
const molkkyVariantsOf = (v: unknown): MolkkyVariants => recordOf(v, (m) => optional(m, 'misses', oneOf('out', 'reset')));

const klaverjasVariantsOf = (v: unknown): KlaverjasVariants =>
  recordOf(v, (k) => ({
    ...optional(k, 'fourJacks', oneOf(100, 200)),
    ...optional(k, 'kraakMultipliesRoem', readBoolean),
    ...optional(k, 'defensePit', readBoolean),
  }));

const skatVariantsOf = (v: unknown): SkatVariants =>
  recordOf(v, (s) => ({ ...optional(s, 'kontra', readBoolean), ...optional(s, 'tournament', readBoolean) }));

const babyfootVariantsOf = (v: unknown): BabyfootVariants =>
  recordOf(v, (b) => ({
    ...optional(b, 'demi', oneOf('goal', 'pending', 'penalized')),
    ...optional(b, 'repeatedDemi', readBoolean),
    ...optional(b, 'gamelle', readBoolean),
  }));

function dartsVariantsOf(v: unknown): DartsVariants {
  return recordOf(v, (d) => ({
    ...optional(d, 'entry', oneOf('straight', 'double')),
    ...optional(d, 'exit', oneOf('straight', 'double', 'master')),
    ...optional(d, 'help', readBoolean),
    ...optional(d, 'input', oneOf('board', 'keypad')),
    ...optional(d, 'visits', readWhole(1)),
  }));
}

function sheetLinesOf(v: unknown): SheetLine[] {
  const lines = readList(v).map((line, i) => at(i, () => sheetLineOf(line)));
  const boxes = sheetBoxes(lines);
  if (boxes.length > MAX_SHEET_BOXES) throw new Refused(`more than ${MAX_SHEET_BOXES} boxes`);
  if (new Set(boxes.map((box) => box.id)).size !== boxes.length) throw new Refused('two lines share an id');
  return lines;
}

function sheetLineOf(v: unknown): SheetLine {
  return recordOf(v, (l) => {
    const line = {
      id: field(l, 'id', (id) => readName(readKey(id))),
      ...optional(l, 'name', readName),
      ...optional(l, 'subtracts', readBoolean),
      // Bounded before the boxes are counted out: a forged number must not size a list.
      ...optional(l, 'boxes', readWhole(1, MAX_SHEET_BOXES)),
      ...optional(l, 'pointsEach', readWhole(1)),
    };
    if (line.name === undefined && !isSheetLineKey(line.id)) throw new Refused('neither a named line nor a known one', 'id');
    return line;
  });
}
