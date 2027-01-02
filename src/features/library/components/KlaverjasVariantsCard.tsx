import React from 'react';
import type { TemplateDraft } from '@/domain/game/types';
import { VariantChoice } from '@/features/library/components/VariantChoice';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Klaverjas game being edited, and how to change it. */
export interface KlaverjasVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Klaverjas variants: what four jacks are worth, what a kraak multiplies, and a pit by the defence. */
export function KlaverjasVariantsCard({ draft, update }: Readonly<KlaverjasVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const { fourJacks = 100, kraakMultipliesRoem = true, defensePit = false } = draft.klaverjas ?? {};
  return (
    <VariantsCard title={tr.cardVariants.klaverjas}>
      <VariantChoice<'100' | '200'>
        label={tr.cardVariants.fourJacks}
        options={[
          { value: '100', label: tr.format.score(100) },
          { value: '200', label: tr.format.score(200) },
        ]}
        value={fourJacks === 200 ? '200' : '100'}
        onChange={(points) => update((d) => ({ klaverjas: { ...d.klaverjas, fourJacks: points === '200' ? 200 : 100 } }))}
      />
      <VariantToggle
        label={tr.cardVariants.kraakMultipliesRoem}
        value={kraakMultipliesRoem}
        onChange={(next) => update((d) => ({ klaverjas: { ...d.klaverjas, kraakMultipliesRoem: next } }))}
      />
      <VariantToggle
        label={tr.cardVariants.defensePit}
        value={defensePit}
        onChange={(next) => update((d) => ({ klaverjas: { ...d.klaverjas, defensePit: next } }))}
      />
    </VariantsCard>
  );
}
