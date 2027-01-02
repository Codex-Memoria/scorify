import React from 'react';
import type { TemplateDraft } from '@/domain/game/types';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Doppelkopf game being edited, and how to change it. */
export interface DoppelkopfVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Doppelkopf variants: the deals of a Bock round, counted twice. */
export function DoppelkopfVariantsCard({ draft, update }: Readonly<DoppelkopfVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <VariantsCard title={tr.cardVariants.doppelkopf}>
      <VariantToggle
        label={tr.cardVariants.bock}
        value={draft.doppelkopf?.bock ?? false}
        onChange={(bock) => update((d) => ({ doppelkopf: { ...d.doppelkopf, bock } }))}
      />
    </VariantsCard>
  );
}
