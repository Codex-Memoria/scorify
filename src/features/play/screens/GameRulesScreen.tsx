import React from 'react';
import { useRouter } from 'expo-router';
import { RulesCard } from '@/components/RulesCard';
import type { Game } from '@/domain/game/types';
import { MissingGameSheet } from '@/features/play/components/MissingGameSheet';
import { useGameRules } from '@/features/play/hooks/useGameRules';
import { useRouteGame } from '@/hooks/useRouteGame';
import { useT } from '@/i18n';
import { Button } from '@/ui/buttons/Button';
import { NoticeBanner } from '@/ui/feedback/NoticeBanner';
import { Column } from '@/ui/layout/Column';
import { Footer } from '@/ui/layout/Footer';
import { Screen } from '@/ui/layout/Screen';
import { SheetHeader } from '@/ui/layout/SheetHeader';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';
import { Body } from '@/ui/typography/Body';

interface GameRulesProps {
  readonly game: Game;
}

/** The rules of a running game: all of them before its first score, then only when it ends (decision 0044). */
export default function GameRulesScreen(): React.JSX.Element {
  const tr = useT();
  const router = useRouter();
  const { game } = useRouteGame();
  if (!game) return <MissingGameSheet title={tr.gameRules.title} onClose={() => router.back()} />;

  return <GameRules game={game} />;
}

function GameRules({ game }: Readonly<GameRulesProps>): React.JSX.Element {
  const tr = useT();
  const { edit, expansions, end, ending, saveLabel, saveReason, isSaving, save, close } = useGameRules(game);
  const saveStyle = useFooterActionStyle();
  return (
    <Screen
      scroll
      avoidKeyboard
      header={<SheetHeader title={tr.gameRules.title} action={tr.common.cancel} onAction={close} />}
      footer={
        <Footer>
          <Button label={saveLabel} reason={saveReason} onPress={save} disabled={isSaving} style={saveStyle} />
        </Footer>
      }
    >
      <Column padding="xl" gap="lg">
        <RulesCard edit={edit} expansions={expansions} end={end} />
        {ending ? <NoticeBanner {...ending} /> : null}
        {end ? (
          <Body size="footnote" tone="page" muted>
            {tr.gameRules.fixed}
          </Body>
        ) : null}
      </Column>
    </Screen>
  );
}
