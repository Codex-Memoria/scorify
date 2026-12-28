import React from 'react';
import { useWindowDimensions } from 'react-native';
import type { Counting } from '@/domain/game/counting';
import { usesFinalSheet } from '@/domain/game/sheetComposition';
import type { WinCondition } from '@/domain/game/types';
import { CountingSegmented } from '@/components/CountingSegmented';
import { AutoEndSettings } from '@/features/library/components/AutoEndSettings';
import { CalculatorVariants } from '@/features/library/components/CalculatorVariants';
import { EntrySettings } from '@/features/library/components/EntrySettings';
import { FinishOrderEnd } from '@/features/library/components/FinishOrderEnd';
import { PointRaceEnd } from '@/features/library/components/PointRaceEnd';
import { SheetComposer } from '@/features/library/components/SheetComposer';
import { WinConditionPicker } from '@/features/library/components/WinConditionPicker';
import type { TemplateEditorScreenState } from '@/features/library/hooks/useTemplateEditorScreen';
import { useTemplateEditorScreen } from '@/features/library/hooks/useTemplateEditorScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { charactersScale } from '@/ui/typography/longestWordScale';
import { FieldError } from '@/ui/forms/FieldError';
import { TextField } from '@/ui/forms/TextField';
import { Column } from '@/ui/layout/Column';
import { Hero } from '@/ui/layout/Hero';
import { HeroNav } from '@/ui/layout/HeroNav';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { TextLink } from '@/ui/buttons/TextLink';
import { Row } from '@/ui/layout/Row';
import { Tappable } from '@/ui/buttons/Tappable';

interface TemplateHeroProps {
  readonly name: string;
  /** Why the last save was refused, read with the name field. */
  readonly error: string | undefined;
  readonly isNew: boolean;
  readonly onChangeName: (name: string) => void;
  readonly onSave: () => void;
  readonly onBack: () => void;
}

interface CountingSectionProps {
  readonly value: Counting;
  readonly onChange: (value: Counting) => void;
}

interface WinConditionSectionProps {
  readonly value: WinCondition;
  readonly onChange: (value: WinCondition) => void;
}

/** A game's settings: name, counting, win condition, end conditions, entry and players. `id=new` creates one. */
export default function TemplateEditorScreen(): React.JSX.Element {
  const screen = useTemplateEditorScreen();
  const { draft, isSaved, isNew, update, counting, save, remove, back } = screen;
  const tr = useT();
  const header = (
    <TemplateHero name={draft.name} error={screen.saveError} isNew={isNew} onChangeName={(name) => update({ name })} onSave={save} onBack={back} />
  );
  return (
    <Screen header={header} scroll avoidKeyboard paddingTop="lg" paddingX="xl" paddingBottom="xxxl" gap="xl">
      {screen.canChooseCounting ? <CountingSection value={counting} onChange={screen.setCounting} /> : null}
      {counting === 'points' ? <WinConditionSection value={draft.winCondition} onChange={(winCondition) => update({ winCondition })} /> : null}
      <EndSection screen={screen} />
      {usesFinalSheet(draft) ? <SheetComposer draft={draft} update={update} isNameRefused={screen.isLineNameRefused} /> : null}
      <EntrySettings
        draft={draft}
        counting={counting}
        update={update}
        scoreStep={screen.scoreStep}
        minPlayers={screen.minPlayers}
        maxPlayers={screen.maxPlayers}
      />
      <CalculatorVariants draft={draft} update={update} />
      {isSaved ? (
        <Row justify="center">
          <TextLink label={tr.template.deleteButton} onPress={remove} size="callout" weight="semi" tone="danger" />
        </Row>
      ) : null}
    </Screen>
  );
}

/** The dark header: back, the editor's title, OK, and the game's name typed in the display face. */
function TemplateHero({ name, error, isNew, onChangeName, onSave, onBack }: Readonly<TemplateHeroProps>): React.JSX.Element {
  const th = useTheme();
  const { width } = useWindowDimensions();
  const tr = useT();
  const ok = (
    <Tappable
      onPress={onSave}
      accessibilityRole="button"
      style={{ minHeight: th.size.touch, justifyContent: 'center', paddingHorizontal: th.space.md }}
    >
      <Body size="callout" weight="heavy" color={th.colors.stage.highlight}>
        {tr.common.ok}
      </Body>
    </Tappable>
  );
  return (
    <Hero paddingTop="sm">
      <HeroNav label={isNew ? tr.template.newLabel : tr.template.editLabel} right={ok} onBack={onBack} />
      <TextField
        variant="heroTitle"
        value={name}
        onChangeText={onChangeName}
        placeholder={tr.template.namePlaceholder}
        label={tr.template.namePlaceholder}
        hint={error}
        autoFocus={isNew}
        maxFontSizeMultiplier={charactersScale(tr.template.namePlaceholder.length, th.type.largeTitle, width - 2 * th.space.xl)}
        style={{ marginTop: th.space.sm }}
      />
      {error ? <FieldError tone="hero" message={error} /> : null}
    </Hero>
  );
}

/** When the game ends, by what each way of counting leaves to set. */
function EndSection({ screen }: Readonly<{ readonly screen: TemplateEditorScreenState }>): React.JSX.Element {
  const { draft, counting, update, switchTarget, switchRoundLimit } = screen;
  if (counting === 'finishOrder') return <FinishOrderEnd />;
  if (counting === 'perPoint') return <PointRaceEnd edit={screen.pointRace} />;

  return <AutoEndSettings draft={draft} counting={counting} update={update} switchTarget={switchTarget} switchRoundLimit={switchRoundLimit} />;
}

/** Points typed for each seat, the winner named each round, the seats placed in the order they finish, or points added as they are scored. */
function CountingSection({ value, onChange }: Readonly<CountingSectionProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="sm">
      <Label>{tr.rules.countingTitle}</Label>
      <CountingSegmented value={value} onChange={onChange} />
    </Column>
  );
}

function WinConditionSection({ value, onChange }: Readonly<WinConditionSectionProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="sm">
      <Label>{tr.template.winCondition}</Label>
      <WinConditionPicker value={value} onChange={onChange} />
    </Column>
  );
}
