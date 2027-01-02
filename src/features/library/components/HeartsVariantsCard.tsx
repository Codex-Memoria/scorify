import React from 'react';
import type { TemplateDraft, HeartsVariants } from '@/domain/game/types';
import { VariantChoice } from '@/features/library/components/VariantChoice';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Dame de pique game being edited, and how to change it. */
export interface HeartsVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Dame de pique variants: how shooting the moon is scored, and the jack of diamonds. */
export function HeartsVariantsCard({ draft, update }: Readonly<HeartsVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const variants = draft.hearts ?? {};
  return (
    <VariantsCard title={tr.hearts.variantsTitle}>
      <VariantChoice<NonNullable<HeartsVariants['moon']>>
        label={tr.hearts.moon}
        options={[
          { value: 'others', label: tr.hearts.moonOthers },
          { value: 'shooter', label: tr.hearts.moonShooter },
        ]}
        value={variants.moon ?? 'others'}
        onChange={(moon) => update((d) => ({ hearts: { ...d.hearts, moon } }))}
      />
      <VariantToggle
        label={tr.hearts.jackVariant}
        value={variants.jackOfDiamonds ?? false}
        onChange={(jackOfDiamonds) => update((d) => ({ hearts: { ...d.hearts, jackOfDiamonds } }))}
      />
    </VariantsCard>
  );
}
