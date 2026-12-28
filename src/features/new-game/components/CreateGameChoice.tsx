import React from 'react';
import { View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { choiceBadge, choiceRow } from '@/features/new-game/utils/choiceRow';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Tappable } from '@/ui/buttons/Tappable';
import { Body } from '@/ui/typography/Body';

/** What choosing it does. */
export interface CreateGameChoiceProps {
  readonly onPress: () => void;
}

/** After the games: a game made from scratch. */
export function CreateGameChoice({ onPress }: Readonly<CreateGameChoiceProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable onPress={onPress} accessibilityRole="button" style={choiceRow(th)}>
      <View style={[choiceBadge(th), { borderWidth: th.border.regular, borderStyle: 'dashed', borderColor: th.colors.placeholder }]}>
        <Plus size={th.size.iconLg} color={th.colors.accent} strokeWidth={th.stroke.bold} />
      </View>
      <Body size="callout" weight="bold" color={th.colors.accent} style={{ flex: 1 }}>
        {tr.choose.create}
      </Body>
    </Tappable>
  );
}
