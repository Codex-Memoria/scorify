import React from 'react';
import { resolveVariants } from '@/domain/rulesets/belote/belote';
import type { CoincheVariants, TemplateDraft } from '@/domain/game/types';
import { FailedVariantsFields } from '@/features/library/components/FailedVariantsFields';
import { VariantChoice } from '@/features/library/components/VariantChoice';
import { VariantsCard } from '@/features/library/components/VariantsCard';
import { VariantToggle } from '@/features/library/components/VariantToggle';
import type { UpdateDraft } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';

/** The Coinche game being edited, and how to change it. */
export interface CoincheVariantsCardProps {
  readonly draft: TemplateDraft;
  readonly update: UpdateDraft;
}

/** Regional Coinche scoring variants, for games using the Coinche calculator. */
export function CoincheVariantsCard({ draft, update }: Readonly<CoincheVariantsCardProps>): React.JSX.Element {
  const tr = useT();
  const variants = draft.coinche ?? {};
  const shown = resolveVariants(variants);
  const set = (patch: Partial<CoincheVariants>): void => update((d) => ({ coinche: { ...d.coinche, ...patch } }));
  return (
    <VariantsCard title={tr.coincheVariants.title}>
      <MadeScoreFields value={shown} onChange={set} />
      <VariantChoice<'160' | '162'>
        label={tr.coincheVariants.failed}
        options={[
          { value: '160', label: tr.coincheVariants.failedBase(160) },
          { value: '162', label: tr.coincheVariants.failedBase(162) },
        ]}
        value={shown.failedBase === 162 ? '162' : '160'}
        onChange={(base) => set({ failedBase: base === '162' ? 162 : 160 })}
      />
      <FailedVariantsFields value={variants} onChange={set} />
      <VariantChoice<'all' | 'bid'>
        label={tr.coincheVariants.multiplies}
        options={[
          { value: 'all', label: tr.coincheVariants.multipliesAll },
          { value: 'bid', label: tr.coincheVariants.multipliesBid },
        ]}
        value={shown.multiplies}
        onChange={(multiplies) => set({ multiplies })}
      />
      <VariantToggle label={tr.coincheVariants.beloteHelpsBid} value={shown.beloteHelpsBid} onChange={(beloteHelpsBid) => set({ beloteHelpsBid })} />
      <VariantToggle
        label={tr.coincheVariants.multipliesAnnouncements}
        value={shown.multipliesAnnouncements}
        onChange={(multipliesAnnouncements) => set({ multipliesAnnouncements })}
      />
      <VariantToggle
        label={tr.coincheVariants.defenseKeepsPoints}
        value={shown.defenseKeepsPoints}
        onChange={(defenseKeepsPoints) => set({ defenseKeepsPoints })}
      />
      <VariantToggle label={tr.coincheVariants.roundToTen} value={shown.roundToTen} onChange={(roundToTen) => set({ roundToTen })} />
    </VariantsCard>
  );
}

interface MadeScoreFieldsProps {
  readonly value: Readonly<Pick<Required<CoincheVariants>, 'madeScore' | 'capotScore'>>;
  readonly onChange: (patch: Partial<CoincheVariants>) => void;
}

/** What a made contract scores, and what a made capot bid scores, which has its own choice. */
function MadeScoreFields({ value, onChange }: Readonly<MadeScoreFieldsProps>): React.JSX.Element {
  const tr = useT();

  return (
    <>
      <VariantChoice<'bidPlusPoints' | 'bidOnly'>
        label={tr.coincheVariants.made}
        options={[
          { value: 'bidPlusPoints', label: tr.coincheVariants.bidPlusPoints },
          { value: 'bidOnly', label: tr.coincheVariants.bidOnly },
        ]}
        value={value.madeScore}
        onChange={(madeScore) => onChange({ madeScore })}
      />
      <VariantChoice<'bidOnly' | 'bidPlusPoints'>
        label={tr.coincheVariants.capot}
        options={[
          { value: 'bidOnly', label: tr.coincheVariants.capotBidOnly },
          { value: 'bidPlusPoints', label: tr.coincheVariants.capotBidPlusPoints },
        ]}
        value={value.capotScore}
        onChange={(capotScore) => onChange({ capotScore })}
      />
    </>
  );
}
