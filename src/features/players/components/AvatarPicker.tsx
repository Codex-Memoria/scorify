import React from 'react';
import { View } from 'react-native';
import { AVATAR_IMAGES } from '@/utils/avatarImages';
import type { Avatar, AvatarId } from '@/domain/avatars/avatars';
import { AVATAR_FAMILIES, familyAvatars } from '@/domain/avatars/avatars';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { Pressable } from '@/ui/buttons/Pressable';
import { Avatar as Badge } from '@/ui/display/Avatar';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { Body } from '@/ui/typography/Body';
import { Label } from '@/ui/typography/Label';

/** The avatar chosen, and what choosing another does. */
export interface AvatarPickerProps {
  readonly selected: AvatarId;
  readonly onChoose: (avatar: AvatarId) => void;
}

interface AvatarChoiceProps {
  readonly avatar: Avatar;
  readonly selected: boolean;
  readonly onChoose: (avatar: AvatarId) => void;
}

/** Five avatars to a row: with no name under them, they fit at every text size. */
const CHOICE_WIDTH = '20%';

/**
 * The avatars family by family, five to a row; the one chosen gives the player their colour. Only the chosen avatar's name is written, after the
 * heading: under each avatar, a name such as « Extraterrestre » is cut mid-word from ×1 on 360 dp. Every avatar keeps its name for screen readers.
 */
export function AvatarPicker({ selected, onChoose }: Readonly<AvatarPickerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Column gap="md">
      <Column gap="xs">
        <Label color={th.colors.textMuted}>{tr.common.labelled(tr.playerEdit.avatar, tr.avatars.names[selected])}</Label>
        <Body size="footnote" color={th.colors.textMuted}>
          {tr.playerEdit.avatarNote}
        </Body>
      </Column>
      <Card>
        <Column gap="lg" padding="lg" accessibilityRole="radiogroup" accessibilityLabel={tr.playerEdit.avatar}>
          {AVATAR_FAMILIES.map((family) => (
            <Column key={family} gap="sm">
              <Body size="small" weight="bold">
                {tr.avatars.families[family]}
              </Body>
              <Row wrap rowGap="md">
                {familyAvatars(family).map((avatar) => (
                  <AvatarChoice key={avatar.id} avatar={avatar} selected={avatar.id === selected} onChoose={onChoose} />
                ))}
              </Row>
            </Column>
          ))}
        </Column>
      </Card>
    </Column>
  );
}

/** One avatar of the picker, named for screen readers and circled in the text colour once chosen. */
function AvatarChoice({ avatar, selected, onChoose }: Readonly<AvatarChoiceProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = tr.avatars.names[avatar.id];
  const ringPt = th.border.heavy + th.space.xxs;
  return (
    <Pressable
      onPress={() => onChoose(avatar.id)}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={name}
      style={{ width: CHOICE_WIDTH, alignItems: 'center' }}
    >
      <View
        style={{
          padding: th.space.xxs,
          borderRadius: th.size.avatarLg / 2 + ringPt,
          borderWidth: th.border.heavy,
          borderColor: selected ? th.colors.text : 'transparent',
        }}
      >
        <Badge name={name} color={avatar.place} image={AVATAR_IMAGES[avatar.id]} size={th.size.avatarLg} />
      </View>
    </Pressable>
  );
}
