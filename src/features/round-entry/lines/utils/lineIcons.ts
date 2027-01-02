import type { LucideIcon } from 'lucide-react-native';
import {
  Award,
  Bird,
  Castle,
  CircleMinus,
  Coins,
  Crown,
  Dices,
  Droplets,
  Egg,
  Fence,
  Flag,
  FlaskConical,
  Flower2,
  Footprints,
  Grid3x3,
  House,
  KeyRound,
  Landmark,
  LayoutGrid,
  Leaf,
  Map as TownPlan,
  Mountain,
  PartyPopper,
  Pickaxe,
  Pyramid,
  Skull,
  Sprout,
  Star,
  Swords,
  Target,
  TreePine,
  Trees,
  Trophy,
  Waves,
  Wheat,
  Zap,
} from 'lucide-react-native';
import type { SheetLineKey } from '@/domain/game/sheetLines';
import { isSheetLineKey } from '@/domain/game/sheetLines';
import { BearHead, ElkHead, FoxHead, HareHead, SalmonLeap, SoaringHawk } from '@/ui/icons/animalIcons';
import { Amphora, GuildBanner, SenateSeats, SteppedTemple } from '@/ui/icons/antiquityIcons';
import { CardFan, CrystalCube, PointToken, ProgressToken, StarCard, TokenStack, TuckedCard } from '@/ui/icons/boardGameIcons';
import { Acorn, FullSack, GreeneryTile, SproutingPlanet } from '@/ui/icons/natureIcons';
import type { TokenArt } from '@/ui/icons/splendorTokens';
import { DIAMOND, EMERALD, NOBLE, ONYX, RUBY, SAPPHIRE } from '@/ui/icons/splendorTokens';
import { Cottage, DomedCity, PoolLadder, RefusedPermit, SiteWorker, TwinHouses } from '@/ui/icons/townIcons';

/** A line's pictogram and the palette colour behind it: library or own drawings, never a publisher's artwork. */
interface LineIconLook {
  readonly icon: LucideIcon;
  readonly color: number;
}

/** The look of a line that stands for a piece of its game: the piece in its own colours, whatever the theme. */
interface LineTokenLook {
  readonly token: TokenArt;
}

/** How a line is drawn. */
export type LineLook = LineIconLook | LineTokenLook;

/** The look of a line the player wrote. */
const OWN_LINE: LineIconLook = { icon: Star, color: 0 };

/** One look for every line the dictionaries name. */
const LINE_ICONS: Readonly<Record<SheetLineKey, LineLook>> = {
  animals: { icon: HareHead, color: 2 },
  awards: { icon: Award, color: 5 },
  bears: { icon: BearHead, color: 9 },
  birds: { icon: Bird, color: 7 },
  bisHouses: { icon: TwinHouses, color: 6 },
  blackCards: { token: ONYX },
  blueCards: { token: SAPPHIRE },
  blueRow: { icon: Dices, color: 7 },
  bonusCards: { icon: StarCard, color: 6 },
  buildings: { icon: House, color: 4 },
  cachedFood: { icon: Acorn, color: 2 },
  cards: { icon: CardFan, color: 0 },
  centredCastle: { icon: Castle, color: 2 },
  cities: { icon: DomedCity, color: 9 },
  cityPlans: { icon: TownPlan, color: 1 },
  civic: { icon: Landmark, color: 7 },
  coins: { icon: Coins, color: 2 },
  commercial: { icon: Amphora, color: 5 },
  curseCards: { icon: Skull, color: 3 },
  divinities: { icon: Zap, color: 1 },
  duchyCards: { icon: Castle, color: 1 },
  eggs: { icon: Egg, color: 5 },
  elk: { icon: ElkHead, color: 2 },
  estateCards: { icon: Cottage, color: 8 },
  estates: { icon: Fence, color: 8 },
  events: { icon: PartyPopper, color: 5 },
  fields: { icon: Wheat, color: 5 },
  forests: { icon: Trees, color: 8 },
  foxes: { icon: FoxHead, color: 4 },
  fullKingdom: { icon: Grid3x3, color: 2 },
  grandTemples: { icon: SteppedTemple, color: 3 },
  greenCards: { token: EMERALD },
  greenRow: { icon: Dices, color: 8 },
  greeneries: { icon: GreeneryTile, color: 8 },
  guilds: { icon: GuildBanner, color: 3 },
  hawks: { icon: SoaringHawk, color: 0 },
  journey: { icon: Footprints, color: 9 },
  keys: { icon: KeyRound, color: 4 },
  lakes: { icon: Waves, color: 7 },
  meadows: { icon: Sprout, color: 8 },
  milestones: { icon: Flag, color: 1 },
  military: { icon: Swords, color: 4 },
  mines: { icon: Pickaxe, color: 3 },
  mountains: { icon: Mountain, color: 9 },
  natureTokens: { icon: Leaf, color: 8 },
  nobles: { token: NOBLE },
  otherVictoryCards: { icon: Trophy, color: 5 },
  parks: { icon: Flower2, color: 8 },
  penalties: { icon: CircleMinus, color: 4 },
  permitRefusals: { icon: RefusedPermit, color: 4 },
  pointTokens: { icon: PointToken, color: 1 },
  pools: { icon: PoolLadder, color: 1 },
  prairies: { icon: Sprout, color: 5 },
  progressTokens: { icon: ProgressToken, color: 8 },
  prosperity: { icon: FullSack, color: 3 },
  provinceCards: { icon: Crown, color: 7 },
  redCards: { token: RUBY },
  redRow: { icon: Dices, color: 4 },
  rivers: { icon: Waves, color: 7 },
  roundGoals: { icon: Target, color: 6 },
  salmon: { icon: SalmonLeap, color: 6 },
  sanctuaries: { icon: TokenStack, color: 9 },
  science: { icon: FlaskConical, color: 8 },
  senate: { icon: SenateSeats, color: 9 },
  swamps: { icon: Droplets, color: 9 },
  tableauCards: { icon: LayoutGrid, color: 7 },
  tempAgencies: { icon: SiteWorker, color: 2 },
  terraformRating: { icon: SproutingPlanet, color: 7 },
  treasury: { icon: Coins, color: 2 },
  trees: { icon: TreePine, color: 8 },
  tuckedCards: { icon: TuckedCard, color: 1 },
  water: { icon: Waves, color: 7 },
  wetlands: { icon: Droplets, color: 1 },
  wheatFields: { icon: Wheat, color: 5 },
  whispers: { icon: CrystalCube, color: 3 },
  whiteCards: { token: DIAMOND },
  wonder: { icon: Pyramid, color: 0 },
  wonders: { icon: Pyramid, color: 0 },
  woods: { icon: Trees, color: 1 },
  yellowRow: { icon: Dices, color: 5 },
};

/** The look of line `id`, a star for a line the player wrote. */
export function lineLookOf(id: string): LineLook {
  return isSheetLineKey(id) ? LINE_ICONS[id] : OWN_LINE;
}
