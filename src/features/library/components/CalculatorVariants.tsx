import React from 'react';
import type { Calculator, TemplateDraft } from '@/domain/game/types';
import { BabyfootVariantsCard } from '@/features/library/components/BabyfootVariantsCard';
import { BeloteVariantsCard } from '@/features/library/components/BeloteVariantsCard';
import { CoincheVariantsCard } from '@/features/library/components/CoincheVariantsCard';
import { DoppelkopfVariantsCard } from '@/features/library/components/DoppelkopfVariantsCard';
import { HeartsVariantsCard } from '@/features/library/components/HeartsVariantsCard';
import { KlaverjasVariantsCard } from '@/features/library/components/KlaverjasVariantsCard';
import { ManilleVariantsCard } from '@/features/library/components/ManilleVariantsCard';
import { MolkkyVariantsCard } from '@/features/library/components/MolkkyVariantsCard';
import { SkatVariantsCard } from '@/features/library/components/SkatVariantsCard';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';

/** The game being edited, and how to change it. */
export interface CalculatorVariantsProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

type VariantsCardComponent = (props: Readonly<CalculatorVariantsProps>) => React.JSX.Element;

/** The calculators that have scoring variants to choose. */
const VARIANTS_CARDS: Partial<Record<Calculator, VariantsCardComponent>> = {
  babyfoot: BabyfootVariantsCard,
  belote: BeloteVariantsCard,
  coinche: CoincheVariantsCard,
  doppelkopf: DoppelkopfVariantsCard,
  hearts: HeartsVariantsCard,
  klaverjas: KlaverjasVariantsCard,
  manille: ManilleVariantsCard,
  molkky: MolkkyVariantsCard,
  skat: SkatVariantsCard,
};

/** The variants card of the game's calculator; nothing for free entry or a calculator without variants. */
export function CalculatorVariants({ draft, update }: Readonly<CalculatorVariantsProps>): React.JSX.Element | null {
  const Variants = draft.calculator && VARIANTS_CARDS[draft.calculator];
  if (!Variants) return null;
  return <Variants draft={draft} update={update} />;
}
