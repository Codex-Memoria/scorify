import React from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Body } from '@/ui/typography/Body';
import { Score } from '@/ui/typography/Score';
import { settingsRowStyle } from '@/features/settings/utils/settingsRowStyle';

/** The version of the app as it is installed. */
export interface AboutCardProps {
  readonly version: string;
}

/** The app's version, what it is for, its motto and who publishes it. */
export function AboutCard({ version }: Readonly<AboutCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card style={{ overflow: 'hidden' }}>
      <View style={[settingsRowStyle(th), rowDivider(th, false)]}>
        <Body size="callout" weight="medium" style={{ flex: 1 }}>
          {tr.settings.version}
        </Body>
        <Score size="callout" bold>
          {version}
        </Score>
      </View>
      <Column gap="sm" paddingY="lg" paddingX="lg">
        <Body size="body">{tr.settings.aboutText}</Body>
        <Body size="body" weight="bold" color={th.colors.accent}>
          {tr.settings.motto}
        </Body>
        <Body size="small" muted>
          {tr.settings.publisher}
        </Body>
      </Column>
    </Card>
  );
}
