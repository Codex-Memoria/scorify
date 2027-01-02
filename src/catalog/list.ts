import type { CatalogGame } from './types';
import { tenThousand } from './games/10000.game';
import { twoPommesThreePains } from './games/2-pommes-3-pains.game';
import { sixQuiPrend } from './games/6-qui-prend.game';
import { sevenWondersDuel } from './games/7-wonders-duel.game';
import { sevenWonders } from './games/7-wonders.game';
import { aventuriersDuRail } from './games/aventuriers-du-rail.game';
import { azul } from './games/azul.game';
import { belote } from './games/belote.game';
import { briscola } from './games/briscola.game';
import { burraco } from './games/burraco.game';
import { cabanga } from './games/cabanga.game';
import { canasta } from './games/canasta.game';
import { carcassonne } from './games/carcassonne.game';
import { cascadia } from './games/cascadia.game';
import { cartographers } from './games/cartographers.game';
import { catan } from './games/catan.game';
import { chateauCombo } from './games/chateau-combo.game';
import { chinchon } from './games/chinchon.game';
import { codenames } from './games/codenames.game';
import { coinche } from './games/coinche.game';
import { crackList } from './games/crack-list.game';
import { dameDePique } from './games/dame-de-pique.game';
import { dekal } from './games/dekal.game';
import { dixit } from './games/dixit.game';
import { dominion } from './games/dominion.game';
import { doppelkopf } from './games/doppelkopf.game';
import { duckAndCover } from './games/duck-and-cover.game';
import { everdell } from './games/everdell.game';
import { flip7 } from './games/flip-7.game';
import { gwent } from './games/gwent.game';
import { harmonies } from './games/harmonies.game';
import { jungo } from './games/jungo.game';
import { kingdomino } from './games/kingdomino.game';
import { klaverjas } from './games/klaverjas.game';
import { leBaron } from './games/le-baron.game';
import { lesCinqRois } from './games/les-cinq-rois.game';
import { levelEight } from './games/level-8.game';
import { ligretto } from './games/ligretto.game';
import { loveLetter } from './games/love-letter.game';
import { mauditMotDit } from './games/maudit-mot-dit.game';
import { kems } from './games/kems.game';
import { manille } from './games/manille.game';
import { milleBornes } from './games/mille-bornes.game';
import { milleSabords } from './games/mille-sabords.game';
import { mito } from './games/mito.game';
import { moustache } from './games/moustache.game';
import { moutonMouton } from './games/mouton-mouton.game';
import { odin } from './games/odin.game';
import { papayoo } from './games/papayoo.game';
import { piliPili } from './games/pili-pili.game';
import { presages } from './games/presages.game';
import { punto } from './games/punto.game';
import { babyfoot } from './games/babyfoot.game';
import { darts } from './games/darts.game';
import { molkky } from './games/molkky.game';
import { palet } from './games/palet.game';
import { petanque } from './games/petanque.game';
import { pingPong } from './games/ping-pong.game';
import { qwirkle } from './games/qwirkle.game';
import { qwixx } from './games/qwixx.game';
import { rami } from './games/rami.game';
import { rummikub } from './games/rummikub.game';
import { scopa } from './games/scopa.game';
import { scrabble } from './games/scrabble.game';
import { skat } from './games/skat.game';
import { skullKing } from './games/skull-king.game';
import { skyjo } from './games/skyjo.game';
import { smileLife } from './games/smile-life.game';
import { speedBac } from './games/speed-bac.game';
import { splendor } from './games/splendor.game';
import { sueca } from './games/sueca.game';
import { tarot } from './games/tarot.game';
import { terraformingMars } from './games/terraforming-mars.game';
import { timesUp } from './games/time-s-up.game';
import { mexicanTrain } from './games/train-mexicain.game';
import { triominos } from './games/triominos.game';
import { uno } from './games/uno.game';
import { unoFlip } from './games/uno-flip.game';
import { unoNoMercy } from './games/uno-no-mercy.game';
import { welcomeTo } from './games/welcome-to.game';
import { wingspan } from './games/wingspan.game';
import { yams } from './games/yams.game';

/**
 * Every catalogue game, in display order: grouped in the order of CATALOG_CATEGORIES (a test checks
 * it), curated within each group. Add a new *.game.ts file to its category's group.
 */
const GAMES = [
  skyjo,
  tarot,
  belote,
  coinche,
  milleBornes,
  manille,
  rami,
  canasta,
  burraco,
  scopa,
  chinchon,
  skat,
  doppelkopf,
  klaverjas,
  briscola,
  sueca,
  kems,
  uno,
  unoFlip,
  unoNoMercy,
  sixQuiPrend,
  papayoo,
  skullKing,
  flip7,
  dameDePique,
  loveLetter,
  chateauCombo,
  smileLife,
  ligretto,
  odin,
  cabanga,
  punto,
  mito,
  levelEight,
  gwent,
  dekal,
  lesCinqRois,
  jungo,
  piliPili,
  duckAndCover,
  moustache,
  leBaron,
  presages,
  milleSabords,
  yams,
  tenThousand,
  qwixx,
  catan,
  carcassonne,
  aventuriersDuRail,
  splendor,
  azul,
  sevenWonders,
  kingdomino,
  wingspan,
  scrabble,
  qwirkle,
  rummikub,
  triominos,
  dominion,
  welcomeTo,
  cartographers,
  sevenWondersDuel,
  harmonies,
  cascadia,
  everdell,
  terraformingMars,
  mexicanTrain,
  dixit,
  timesUp,
  codenames,
  crackList,
  speedBac,
  mauditMotDit,
  twoPommesThreePains,
  moutonMouton,
  petanque,
  palet,
  babyfoot,
  pingPong,
  molkky,
  darts,
] as const;

/** The id of a catalogue game; guides in other languages are keyed by it, so none can be missing. */
export type CatalogId = (typeof GAMES)[number]['id'];

/** Every catalogue game in display order, widened to `CatalogGame`; the disabled ones are included. */
export const CATALOG: readonly CatalogGame[] = GAMES;

/**
 * Games kept but hidden from the catalogue until they are tested at a table; one offered before that is
 * `unconfirmed` instead (decision 0043). A template already added from one keeps its guide and scoring help;
 * delete an id here to bring the game back.
 */
const DISABLED_GAMES: ReadonlySet<CatalogId> = new Set<CatalogId>([
  // cards
  'chateau-combo',
  'flip-7',
  'gwent',
  'jungo',
  'kems',
  'le-baron',
  'les-cinq-rois',
  'level-8',
  'ligretto',
  'love-letter',
  'mito',
  'moustache',
  'odin',
  'pili-pili',
  'presages',
  'skull-king',
  'smile-life',
  // board
  'cartographers',
  'catan',
  'qwirkle',
  'train-mexicain',
  // party
  '2-pommes-3-pains',
  'crack-list',
  'dixit',
  'maudit-mot-dit',
  'mouton-mouton',
  'speed-bac',
]);

/** The games the catalogue shows: every one but the disabled. */
export const OFFERED_GAMES: readonly CatalogGame[] = CATALOG.filter((game) => !DISABLED_GAMES.has(game.id));
