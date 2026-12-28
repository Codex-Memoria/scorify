import React from 'react';
import { AVATAR_IMAGES } from '@/utils/avatarImages';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { playerColor } from '@/theme/themes';
import { NameField } from '@/components/NameField';
import { Avatar } from '@/ui/display/Avatar';
import { Body } from '@/ui/typography/Body';
import { Card } from '@/ui/layout/Card';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import type { TeamMember } from '@/features/new-game/utils/lineUp';
import { Tappable } from '@/ui/buttons/Tappable';

/** The people to split, the team each one is in, and the teams' names. */
export interface TeamBuilderProps {
  readonly members: readonly TeamMember[];
  /** Team index of each member, in the same order. */
  readonly assignment: readonly number[];
  readonly names: readonly string[];
  /** Moves the member of this index to the next team. */
  readonly onMove: (index: number) => void;
  readonly onRename: (team: number, name: string) => void;
}

interface TeamCardProps {
  readonly team: number;
  readonly name: string;
  readonly members: readonly { readonly member: TeamMember; readonly index: number }[];
  readonly onRename: (name: string) => void;
  readonly onMove: (index: number) => void;
}

interface MemberChipProps {
  readonly member: TeamMember;
  readonly onPress: () => void;
}

/** The team's colour runs down the card's left edge. */
const TEAM_STRIPE_WIDTH_PT = 4;

/** Team line-up before a team game starts: tap a player to move them to the next team. */
export function TeamBuilder({ members, assignment, names, onMove, onRename }: Readonly<TeamBuilderProps>): React.JSX.Element {
  const tr = useT();
  return (
    <Column gap="md">
      <Body size="small" muted>
        {tr.teams.hint}
      </Body>
      {names.map((teamName, team) => (
        <TeamCard
          key={team}
          team={team}
          name={teamName}
          members={members.map((member, index) => ({ member, index })).filter(({ index }) => assignment[index] === team)}
          onRename={(text) => onRename(team, text)}
          onMove={onMove}
        />
      ))}
    </Column>
  );
}

/** A team: its name to edit, and its members, or a warning while it has none. */
function TeamCard({ team, name, members, onRename, onMove }: Readonly<TeamCardProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Card style={{ padding: th.space.lg, gap: th.space.md, borderLeftWidth: TEAM_STRIPE_WIDTH_PT, borderLeftColor: playerColor(th, team).bg }}>
      <NameField
        variant="heading"
        bold
        value={name}
        onChangeText={onRename}
        placeholder={tr.teams.placeholder(team + 1)}
        label={tr.teams.nameA11y(team + 1)}
      />
      {members.length === 0 ? (
        <Body size="small" color={th.colors.danger}>
          {tr.teams.empty}
        </Body>
      ) : (
        <Row wrap gap="sm">
          {members.map(({ member, index }) => (
            <MemberChip key={index} member={member} onPress={() => onMove(index)} />
          ))}
        </Row>
      )}
    </Card>
  );
}

function MemberChip({ member, onPress }: Readonly<MemberChipProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={tr.teams.moveA11y(member.name)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: th.space.sm,
        minHeight: th.size.touch,
        paddingLeft: th.space.xs,
        paddingRight: th.space.md,
        borderRadius: th.radius.pill,
        backgroundColor: th.colors.surfaceAlt,
      }}
    >
      <Avatar
        name={member.name}
        color={member.color}
        image={member.avatar && AVATAR_IMAGES[member.avatar]}
        size={th.size.avatarSm}
        guest={!member.playerId}
      />
      <Body size="body" weight="semi">
        {member.name}
      </Body>
    </Tappable>
  );
}
