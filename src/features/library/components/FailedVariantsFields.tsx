import React from 'react';
import { resolveVariants } from '@/domain/rulesets/belote/belote';
import type { BeloteVariants } from '@/domain/game/types';
import { VariantChoice } from '@/features/library/components/VariantChoice';
import { useT } from '@/i18n';

/** The variants chosen so far, and how to change them. */
export interface FailedVariantsFieldsProps {
  readonly value: BeloteVariants;
  readonly onChange: (patch: BeloteVariants) => void;
}

/** Where a failed taker's announcements and belote go, shared by the Belote and Coinche variants. */
export function FailedVariantsFields({ value, onChange }: Readonly<FailedVariantsFieldsProps>): React.JSX.Element {
  const tr = useT();
  const shown = resolveVariants(value);
  return (
    <>
      <VariantChoice<NonNullable<BeloteVariants['failedAnnouncements']>>
        label={tr.coincheVariants.failedAnnouncements}
        options={[
          { value: 'defense', label: tr.coincheVariants.failedAnnouncementsDefense },
          { value: 'kept', label: tr.coincheVariants.failedAnnouncementsKept },
          { value: 'lost', label: tr.coincheVariants.failedAnnouncementsLost },
        ]}
        value={shown.failedAnnouncements}
        onChange={(failedAnnouncements) => onChange({ failedAnnouncements })}
      />
      <VariantChoice<NonNullable<BeloteVariants['failedBelote']>>
        label={tr.coincheVariants.failedBelote}
        options={[
          { value: 'holder', label: tr.coincheVariants.failedBeloteHolder },
          { value: 'defense', label: tr.coincheVariants.failedBeloteDefense },
        ]}
        value={shown.failedBelote}
        onChange={(failedBelote) => onChange({ failedBelote })}
      />
    </>
  );
}
