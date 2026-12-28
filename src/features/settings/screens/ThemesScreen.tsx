import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme, ThemeId } from '@/theme/theme.types';
import { IconButton } from '@/ui/buttons/IconButton';
import { Column } from '@/ui/layout/Column';
import { Screen } from '@/ui/layout/Screen';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';
import { Title } from '@/ui/typography/Title';
import { MoreThemesCard } from '@/features/settings/components/MoreThemesCard';
import { ThemeCard } from '@/features/settings/components/ThemeCard';
import { useThemesScreen } from '@/features/settings/hooks/useThemesScreen';
import { useStatusBarHeight } from '@/ui/layout/useStatusBarHeight';

interface BackRowProps {
  readonly onBack: () => void;
}

interface ThemeOptionsProps {
  readonly themes: readonly Theme[];
  readonly currentId: ThemeId;
  readonly onChoose: (id: ThemeId) => void;
}

/** The themes as radio cards, the mood themes first, then the accessible ones. */
export default function ThemesScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const { currentId, moods, accessible, choose, goBack } = useThemesScreen();
  return (
    <Screen scroll paddingBottom="xxxl">
      <StatusBar style={th.dark ? 'light' : 'dark'} />
      <BackRow onBack={goBack} />
      <Column paddingX="xl">
        <Title accessibilityRole="header" size="largeTitle" color={th.colors.onBg}>
          {tr.themes.title}
        </Title>
        <Body size="small" muted tone="page" style={{ marginTop: th.space.xs }}>
          {tr.themes.subtitle}
        </Body>
      </Column>
      <Column padding="xl" gap="md">
        <Label heading>{tr.themes.ambiance}</Label>
        <Column gap="md" accessibilityRole="radiogroup" accessibilityLabel={tr.themes.ambiance}>
          <ThemeOptions themes={moods} currentId={currentId} onChoose={choose} />
        </Column>
        <MoreThemesCard />
        <Label heading style={{ marginTop: th.space.md }}>
          {tr.themes.accessibility}
        </Label>
        <Column gap="md" accessibilityRole="radiogroup" accessibilityLabel={tr.themes.accessibility}>
          <ThemeOptions themes={accessible} currentId={currentId} onChoose={choose} />
        </Column>
      </Column>
    </Screen>
  );
}

function BackRow({ onBack }: Readonly<BackRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const statusBarHeight = useStatusBarHeight();
  return (
    <View style={{ paddingTop: statusBarHeight + th.space.sm, paddingHorizontal: th.space.sm }}>
      <IconButton label={tr.common.back} onPress={onBack}>
        <ChevronLeft size={th.size.iconLg} color={th.colors.onBg} strokeWidth={th.stroke.regular} />
      </IconButton>
    </View>
  );
}

function ThemeOptions({ themes, currentId, onChoose }: Readonly<ThemeOptionsProps>): React.JSX.Element {
  return (
    <>
      {themes.map((theme) => (
        <ThemeCard key={theme.id} theme={theme} on={theme.id === currentId} onPress={() => onChoose(theme.id)} />
      ))}
    </>
  );
}
