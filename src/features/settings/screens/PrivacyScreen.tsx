import React from 'react';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { PageHero } from '@/features/settings/components/PageHero';
import { usePrivacyScreen } from '@/features/settings/hooks/usePrivacyScreen';

/** The privacy policy, readable offline. */
export default function PrivacyScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { back } = usePrivacyScreen();
  return (
    <Screen scroll padding="xl" gap="xl" paddingBottom="xxxl" header={<PageHero title={tr.privacy.title} onBack={back} />}>
      <Body size="callout" weight="semi" tone="page" leading="relaxed">
        {tr.privacy.intro}
      </Body>
      {tr.privacy.sections.map((s) => (
        <Column key={s.title} gap="sm">
          <Label heading>{s.title}</Label>
          <Card style={{ padding: th.space.lg }}>
            <Body size="body" leading="relaxed">
              {s.body}
            </Body>
          </Card>
        </Column>
      ))}
      <Body size="footnote" muted tone="page">
        {tr.privacy.updated}
      </Body>
    </Screen>
  );
}
