import React from 'react';
import type { ScrollViewInstance } from 'react-native';
import { ElapsedChip } from '@/components/ElapsedChip';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useT } from '@/i18n';
import { Screen } from '@/ui/layout/Screen';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { ButtonBar } from '@/ui/layout/ButtonBar';
import { TextLink } from '@/ui/buttons/TextLink';

/** A calculator or end-of-game sheet's title, validate button, ways out and form. */
export interface DealSheetProps {
  readonly title: string;
  readonly validateLabel: string;
  readonly canValidate: boolean;
  readonly saving: boolean;
  readonly onValidate: () => void;
  readonly onCancel: () => void;
  /** Reopens the round in free entry, for what the sheet cannot express. */
  readonly onFreeEntry: () => void;
  readonly freeEntryLabel: string;
  /** Takes the validate button away, for a sheet whose keyboard leads on by itself. */
  readonly isButtonHidden?: boolean;
  /** The form's scroll view, for a sheet that brings its top back. */
  readonly scrollRef?: React.Ref<ScrollViewInstance> | undefined;
  readonly children: React.ReactNode;
}

/**
 * The frame of a calculator or end-of-game sheet: a dark header band, a form scrolling above the keyboard,
 * a free-entry link, the validate button.
 */
export function DealSheet({
  title,
  validateLabel,
  canValidate,
  saving,
  onValidate,
  onCancel,
  onFreeEntry,
  freeEntryLabel,
  isButtonHidden = false,
  scrollRef,
  children,
}: Readonly<DealSheetProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Screen
      tone="page"
      scroll
      avoidKeyboard
      {...(scrollRef && { scrollRef })}
      header={<DealHeader title={title} onCancel={onCancel} />}
      footer={
        isButtonHidden ? undefined : (
          <ButtonBar
            label={saving ? tr.round.saving : validateLabel}
            disabled={!canValidate || saving}
            onPress={onValidate}
            paddingTop="md"
            paddingX="lg"
            paddingBottom="md"
          />
        )
      }
      paddingX="lg"
      paddingTop="lg"
      paddingBottom="lg"
      gap="lg"
    >
      {children}
      <TextLink label={freeEntryLabel} onPress={onFreeEntry} tone="page" />
    </Screen>
  );
}

/** The dark band: the title, how long the game has run, and the way out. */
function DealHeader({ title, onCancel }: Readonly<Pick<DealSheetProps, 'title' | 'onCancel'>>): React.JSX.Element {
  const tr = useT();
  const { game } = useRouteGame();
  return (
    <SheetHeader
      title={title}
      action={tr.common.cancel}
      onAction={onCancel}
      tone="hero"
      trailing={game ? <ElapsedChip startedAt={game.startedAt} /> : undefined}
    />
  );
}
