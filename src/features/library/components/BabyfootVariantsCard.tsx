import React from 'react';
import type { TemplateDraft } from '@/domain/game/types';
import type { DemiRule } from '@/domain/rulesets/match/babyfoot';
import { babyfootRulesOf } from '@/domain/rulesets/match/babyfoot';
import { VariantChoice } from '@/features/library/components/VariantChoice';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The baby-foot game being edited, and how to change it. */
export interface BabyfootVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Baby-foot bar rules a game starts with: what a demi is worth, repeated demis and the gamelle. */
export function BabyfootVariantsCard({ draft, update }: Readonly<BabyfootVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const variants = draft.babyfoot ?? {};
  const { demi, repeatedDemiToOpponent, gamelle } = babyfootRulesOf(variants);
  return (
    <VariantsCard title={tr.barRules.variantsTitle}>
      <VariantChoice<DemiRule>
        label={tr.barRules.demiTitle}
        options={[
          { value: 'goal', label: tr.barRules.demiChoices.goal },
          { value: 'pending', label: tr.barRules.demiChoices.pending },
          { value: 'penalized', label: tr.barRules.demiChoices.penalized },
        ]}
        value={demi}
        onChange={(next) => update((d) => ({ babyfoot: { ...d.babyfoot, demi: next } }))}
      />
      {demi === 'pending' ? (
        <VariantToggle
          label={tr.barRules.repeatedDemi}
          value={repeatedDemiToOpponent}
          onChange={(repeatedDemi) => update((d) => ({ babyfoot: { ...d.babyfoot, repeatedDemi } }))}
        />
      ) : null}
      <VariantToggle
        label={tr.barRules.gamelle}
        value={gamelle}
        onChange={(next) => update((d) => ({ babyfoot: { ...d.babyfoot, gamelle: next } }))}
      />
    </VariantsCard>
  );
}
