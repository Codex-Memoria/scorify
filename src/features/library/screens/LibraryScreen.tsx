import React from 'react';
import { GamesList } from '@/components/GamesList';
import { useLibraryScreen } from '@/features/library/hooks/useLibraryScreen';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { HeaderAction } from '@/ui/buttons/HeaderAction';
import { Body } from '@/ui/typography/Body';
import { Hero } from '@/ui/layout/Hero';
import { HeroTitleRow } from '@/ui/layout/HeroTitleRow';
import { Screen } from '@/ui/layout/Screen';

interface LibraryHeroProps {
  readonly onCreate: () => void;
}

/** The Jeux tab: the games the user plays, then the rest of the catalogue (decision 0021). */
export default function LibraryScreen(): React.JSX.Element {
  const { list, createTemplate, open } = useLibraryScreen();
  return (
    <Screen header={<LibraryHero onCreate={createTemplate} />}>
      <GamesList list={list} onOpen={open} tone="page" />
    </Screen>
  );
}

function LibraryHero({ onCreate }: Readonly<LibraryHeroProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Hero>
      <HeroTitleRow title={tr.games.title} action={<HeaderAction label={tr.games.newButton} onPress={onCreate} />} />
      <Body size="small" color={th.colors.heroMuted} style={{ marginTop: th.space.xs }}>
        {tr.games.subtitle}
      </Body>
    </Hero>
  );
}
