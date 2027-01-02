import type { CatalogId } from '@/catalog/list';
import type { SheetLineKey } from '@/domain/game/sheetLines';
import { isSheetLineKey } from '@/domain/game/sheetLines';
import {
  BLUE_CARD,
  CONFLICT_TRACK,
  DIVINITY_CARD,
  DUEL_COINS,
  GREEN_CARD,
  PROGRESS_TOKEN,
  PURPLE_CARD,
  RED_CARD,
  SENATE_BOARD,
  TEMPLE_CARD,
  TREASURY_COINS,
  WONDER_BOARD,
  WONDER_CARD,
  YELLOW_CARD,
} from '@/ui/icons/pieces/antiquity';
import {
  BEAR,
  ELK,
  FOREST_HABITAT,
  FOX,
  HAWK,
  MOUNTAIN_HABITAT,
  NATURE_TOKEN,
  PRAIRIE_HABITAT,
  RIVER_HABITAT,
  SALMON,
  WETLAND_HABITAT,
} from '@/ui/icons/pieces/cascadia';
import { KEYS, TABLEAU } from '@/ui/icons/pieces/chateauCombo';
import { CURSE_CARD, DUCHY_CARD, ESTATE_CARD, GARDEN_CARD, PROVINCE_CARD } from '@/ui/icons/pieces/dominion';
import { CRITTER_CARD, EVENT_TILE, JOURNEY_TILE, POINT_TOKENS, PROSPERITY_CARD } from '@/ui/icons/pieces/everdell';
import {
  ANIMAL_CARD,
  BUILDING_PILE,
  FIELD_TOKENS,
  MOUNTAIN_PILE,
  SANCTUARY_TILE,
  TREE_PILE,
  WATER_TOKENS,
  WHISPER_CUBE,
} from '@/ui/icons/pieces/harmonies';
import { CASTLE, FULL_KINGDOM, LAKE, MEADOW, MINE, SWAMP, WHEAT_FIELD, WOODS } from '@/ui/icons/pieces/kingdomino';
import { BLUE_DIE, GREEN_DIE, PENALTY_BOXES, RED_DIE, YELLOW_DIE } from '@/ui/icons/pieces/qwixx';
import { DIAMOND, EMERALD, NOBLE, ONYX, RUBY, SAPPHIRE } from '@/ui/icons/pieces/splendor';
import { AWARD, CITY_TILE, GREENERY_TILE, MILESTONE, PROJECT_CARD, TERRAFORM_RATING } from '@/ui/icons/pieces/terraformingMars';
import { BIS_CARD, CITY_PLAN, HOUSING_CARD, PARK_CARD, POOL_CARD, REFUSED_CARD, TEMP_AGENCY_CARD } from '@/ui/icons/pieces/welcome';
import { BIRD_CARD, BONUS_CARD, EGGS, FOOD_TOKENS, GOAL_BOARD, TUCKED_CARD } from '@/ui/icons/pieces/wingspan';
import { STAR_TILE } from '@/ui/icons/pieces/ownLine';
import type { PieceArt } from '@/ui/icons/pieces/piece';

/** The piece each line the dictionaries name stands for, as it lies on the table. */
const LINE_PIECES: Readonly<Record<SheetLineKey, PieceArt>> = {
  animals: ANIMAL_CARD,
  awards: AWARD,
  bears: BEAR,
  birds: BIRD_CARD,
  bisHouses: BIS_CARD,
  blackCards: ONYX,
  blueCards: SAPPHIRE,
  blueRow: BLUE_DIE,
  bonusCards: BONUS_CARD,
  buildings: BUILDING_PILE,
  cachedFood: FOOD_TOKENS,
  cards: CRITTER_CARD,
  centredCastle: CASTLE,
  cities: CITY_TILE,
  cityPlans: CITY_PLAN,
  civic: BLUE_CARD,
  coins: DUEL_COINS,
  commercial: YELLOW_CARD,
  curseCards: CURSE_CARD,
  divinities: DIVINITY_CARD,
  duchyCards: DUCHY_CARD,
  eggs: EGGS,
  elk: ELK,
  estateCards: ESTATE_CARD,
  estates: HOUSING_CARD,
  events: EVENT_TILE,
  fields: FIELD_TOKENS,
  forests: FOREST_HABITAT,
  foxes: FOX,
  fullKingdom: FULL_KINGDOM,
  grandTemples: TEMPLE_CARD,
  greenCards: EMERALD,
  greenRow: GREEN_DIE,
  greeneries: GREENERY_TILE,
  guilds: PURPLE_CARD,
  hawks: HAWK,
  journey: JOURNEY_TILE,
  keys: KEYS,
  lakes: LAKE,
  meadows: MEADOW,
  milestones: MILESTONE,
  military: RED_CARD,
  mines: MINE,
  mountains: MOUNTAIN_HABITAT,
  natureTokens: NATURE_TOKEN,
  nobles: NOBLE,
  otherVictoryCards: GARDEN_CARD,
  parks: PARK_CARD,
  penalties: PENALTY_BOXES,
  permitRefusals: REFUSED_CARD,
  pointTokens: POINT_TOKENS,
  pools: POOL_CARD,
  prairies: PRAIRIE_HABITAT,
  progressTokens: PROGRESS_TOKEN,
  prosperity: PROSPERITY_CARD,
  provinceCards: PROVINCE_CARD,
  redCards: RUBY,
  redRow: RED_DIE,
  rivers: RIVER_HABITAT,
  roundGoals: GOAL_BOARD,
  salmon: SALMON,
  sanctuaries: SANCTUARY_TILE,
  science: GREEN_CARD,
  senate: SENATE_BOARD,
  swamps: SWAMP,
  tableauCards: TABLEAU,
  tempAgencies: TEMP_AGENCY_CARD,
  terraformRating: TERRAFORM_RATING,
  treasury: TREASURY_COINS,
  trees: TREE_PILE,
  tuckedCards: TUCKED_CARD,
  water: WATER_TOKENS,
  wetlands: WETLAND_HABITAT,
  wheatFields: WHEAT_FIELD,
  whispers: WHISPER_CUBE,
  whiteCards: DIAMOND,
  wonder: WONDER_BOARD,
  wonders: WONDER_CARD,
  woods: WOODS,
  yellowRow: YELLOW_DIE,
};

/** The pieces of a game whose lines bear the names of another's. */
const OWN_PIECES: ReadonlyMap<string, Readonly<Partial<Record<SheetLineKey, PieceArt>>>> = new Map<
  CatalogId,
  Readonly<Partial<Record<SheetLineKey, PieceArt>>>
>([
  ['7-wonders-duel', { military: CONFLICT_TRACK }],
  ['harmonies', { mountains: MOUNTAIN_PILE }],
  ['terraforming-mars', { cards: PROJECT_CARD }],
]);

/** The piece line `id` stands for in the catalogue game `catalogId`, a star for a line the player wrote. */
export function linePiece(id: string, catalogId: string | undefined): PieceArt {
  if (!isSheetLineKey(id)) return STAR_TILE;

  return OWN_PIECES.get(catalogId ?? '')?.[id] ?? LINE_PIECES[id];
}
