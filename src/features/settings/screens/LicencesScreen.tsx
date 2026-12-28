import React from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList } from 'react-native';
import { PageHero } from '@/features/settings/components/PageHero';
import { useGoBack } from '@/features/settings/hooks/useGoBack';
import licences from '@/assets/licences.json';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';

/** One licence text, and every component it covers (npm run licences). */
type Licence = (typeof licences)[number];

/** The licences of what the app is made of, readable offline: its own, then each text once with the components it covers. */
export default function LicencesScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const back = useGoBack();

  return (
    <Screen header={<PageHero title={tr.licences.title} onBack={back} />}>
      <FlatList
        data={licences}
        keyExtractor={licenceKey}
        renderItem={renderLicence}
        ListHeaderComponent={
          <Body size="callout" weight="semi" tone="page" leading="relaxed">
            {tr.licences.intro}
          </Body>
        }
        contentContainerStyle={{ padding: th.space.xl, paddingBottom: th.space.xxxl, gap: th.space.xl }}
      />
    </Screen>
  );
}

function licenceKey({ names }: Licence): string {
  return names.join();
}

function renderLicence({ item }: ListRenderItemInfo<Licence>): React.JSX.Element {
  return <LicenceCard licence={item} />;
}

/** A licence text under the names it covers, in the language its authors wrote it. */
function LicenceCard({ licence }: Readonly<{ licence: Licence }>): React.JSX.Element {
  const th = useTheme();

  return (
    <Column gap="sm">
      <Body size="body" weight="bold" tone="page" accessibilityRole="header">
        {licence.names.join(', ')}
      </Body>
      <Card style={{ padding: th.space.lg }}>
        <Body size="small" leading="relaxed" accessibilityLanguage="en">
          {licence.text}
        </Body>
      </Card>
    </Column>
  );
}
