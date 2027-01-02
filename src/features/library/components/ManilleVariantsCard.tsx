import React from 'react';
import type { TemplateDraft } from '@/domain/game/types';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Manille game being edited, and how to change it. */
export interface ManilleVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Manille variants: contre and surcontre. */
export function ManilleVariantsCard({ draft, update }: Readonly<ManilleVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <VariantsCard title={tr.cardVariants.manille}>
      <VariantToggle
        label={tr.cardVariants.kontra}
        value={draft.manille?.contre ?? false}
        onChange={(contre) => update((d) => ({ manille: { ...d.manille, contre } }))}
      />
    </VariantsCard>
  );
}
