import React, { useEffect } from 'react';
import { describe, expect, it } from '@jest/globals';
import { act } from '@testing-library/react-native';
import { renderApp } from '@/test/render';
import { required } from '@/test/required';
import { variantOfAction } from '@/ui/feedback/dialogActions';
import type { DialogAction, DialogQueue } from '@/ui/feedback/dialogQueue';
import { useDialogQueue } from '@/ui/feedback/DialogProvider';
import type { Dialogs } from '@/ui/feedback/useDialogs';
import { useDialogs } from '@/ui/feedback/useDialogs';

interface Probed {
  readonly dialogs: Dialogs;
  readonly queue: DialogQueue;
}

let probed: Probed | undefined;

/** Hands the test the dialogs and the queue of the app it is rendered in. */
function Probe(): null {
  const dialogs = useDialogs();
  const queue = useDialogQueue();
  useEffect(() => {
    probed = { dialogs, queue };
  }, [dialogs, queue]);
  return null;
}

/** Asks `confirm` with `look` and returns the buttons the user is offered, then answers so nothing stays queued. */
async function buttonsOfConfirm(look?: Parameters<Dialogs['confirm']>[3]): Promise<readonly DialogAction[]> {
  await renderApp(<Probe />);
  const { dialogs, queue } = required(probed, 'probe');
  let answer: Promise<boolean> = Promise.resolve(false);
  await act(async () => {
    answer = dialogs.confirm('Terminer la partie ?', 'Le classement devient final.', 'Terminer', look);
  });
  const front = required(queue.front(), 'queued dialog');
  const buttons = front.actions;
  await act(async () => queue.close(front, 'cancel'));
  await answer;
  return buttons;
}

/** Asks `choose` among `actions` and returns the buttons the user is offered, then cancels so nothing stays queued. */
async function buttonsOfChoose(actions: Parameters<Dialogs['choose']>[2]): Promise<readonly DialogAction[]> {
  await renderApp(<Probe />);
  const { dialogs, queue } = required(probed, 'probe');
  let answer: Promise<string | null> = Promise.resolve(null);
  await act(async () => {
    answer = dialogs.choose('Vue', '', actions);
  });
  const front = required(queue.front(), 'queued dialog');
  const buttons = front.actions;
  await act(async () => queue.close(front, '__cancel'));
  await answer;
  return buttons;
}

describe('useDialogs choose', () => {
  it('queues the options as plain buttons when none says it is selected', async () => {
    expect(await buttonsOfChoose([{ key: 'table', text: 'Tableau' }])).toEqual([
      { key: '__cancel', text: 'Annuler', style: 'cancel' },
      { key: 'table', text: 'Tableau', style: 'default' },
    ]);
  });

  it('queues the selected mark of the options that carry one', async () => {
    expect(
      await buttonsOfChoose([
        { key: 'table', text: 'Tableau', selected: true },
        { key: 'chart', text: 'Graphique', selected: false },
      ])
    ).toEqual([
      { key: '__cancel', text: 'Annuler', style: 'cancel' },
      { key: 'table', text: 'Tableau', style: 'default', selected: true },
      { key: 'chart', text: 'Graphique', style: 'default', selected: false },
    ]);
  });
});

describe('useDialogs confirm', () => {
  it('asks in red with the common « Annuler » by default, like a deletion', async () => {
    expect(await buttonsOfConfirm()).toEqual([
      { key: 'cancel', text: 'Annuler', style: 'cancel' },
      { key: 'confirm', text: 'Terminer', style: 'destructive' },
    ]);
  });

  it('asks with its own cancel words and a plain button when the look says nothing is destroyed', async () => {
    expect(await buttonsOfConfirm({ cancelText: 'Revenir au tour', destructive: false })).toEqual([
      { key: 'cancel', text: 'Revenir au tour', style: 'cancel' },
      { key: 'confirm', text: 'Terminer', style: 'default' },
    ]);
  });

  it('asks with two buttons drawn alike when no answer may be pushed', async () => {
    const buttons = await buttonsOfConfirm({ cancelText: 'Non merci', destructive: false, isEven: true });

    expect(new Set(buttons.map(({ style }) => variantOfAction(style)))).toEqual(new Set(['secondary']));
  });
});

describe('useDialogs alert', () => {
  it('tells with a single « OK », which asks nothing', async () => {
    await renderApp(<Probe />);
    const { dialogs, queue } = required(probed, 'probe');

    await act(async () => dialogs.alert('Échec', 'La partie n’a pas été enregistrée.'));

    const front = required(queue.front(), 'queued dialog');
    expect(front.actions).toEqual([{ key: 'ok', text: 'OK' }]);
    await act(async () => queue.close(front, 'ok'));
  });
});
