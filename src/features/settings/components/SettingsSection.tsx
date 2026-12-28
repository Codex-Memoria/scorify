import React from 'react';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** A section's label, its cards, and the note under them if it has one. */
export interface SettingsSectionProps {
  readonly title: string;
  readonly note?: string;
  readonly children: React.ReactNode;
}

interface SectionNoteProps {
  readonly text: string;
}

/** A labelled group of settings cards. */
export function SettingsSection({ title, note, children }: Readonly<SettingsSectionProps>): React.JSX.Element {
  return (
    <Column gap="md">
      <Label heading>{title}</Label>
      {children}
      {note ? <SectionNote text={note} /> : null}
    </Column>
  );
}

function SectionNote({ text }: Readonly<SectionNoteProps>): React.JSX.Element {
  return (
    <Column paddingX="xs">
      <Body size="small" muted tone="page">
        {text}
      </Body>
    </Column>
  );
}
