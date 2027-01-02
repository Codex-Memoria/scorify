import React from 'react';
import { KRAAKS } from '@/domain/rulesets/klaverjas/klaverjas';
import { CardPointsCard } from '@/features/round-entry/components/CardPointsCard';
import { DealSheet } from '@/features/round-entry/components/DealSheet';
import { DealVerdict } from '@/features/round-entry/components/DealVerdict';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { UnavailableSheet } from '@/features/round-entry/components/UnavailableSheet';
import { RoemCard } from '@/features/round-entry/klaverjas/components/RoemCard';
import { useKlaverjasSheetScreen } from '@/features/round-entry/klaverjas/hooks/useKlaverjasSheetScreen';
import { RowChoices } from '@/features/round-entry/components/RowChoices';
import { useT } from '@/i18n';
import { Title } from '@/ui/typography/Title';

/** Klaverjas deal sheet for two teams: who made trumps, the card points, the roem and the kraken in; both scores out. */
export default function KlaverjasSheetScreen(): React.JSX.Element {
  const tr = useT();
  const sheet = useKlaverjasSheetScreen();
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
      <FormCard>
        <Title size="titleMedium" accessibilityRole="header">
          {tr.klaverjas.maker}
        </Title>
        <RowChoices
          label={tr.klaverjas.maker}
          choices={sheet.teams.map(({ index, name }) => ({ value: index, label: name }))}
          value={sheet.teams.find(({ isMaker }) => isMaker)?.index}
          onChange={sheet.pickMaker}
        />
      </FormCard>
      <CardPointsCard {...sheet.split} />
      {sheet.teams.map((team) => (
        <RoemCard key={team.participant.id} team={team} steps={sheet.roemSteps} onRoem={(delta) => sheet.addRoem(team.index, delta)} />
      ))}
      <FormCard>
        <Title size="titleMedium" accessibilityRole="header">
          {tr.klaverjas.kraak}
        </Title>
        <RowChoices
          label={tr.klaverjas.kraak}
          choices={KRAAKS.map((kraak) => ({ value: kraak, label: tr.klaverjas.kraaks[kraak] }))}
          value={sheet.kraak}
          onChange={sheet.setKraak}
          perRow={2}
        />
      </FormCard>
      <DealVerdict text={sheet.verdict.text} tone={sheet.verdict.tone} />
    </DealSheet>
  );
}
