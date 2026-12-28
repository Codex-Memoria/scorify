import React from 'react';
import type { PerPointRulesProps } from '@/components/PerPointRules';
import { PerPointRules } from '@/components/PerPointRules';
import { useT } from '@/i18n';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Label } from '@/ui/typography/Label';

/** What ends a game counted point by point: its target, always on, reached by presses worth what the game says. */
export function PointRaceEnd({ edit }: Readonly<Pick<PerPointRulesProps, 'edit'>>): React.JSX.Element {
  const tr = useT();

  return (
    <Column gap="sm">
      <Label heading>{tr.template.autoEnd}</Label>
      <Card style={{ overflow: 'hidden' }}>
        <PerPointRules edit={edit} />
      </Card>
    </Column>
  );
}
