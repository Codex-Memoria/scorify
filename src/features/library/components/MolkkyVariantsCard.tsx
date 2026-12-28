import React from 'react';
import type { TemplateDraft, MolkkyVariants } from '@/domain/game/types';
import { VariantChoice } from '@/features/library/components/VariantChoice';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Mölkky game being edited, and how to change it. */
export interface MolkkyVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Mölkky variants: whether three misses in a row put a player out or only back to 0. */
export function MolkkyVariantsCard({ draft, update }: Readonly<MolkkyVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const variants = draft.molkky ?? {};
  return (
    <VariantsCard title={tr.molkky.variantsTitle}>
      <VariantChoice<NonNullable<MolkkyVariants['misses']>>
        label={tr.molkky.misses}
        options={[
          { value: 'out', label: tr.molkky.missesOut },
          { value: 'reset', label: tr.molkky.missesReset },
        ]}
        value={variants.misses ?? 'out'}
        onChange={(misses) => update((d) => ({ molkky: { ...d.molkky, misses } }))}
      />
    </VariantsCard>
  );
}
