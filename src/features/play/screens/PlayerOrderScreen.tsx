import React, { useRef } from 'react';
import type { ListRenderItemInfo, ScrollViewInstance } from 'react-native';
import { FlatList } from 'react-native';
import { ChevronDown, ChevronUp, Dice5, UserMinus } from 'lucide-react-native';
import type { Participant } from '@/domain/game/types';
import { AddSeatSection } from '@/features/play/components/AddSeatSection';
import { MissingGameSheet } from '@/features/play/components/MissingGameSheet';
import type { JoinModel, PlayerOrderScreenModel } from '@/features/play/hooks/usePlayerOrderScreen';
import { usePlayerOrderScreen } from '@/features/play/hooks/usePlayerOrderScreen';
import { useParticipantName } from '@/hooks/useParticipantName';
import { useRoundWording } from '@/hooks/useRoundWording';
import { useT } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ParticipantAvatar } from '@/components/ParticipantAvatar';
import { Body } from '@/ui/typography/Body';
import { Button } from '@/ui/buttons/Button';
import { FocusedFieldProvider } from '@/ui/layout/FocusedFieldProvider';
import { Footer } from '@/ui/layout/Footer';
import { IconButton } from '@/ui/buttons/IconButton';
import { Column } from '@/ui/layout/Column';
import { Row } from '@/ui/layout/Row';
import { rowDivider } from '@/ui/layout/rowDivider';
import { Score } from '@/ui/typography/Score';
import { Screen } from '@/ui/layout/Screen';
import { useFooterActionStyle } from '@/ui/layout/useFooterActionStyle';
import { useTextScale } from '@/ui/layout/useTextScale';
import { useRevealFocusedField } from '@/ui/layout/useRevealFocusedField';
import { SheetHeader } from '@/ui/layout/SheetHeader';

interface OrderFooterProps {
  readonly screen: PlayerOrderScreenModel;
}

interface OrderListProps {
  readonly seats: readonly Participant[];
  readonly onMove: PlayerOrderScreenModel['move'];
  readonly onRemove: PlayerOrderScreenModel['remove'];
  readonly join: JoinModel | undefined;
}

interface OrderRowProps {
  readonly seat: Participant;
  readonly index: number;
  readonly count: number;
  readonly onMove: (index: number, direction: -1 | 1) => void;
  /** Takes the seat out of the game; undefined while the table cannot lose one. */
  readonly onRemove: ((seat: Participant) => void) | undefined;
}

/** Room for a two-digit place in the 15 pt mono face. */
const PLACE_WIDTH_PT = 22;

/** Playing order: who plays (and deals) after whom; moves apply at once. */
export default function PlayerOrderScreen(): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const words = useRoundWording();
  const screen = usePlayerOrderScreen();
  if (screen.kind === 'missing') return <MissingGameSheet title={tr.order.title} onClose={screen.close} />;
  const { seats, move, remove, join } = screen;
  return (
    <Screen
      tone="surface"
      avoidKeyboard
      header={<SheetHeader title={tr.order.title} action={tr.common.close} onAction={screen.close} />}
      footer={<OrderFooter screen={screen} />}
    >
      <Body size="small" muted style={{ paddingTop: th.space.md, paddingHorizontal: th.space.xl }}>
        {words.orderHint}
      </Body>
      <OrderList seats={seats} onMove={move} onRemove={remove} join={join} />
    </Screen>
  );
}

/** The way back to the game, beside the starter draw where the game offers one. */
function OrderFooter({ screen }: Readonly<OrderFooterProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const whoStartsStyle = useFooterActionStyle();
  const okStyle = useFooterActionStyle(screen.openWhoStarts ? 0.34 : undefined);
  return (
    <Footer>
      {screen.openWhoStarts ? (
        <Button
          label={tr.whoStarts.title}
          variant="secondary"
          icon={<Dice5 size={th.size.iconLg} color={th.colors.primary} strokeWidth={th.stroke.bold} />}
          onPress={screen.openWhoStarts}
          style={whoStartsStyle}
        />
      ) : null}
      <Button label={tr.common.ok} onPress={screen.close} style={okStyle} />
    </Footer>
  );
}

/** The seats in order, and under them the way to add one; the list keeps the guest's field above the footer. */
function OrderList({ seats, onMove, onRemove, join }: Readonly<OrderListProps>): React.JSX.Element {
  const th = useTheme();
  const scroller = useRef<ScrollViewInstance>(null);
  const reveal = useRevealFocusedField(scroller);
  return (
    <FocusedFieldProvider tracker={reveal.tracker}>
      <FlatList
        // The list's scroll view is only known once it has mounted.
        ref={(list) => {
          scroller.current = list?.getNativeScrollRef() ?? null;
        }}
        data={seats}
        keyExtractor={(seat) => seat.id}
        renderItem={({ item, index }: ListRenderItemInfo<Participant>) => (
          <OrderRow seat={item} index={index} count={seats.length} onMove={onMove} onRemove={onRemove} />
        )}
        ListFooterComponent={join ? <AddSeatSection join={join} /> : undefined}
        contentContainerStyle={{ paddingHorizontal: th.space.xl, paddingTop: th.space.sm, paddingBottom: th.space.xxxl }}
        onLayout={reveal.onViewportLayout}
      />
    </FocusedFieldProvider>
  );
}

/** A seat and its buttons, on its right or, from the large text sizes on (decision 0014), under it, so the name is read whole. */
function OrderRow({ seat, index, count, onMove, onRemove }: Readonly<OrderRowProps>): React.JSX.Element {
  const th = useTheme();
  const name = useParticipantName();
  const isStacked = useTextScale() !== 'regular';
  const who = (
    <>
      <Score size="callout" bold color={th.colors.textMuted} style={{ minWidth: PLACE_WIDTH_PT }}>
        {index + 1}
      </Score>
      <ParticipantAvatar seat={seat} size={th.size.avatarMd} />
      <Body weight="bold" style={{ flex: 1 }} numberOfLines={isStacked ? undefined : 1}>
        {name(seat)}
      </Body>
    </>
  );
  const actions = <OrderActions seat={seat} index={index} count={count} onMove={onMove} onRemove={onRemove} />;
  if (isStacked) {
    return (
      <Column paddingY="sm" style={rowDivider(th, index === count - 1)}>
        <Row align="center" gap="md">
          {who}
        </Row>
        <Row align="center" justify="flex-end" gap="md">
          {actions}
        </Row>
      </Column>
    );
  }
  return (
    <Row align="center" gap="sm" paddingY="sm" style={rowDivider(th, index === count - 1)}>
      {who}
      {actions}
    </Row>
  );
}

/** Takes the seat out of the game, or moves it up or down the order. */
function OrderActions({ seat, index, count, onMove, onRemove }: Readonly<OrderRowProps>): React.JSX.Element {
  const th = useTheme();
  const tr = useT();
  const name = useParticipantName();
  return (
    <>
      {onRemove ? (
        <IconButton label={tr.order.removeSeat(name(seat))} onPress={() => onRemove(seat)}>
          <UserMinus size={th.size.iconLg} color={th.colors.danger} strokeWidth={th.stroke.regular} />
        </IconButton>
      ) : null}
      <IconButton label={tr.common.moveUp(name(seat))} onPress={() => onMove(index, -1)} disabled={index === 0}>
        <ChevronUp size={th.size.iconLg} color={th.colors.text} strokeWidth={th.stroke.regular} />
      </IconButton>
      <IconButton label={tr.common.moveDown(name(seat))} onPress={() => onMove(index, 1)} disabled={index === count - 1}>
        <ChevronDown size={th.size.iconLg} color={th.colors.text} strokeWidth={th.stroke.regular} />
      </IconButton>
    </>
  );
}
