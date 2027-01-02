import React from 'react';
import type { TemplateDraft } from '@/domain/game/types';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Skat game being edited, and how to change it. */
export interface SkatVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Skat variants: doubling a game, and the tournament count. */
export function SkatVariantsCard({ draft, update }: Readonly<SkatVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const { kontra = false, tournament = false } = draft.skat ?? {};
  return (
    <VariantsCard title={tr.cardVariants.skat}>
      <VariantToggle label={tr.cardVariants.kontra} value={kontra} onChange={(next) => update((d) => ({ skat: { ...d.skat, kontra: next } }))} />
      <VariantToggle
        label={tr.cardVariants.tournament}
        value={tournament}
        onChange={(next) => update((d) => ({ skat: { ...d.skat, tournament: next } }))}
      />
    </VariantsCard>
  );
}
