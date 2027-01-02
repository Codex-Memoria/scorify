import React from 'react';
import { FormCard } from '@/features/round-entry/components/FormCard';
import type { TarotHandful, TarotSide } from '@/domain/rulesets/tarot/tarot';
import type { TarotPrimesView } from '@/features/round-entry/tarot/utils/tarotSheet';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import type { RowChoice } from '@/features/round-entry/components/RowChoices';
import { RowChoices } from '@/features/round-entry/components/RowChoices';

/** The bonuses the sheet's hook derives. */
export interface PrimesCardProps {
  readonly primes: TarotPrimesView;
}

const HANDFULS: readonly TarotHandful[] = ['none', 'simple', 'double', 'triple'];
const SIDES: readonly TarotSide[] = ['none', 'attack', 'defense'];

/** The bonuses of the deal: who took the petit au bout, the handful shown and the slam. */
export function PrimesCard({ primes }: Readonly<PrimesCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const sides = { none: tr.tarot.nobody, attack: tr.tarot.attack, defense: tr.tarot.defense };
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.tarot.primes}
      </Title>
      <Column gap="sm">
        {/* The French term has no translation in Tarot rules, so the line under it explains it in the language. */}
        <Column gap="xxs">
          <Label color={th.colors.textMuted}>{tr.tarot.petitAuBout}</Label>
          <Body size="footnote" muted>
            {tr.tarot.petitAuBoutHint}
          </Body>
        </Column>
        <RowChoices
          label={tr.tarot.petitAuBout}
          choices={SIDES.map((s) => ({ value: s, label: sides[s] }))}
          value={primes.petitAuBout}
          onChange={primes.setPetitAuBout}
        />
      </Column>
      <Column gap="sm">
        <Label color={th.colors.textMuted}>{tr.tarot.handfulShown}</Label>
        <RowChoices
          label={tr.tarot.handfulShown}
          choices={HANDFULS.map((h, i) => handfulChoice(tr, h, primes.handfulTrumps?.[i - 1]))}
          value={primes.handful}
          onChange={primes.setHandful}
        />
      </Column>
      <SlamOptions primes={primes} />
    </FormCard>
  );
}

function SlamOptions({ primes }: Readonly<PrimesCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="sm">
      <Label color={th.colors.textMuted}>{tr.tarot.slam}</Label>
      <OptionSwitch label={tr.tarot.slamAnnounced} isOn={primes.slamAnnounced} onPress={primes.toggleSlamAnnounced} />
      {primes.slamSideToConfirm ? (
        <OptionSwitch
          label={primes.slamSideToConfirm === 'attack' ? tr.tarot.attackAllTricks : tr.tarot.defenseAllTricks}
          isOn={primes.allTricks}
          onPress={primes.toggleAllTricks}
        />
      ) : null}
      {primes.slamText ? (
        <Body size="small" weight="bold">
          {primes.slamText}
        </Body>
      ) : null}
    </Column>
  );
}

/** A handful's choice, with the trumps it needs at this table when the table has a rule for it. */
function handfulChoice(tr: Dict, handful: TarotHandful, trumps: number | undefined): RowChoice<TarotHandful> {
  if (handful === 'none') return { value: handful, label: tr.tarot.noHandful };
  return { value: handful, label: tr.tarot.handfuls[handful], ...(trumps === undefined ? {} : { sub: tr.tarot.handfulTrumps(trumps) }) };
}
