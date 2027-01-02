import React from 'react';
import { resolveVariants } from '@/domain/rulesets/belote/belote';
import type { TemplateDraft } from '@/domain/game/types';
import { FailedVariantsFields } from '@/features/library/components/FailedVariantsFields';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Belote game being edited, and how to change it. */
export interface BeloteVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Belote variants: where a failed taker's announcements and belote go, who takes them on a capot, and rounding. */
export function BeloteVariantsCard({ draft, update }: Readonly<BeloteVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const variants = draft.belote ?? {};
  return (
    <VariantsCard title={tr.coincheVariants.beloteTitle}>
      <FailedVariantsFields value={variants} onChange={(patch) => update((d) => ({ belote: { ...d.belote, ...patch } }))} />
      <VariantToggle
        label={tr.coincheVariants.roundToTen}
        value={resolveVariants(variants).roundToTen}
        onChange={(roundToTen) => update((d) => ({ belote: { ...d.belote, roundToTen } }))}
      />
      <VariantToggle
        label={tr.coincheVariants.capotTakesAnnouncements}
        value={resolveVariants(variants).winnerTakesAnnouncements}
        onChange={(winnerTakesAnnouncements) => update((d) => ({ belote: { ...d.belote, winnerTakesAnnouncements } }))}
      />
    </VariantsCard>
  );
}
