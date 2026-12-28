import React from 'react';
import { useT } from '@/i18n';
import { Column } from '@/ui/layout/Column';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** What ends a game counted in finish order: no setting, only the note saying it ends once every seat is placed. */
export function FinishOrderEnd(): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="sm">
      <Label heading>{tr.template.autoEnd}</Label>
      <Body size="footnote" muted>
        {tr.rules.finishOrderNote}
      </Body>
    </Column>
  );
}
