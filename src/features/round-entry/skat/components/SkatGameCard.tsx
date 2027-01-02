import React from 'react';
import type { SkatGame } from '@/domain/rulesets/skat/skat';
import { SKAT_ANNOUNCED, SKAT_BASE, SKAT_GAMES, SKAT_TRICKS } from '@/domain/rulesets/skat/skat';
import { FormCard } from '@/features/round-entry/components/FormCard';
import { OptionSwitch } from '@/features/round-entry/components/OptionSwitch';
import { RowChoices } from '@/features/round-entry/components/RowChoices';
import { ValueStepper } from '@/features/round-entry/components/ValueStepper';
import type { SkatSheetView } from '@/features/round-entry/skat/hooks/useSkatSheetScreen';
import type { Dict } from '@/i18n';
import { useT } from '@/i18n';
import { Body } from '@/ui/typography/Body';
import { Title } from '@/ui/typography/Title';

/** The deal, and what its controls change. */
export type SkatGameCardProps = Pick<SkatSheetView, 'deal' | 'change' | 'stepMatadors'>;

const SUIT_GLYPHS: Readonly<Record<Exclude<SkatGame, 'grand' | 'null'>, string>> = { diamonds: '♦', hearts: '♥', spades: '♠', clubs: '♣' };
/** Six games side by side cut « Carreau »; the four suits then no longer share a row either way. */
const GAMES_PER_ROW = 3;

/** What the declarer played: the game, then what multiplies it, or how the null was played. */
export function SkatGameCard({ deal, change, stepMatadors }: Readonly<SkatGameCardProps>): React.JSX.Element {
  const tr = useT();
  const isNull = deal.game === 'null';
  return (
    <FormCard>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.skat.game}
      </Title>
      <RowChoices
        label={tr.skat.game}
        choices={SKAT_GAMES.map((game) => ({ value: game, label: gameLabel(tr, game), sub: gameSub(game) }))}
        value={deal.game}
        onChange={(game) => change({ game })}
        perRow={GAMES_PER_ROW}
      />
      <OptionSwitch label={tr.skat.hand} sub={tr.skat.handHint} isOn={deal.hand} onPress={() => change({ hand: !deal.hand })} />
      {isNull ? <OpenNullSwitch deal={deal} change={change} /> : <SkatMultipliers deal={deal} change={change} stepMatadors={stepMatadors} />}
    </FormCard>
  );
}

function OpenNullSwitch({ deal, change }: Readonly<Pick<SkatGameCardProps, 'deal' | 'change'>>): React.JSX.Element {
  const tr = useT();
  const isOpen = deal.announced === 'open';
  return (
    <OptionSwitch
      label={tr.skat.announcements.open}
      sub={tr.skat.openHint}
      isOn={isOpen}
      onPress={() => change({ announced: isOpen ? 'none' : 'open' })}
    />
  );
}

/** What multiplies a suit or a grand; announcements are for hand games only. */
function SkatMultipliers({ deal, change, stepMatadors }: Readonly<SkatGameCardProps>): React.JSX.Element {
  const tr = useT();
  return (
    <>
      <Title size="titleMedium" accessibilityRole="header">
        {tr.skat.matadors}
      </Title>
      <Body size="footnote" muted>
        {tr.skat.matadorsHint}
      </Body>
      <ValueStepper
        text={String(deal.matadors)}
        downLabel={tr.skat.matadorLess}
        upLabel={tr.skat.matadorMore}
        onDown={() => stepMatadors(-1)}
        onUp={() => stepMatadors(1)}
      />
      <Title size="titleMedium" accessibilityRole="header">
        {tr.skat.tricks}
      </Title>
      <Body size="footnote" muted>
        {tr.skat.tricksHint}
      </Body>
      <RowChoices
        label={tr.skat.tricks}
        choices={SKAT_TRICKS.map((tricks) => ({ value: tricks, label: tr.skat.announcements[tricks] }))}
        value={deal.tricks}
        onChange={(tricks) => change({ tricks })}
      />
      {deal.hand ? (
        <>
          <Title size="titleMedium" accessibilityRole="header">
            {tr.skat.announced}
          </Title>
          <RowChoices
            label={tr.skat.announced}
            choices={SKAT_ANNOUNCED.map((announced) => ({ value: announced, label: tr.skat.announcements[announced] }))}
            value={deal.announced}
            onChange={(announced) => change({ announced })}
            perRow={2}
          />
        </>
      ) : null}
    </>
  );
}

function gameLabel(tr: Dict, game: SkatGame): string {
  return game === 'grand' || game === 'null' ? tr.skat.games[game] : tr.belote.trumps[game];
}

/** A suit's symbol and what a game is multiplied from; a null has no base. */
function gameSub(game: SkatGame): string {
  if (game === 'null') return '23–59';
  return game === 'grand' ? String(SKAT_BASE.grand) : `${SUIT_GLYPHS[game]} ${SKAT_BASE[game]}`;
}
