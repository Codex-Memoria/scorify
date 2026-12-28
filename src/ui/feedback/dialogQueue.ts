/** A button of a dialog: the key it resolves with, its text and how it is drawn. */
export interface DialogAction {
  readonly key: string;
  readonly text: string;
  readonly style?: 'cancel' | 'destructive' | 'default' | 'even';
  /** Marks the current option of a choice: the button is ticked and announced selected. */
  readonly selected?: boolean;
}

/** A dialog waiting in the queue, with the promise it settles when it closes. */
export interface QueuedDialog {
  readonly id: number;
  readonly title: string;
  readonly message: string;
  readonly actions: readonly DialogAction[];
  readonly resolve: (key: string | null) => void;
}

/** The dialogs waiting to be shown, one at a time, as an external store for `useSyncExternalStore`. */
export interface DialogQueue {
  /** Queues a dialog; resolves with the pressed action's key, or null if dismissed. */
  open(title: string, message: string, actions: readonly DialogAction[]): Promise<string | null>;
  /** Takes `dialog` off the queue and settles its promise with `key`. */
  close(dialog: QueuedDialog, key: string | null): void;
  /** The dialog at the front of the queue, the one on screen. */
  front(): QueuedDialog | undefined;
  subscribe(listener: () => void): () => void;
}

/** An empty dialog queue, one per `DialogProvider`. */
export function createDialogQueue(): DialogQueue {
  let queue: readonly QueuedDialog[] = [];
  let nextId = 0;
  const listeners = new Set<() => void>();
  const update = (next: readonly QueuedDialog[]) => {
    queue = next;
    listeners.forEach((listener) => listener());
  };

  return {
    open(title, message, actions) {
      return new Promise((resolve) => update([...queue, { id: nextId++, title, message, actions, resolve }]));
    },
    close(dialog, key) {
      update(queue.filter((d) => d.id !== dialog.id));
      dialog.resolve(key);
    },
    front: () => queue[0],
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
