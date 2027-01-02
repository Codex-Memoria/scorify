import React from 'react';
import { MANILLE_CONTRES } from '@/domain/rulesets/manille/manille';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { RowChoices } from '@/features/round-entry/components/RowChoices';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { ManilleTeamCard } from '@/features/round-entry/manille/components/ManilleTeamCard';
import { useManilleSheetScreen } from '@/features/round-entry/manille/hooks/useManilleSheetScreen';
import { useT } from '@/i18n';

/** Manille deal sheet for two teams: each team's points, set or counted from its cards, in; both scores out. */
export default function ManilleSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useManilleSheetScreen();
  if ('unavailable' in sheet) return <UnavailableSheet reason={sheet.unavailable} onClose={sheet.close} />;
  return (
    <DealSheet
      onCancel={sheet.exits.cancel}
      onFreeEntry={sheet.exits.freeEntry}
      title={sheet.title}
      validateLabel={tr.manille.validate}
      canValidate
      saving={sheet.saving}
      onValidate={sheet.validate}
    >
      <OptionSwitch label={tr.manille.noTrump} sub={tr.manille.noTrumpSub} isOn={sheet.noTrump} onPress={sheet.toggleNoTrump} />
      {sheet.contre === undefined ? null : (
        <RowChoices
          label={tr.manille.contre}
          choices={MANILLE_CONTRES.map((contre) => ({ value: contre, label: tr.manille.contres[contre] }))}
          value={sheet.contre}
          onChange={sheet.pickContre}
        />
      )}
      {sheet.teams.map((team) => (
        <ManilleTeamCard
          key={team.participant.id}
          team={team}
          steps={sheet.steps}
          onStep={(delta) => sheet.shiftPoints(team.index, delta)}
          onMode={(mode) => sheet.pickMode(team.index, mode)}
          onCard={(kind, delta) => sheet.stepCard(team.index, kind, delta)}
        />
      ))}
      <DealVerdict text={sheet.verdict} tone="plain" />
    </DealSheet>
  );
}
