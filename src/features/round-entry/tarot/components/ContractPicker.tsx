import React from 'react';
import type { TarotContract } from '@/domain/rulesets/tarot/tarot';
import { CONTRACT_MULTIPLIER } from '@/domain/rulesets/tarot/tarot';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { optionFrame } from '@/ui/forms/optionFrame';
import { Row } from '@/ui/layout/Row';
import { useTextScale } from '@/ui/layout/useTextScale';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';

/** The chosen contract, and what picking another does. */
export interface ContractPickerProps {
  readonly value: TarotContract;
  readonly onChange: (contract: TarotContract) => void;
}

interface ContractOptionProps {
  readonly contract: TarotContract;
  readonly isOn: boolean;
  readonly onChange: (contract: TarotContract) => void;
}

const CONTRACTS: readonly TarotContract[] = ['petite', 'garde', 'gardeSans', 'gardeContre'];
/** Keeps the four tiles the same height when one hint wraps onto a second line. */
const TILE_MIN_HEIGHT_PT = 64;

/** The four contracts, each with its multiplier and where the dog goes. */
export function ContractPicker({ value, onChange }: Readonly<ContractPickerProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Row wrap gap="sm" accessibilityRole="radiogroup" accessibilityLabel={tr.tarot.contract}>
      {CONTRACTS.map((c) => (
        <ContractOption key={c} contract={c} isOn={value === c} onChange={onChange} />
      ))}
    </Row>
  );
}

function ContractOption({ contract, isOn, onChange }: Readonly<ContractOptionProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const look = optionFrame(th, isOn);
  // Half a row breaks « Verteidigung » in two at the largest text.
  const isAlone = useTextScale() === 'largest';
  return (
    <Pressable
      onPress={() => onChange(contract)}
      accessibilityRole="radio"
      accessibilityState={{ checked: isOn }}
      style={{
        flexBasis: isAlone ? '100%' : '47%',
        flexGrow: 1,
        minHeight: TILE_MIN_HEIGHT_PT,
        gap: th.space.xxs,
        padding: th.space.md,
        borderRadius: th.radius.control,
        ...look.frame,
      }}
    >
      <Row align="baseline" justify="space-between">
        <Body weight="bold" color={look.ink}>
          {tr.tarot.contracts[contract]}
        </Body>
        <Score size="body" bold color={look.ink}>{`×${CONTRACT_MULTIPLIER[contract]}`}</Score>
      </Row>
      <Body size="footnote" muted color={look.ink}>
        {tr.tarot.contractHints[contract]}
      </Body>
    </Pressable>
  );
}
