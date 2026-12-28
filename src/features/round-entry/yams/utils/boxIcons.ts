import type { LucideIcon } from 'lucide-react-native';
import { Clover, Crown, House, LayoutGrid, Signal, SignalHigh } from 'lucide-react-native';
import type { YamsBox } from '@/domain/game/types';
import { TripleDice } from '@/ui/icons/boardGameIcons';

/** The pictogram of each lower box; an upper box shows the die of its face. */
export const LOWER_BOX_ICONS: Readonly<Partial<Record<YamsBox, LucideIcon>>> = {
  threeKind: TripleDice,
  fourKind: LayoutGrid,
  fullHouse: House,
  smallStraight: SignalHigh,
  largeStraight: Signal,
  yams: Crown,
  chance: Clover,
};
