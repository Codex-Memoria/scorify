import React from 'react';
import { View } from 'react-native';
import { Check, Plus } from 'lucide-react-native';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { Theme } from '@/theme/theme.types';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { Avatar } from '@/ui/display/Avatar';
import { Body } from '@/ui/typography/Body';
import { Row } from '@/ui/layout/Row';
import type { TextScale } from '@/ui/layout/useTextScale';
import { useTextScale } from '@/ui/layout/useTextScale';
import type { Person, Seat } from '@/features/new-game/utils/lineUp';
import { Tappable } from '@/ui/buttons/Tappable';

/** The saved players, the seats taken, and what tapping them does. */
export interface SeatPickerProps {
  readonly people: readonly Person[];
  readonly seats: readonly Seat[];
  readonly onToggle: (person: Person) => void;
  readonly onRemoveGuest: (guest: Seat) => void;
  readonly onAdd: () => void;
}

interface SeatChoiceProps {
  readonly label: string;
  /** Whether the person is seated; the « Ajouter » choice seats no one, so it has none and reads as a button. */
  readonly selected?: boolean;
  readonly onPress: () => void;
  readonly children: React.ReactNode;
  /** Draws the label in the page's action colour, as the « Ajouter » choice. */
  readonly accent?: boolean;
  readonly a11yHint?: string;
}

/** Choices a row, fewer as text grows (decision 0014): the longest word under an avatar, « Hinzufügen », must fit one. */
const CHOICES_PER_ROW: Readonly<Record<TextScale, number>> = { regular: 5, large: 3, largest: 2 };
/** The tick overlaps the avatar's top right edge. */
const TICK_OFFSET_TOP_PT = -2;
const TICK_OFFSET_RIGHT_PT = -4;

/** Who sits at a new game's table: the saved players to pick, the guests already seated, and adding someone. */
export function SeatPicker({ people, seats, onToggle, onRemoveGuest, onAdd }: Readonly<SeatPickerProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const avatarSize = th.size.avatarLg;
  return (
    <Row wrap rowGap="sm">
      {people.map((p) => {
        const seated = seats.some((s) => s.playerId === p.id);
        return (
          <SeatChoice key={p.id} label={p.name} selected={seated} onPress={() => onToggle(p)}>
            <PlayerAvatar player={p} size={avatarSize} dim={!seated} />
          </SeatChoice>
        );
      })}
      {seats
        .flatMap((seat) => (seat.guestName ? [{ seat, guestName: seat.guestName }] : []))
        .map(({ seat, guestName }) => (
          <SeatChoice key={`guest-${guestName}`} label={guestName} selected onPress={() => onRemoveGuest(seat)} a11yHint={tr.newGame.removeGuest}>
            <Avatar name={guestName} color={seat.color} size={avatarSize} guest />
          </SeatChoice>
        ))}
      <SeatChoice label={tr.newGame.add} accent onPress={onAdd}>
        <View
          style={{
            width: avatarSize,
            height: avatarSize,
            borderRadius: avatarSize / 2,
            borderWidth: th.border.thick,
            borderStyle: 'dashed',
            borderColor: th.colors.pageAction.ring,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Plus size={th.size.iconLg} color={th.colors.pageAction.ink} strokeWidth={th.stroke.bold} />
        </View>
      </SeatChoice>
    </Row>
  );
}

/** A choice under its badge: a tick on the badge once seated, its name below. */
function SeatChoice({ label, selected, onPress, children, accent = false, a11yHint }: Readonly<SeatChoiceProps>): React.JSX.Element {
  const th = useTheme();
  const scale = useTextScale();
  const tickSize = th.size.iconLg;
  const toggles = selected !== undefined;
  return (
    <Tappable
      onPress={onPress}
      accessibilityRole={toggles ? 'checkbox' : 'button'}
      accessibilityState={toggles ? { checked: selected } : undefined}
      accessibilityLabel={label}
      accessibilityHint={a11yHint}
      style={{ width: `${100 / CHOICES_PER_ROW[scale]}%`, alignItems: 'center', gap: th.space.sm }}
    >
      <View>
        {children}
        {selected ? (
          <View
            style={{
              position: 'absolute',
              top: TICK_OFFSET_TOP_PT,
              right: TICK_OFFSET_RIGHT_PT,
              width: tickSize,
              height: tickSize,
              borderRadius: tickSize / 2,
              backgroundColor: th.colors.hero,
              borderWidth: th.border.thick,
              borderColor: th.colors.bg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Check size={th.size.iconSm} color={th.colors.stage.highlight} strokeWidth={th.stroke.heavy} />
          </View>
        ) : null}
      </View>
      {/* From the large tier on, a name wraps rather than being cut (decision 0014); at the regular size five fit a row. */}
      <Body
        size="footnote"
        weight="semi"
        color={choiceLabelColor(th, accent, selected ?? false)}
        numberOfLines={scale === 'regular' ? 1 : undefined}
        style={{ textAlign: 'center' }}
      >
        {label}
      </Body>
    </Tappable>
  );
}

function choiceLabelColor(th: Theme, accent: boolean, selected: boolean): string {
  if (accent) return th.colors.pageAction.ink;
  return selected ? th.colors.onBg : th.colors.onBgMuted;
}
