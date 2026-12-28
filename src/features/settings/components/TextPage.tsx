import React from 'react';
import { PageHero } from '@/features/settings/components/PageHero';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

interface TextPageProps {
  readonly title: string;
  readonly intro: string;
  readonly sections: readonly { readonly title: string; readonly body: string }[];
  /** A last line under the sections, such as the date of the text. */
  readonly footnote?: string;
  readonly onBack: () => void;
}

/** A page to read, offline: an introduction, then titled sections the screen reader can jump between. */
export function TextPage({ title, intro, sections, footnote, onBack }: TextPageProps): React.JSX.Element {
  const th = useTheme();

  return (
    <Screen scroll padding="xl" gap="xl" paddingBottom="xxxl" header={<PageHero title={title} onBack={onBack} />}>
      <Body size="callout" weight="semi" tone="page" leading="relaxed">
        {intro}
      </Body>
      {sections.map((section) => (
        <Column key={section.title} gap="sm">
          <Label heading>{section.title}</Label>
          <Card style={{ padding: th.space.lg }}>
            <Body size="body" leading="relaxed">
              {section.body}
            </Body>
          </Card>
        </Column>
      ))}
      {footnote !== undefined ? (
        <Body size="footnote" muted tone="page">
          {footnote}
        </Body>
      ) : null}
    </Screen>
  );
}
