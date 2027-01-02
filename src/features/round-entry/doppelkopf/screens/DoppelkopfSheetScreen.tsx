import React from 'react';
import type { DoppelkopfSide } from '@/domain/rulesets/doppelkopf/doppelkopf';
import { CardPointsCard } from '@/features/round-entry/components/CardPointsCard';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { ReSideCard } from '@/features/round-entry/doppelkopf/components/ReSideCard';
import { SideCard } from '@/features/round-entry/doppelkopf/components/SideCard';
import { useDoppelkopfSheetScreen } from '@/features/round-entry/doppelkopf/hooks/useDoppelkopfSheetScreen';
import { useT } from '@/i18n';

const SIDES: readonly DoppelkopfSide[] = ['re', 'kontra'];

/** Doppelkopf deal sheet: the Re side, the card points, the announcements and the extras in; who won and each score out. */
export default function DoppelkopfSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useDoppelkopfSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.belote.validate}
      canValidate={sheet.canValidate}
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <ReSideCard players={sheet.players} sitsOut={sheet.sitsOut} toggleRe={sheet.toggleRe} />
      <CardPointsCard {...sheet.split} />
      {SIDES.map((side) => (
        <SideCard
          key={side}
          side={side}
          announced={sheet.announced[side]}
          onAnnounce={(announced) => sheet.announce(side, announced)}
          extras={sheet.extras?.[side]}
          onStepExtra={(delta) => sheet.stepExtra(side, delta)}
        />
      ))}
      {sheet.bock === undefined ? null : (
        <OptionSwitch label={tr.doppelkopf.bock} sub={tr.doppelkopf.bockHint} isOn={sheet.bock} onPress={sheet.toggleBock} />
      )}
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
