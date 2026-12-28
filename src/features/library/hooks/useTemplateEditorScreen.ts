import { useEffect, useState } from 'react';
import { usePreventRemove, useRouter } from 'expo-router';
import { catalogDraft, catalogGameOf, getCatalogGame, withCatalogSheet } from '@/catalog/entries';
import type { CatalogGame } from '@/catalog/types';
import type { Locale } from '@/lib/format';
import type { Counting } from '@/domain/game/counting';
import { canChooseCounting, countingOf, maximumSeats, minimumSeats } from '@/domain/game/counting';
import type { TemplateId } from '@/domain/game/ids';
import { toTemplateId } from '@/domain/game/ids';
import { moveBound } from '@/domain/game/playerRange';
import { DEFAULT_RULES } from '@/domain/game/scoring';
import type { GameTemplate, TemplateDraft } from '@/domain/game/types';
import { useAction } from '@/hooks/useAction';
import { useLatestState } from '@/hooks/useLatestState';
import type { DomainErrorKey } from '@/domain/errors';
import { DomainError } from '@/domain/errors';
import { sameData } from '@/lib/equal';
import { useI18n, useT } from '@/i18n';
import { useServices } from '@/hooks/useServices';
import { useTemplate } from '@/store/selectors';
import { announce } from '@/ui/feedback/useAnnounce';
import { useDialogs } from '@/ui/feedback/useDialogs';
import { useRouteId, useRouteParam } from '@/hooks/useRouteParam';
import type { PointRaceEdit } from '@/components/PerPointRules';
import { rulesEditOf } from '@/utils/rulesEdit';
import type { DraftPatch } from '@/features/library/utils/templateDraft';
import {
  lowerStep,
  raiseStep,
  roundLimitSwitched,
  scoreStepChosen,
  targetSwitched,
  withDraftCounting,
  withPatch,
} from '@/features/library/utils/templateDraft';

/** Merges a change into the game being edited; one built on what the draft holds is a function of it, so quick presses add up. */
export type UpdateDraft = (change: DraftPatch | ((latest: TemplateDraft) => DraftPatch)) => void;

/** One step down and one step up of a stepper. */
export interface Stepper {
  readonly lower: () => void;
  readonly raise: () => void;
}

/** The game being edited, its steppers, and the editor's actions. */
export interface TemplateEditorScreenState {
  readonly draft: TemplateDraft;
  /** Why the last save was refused, told under the name until the draft changes. */
  readonly saveError: string | undefined;
  /** The last save was refused for a sheet line left unnamed, which its field then shows. */
  readonly isLineNameRefused: boolean;
  /** The route names a saved game rather than `new`. */
  readonly isSaved: boolean;
  /** A game made from scratch: neither saved nor a catalogue game being adapted. */
  readonly isNew: boolean;
  readonly update: UpdateDraft;
  /** How rounds are counted: in points unless its calculator says otherwise (countingOf). */
  readonly counting: Counting;
  /** Whether the counting can change: not when the game's own calculator decides (Tarot, Belote…). */
  readonly canChooseCounting: boolean;
  readonly setCounting: (counting: Counting) => void;
  /** What a press is worth and the target of a game counted point by point. */
  readonly pointRace: PointRaceEdit;
  /** Switches the target on, at the usual one (a few wins, or the score of the win condition), or off. */
  readonly switchTarget: (on: boolean) => void;
  /** Switches the round limit on, at the usual limit, or off. */
  readonly switchRoundLimit: (on: boolean) => void;
  readonly scoreStep: Stepper;
  readonly minPlayers: Stepper;
  readonly maxPlayers: Stepper;
  readonly save: () => void;
  readonly remove: () => void;
  /** Leaves the editor, the changes left unsaved. */
  readonly back: () => void;
}

const EMPTY: TemplateDraft = { name: '', ...DEFAULT_RULES };

/**
 * A game's draft until it is saved, its steppers and its deletion (decision 0007): it starts from the
 * saved game, the catalogue game of the route (`catalogId`, with `id=new`) or the default rules.
 */
export function useTemplateEditorScreen(): TemplateEditorScreenState {
  const router = useRouter();
  const { locale } = useI18n();
  const id = toTemplateId(useRouteId());
  const existing = useTemplate(id);
  const catalogGame = getCatalogGame(useRouteParam('catalogId'));
  const [initial] = useState<TemplateDraft>(() => startingDraft(existing, catalogGame, locale));
  const { drawn: draft, latest, set } = useLatestState<TemplateDraft>(() => initial);
  // What a save was refused for belongs to the draft it was tried on: any change to the draft takes it down.
  const [refusal, setRefusal] = useState<{ readonly draft: TemplateDraft; readonly key: DomainErrorKey } | undefined>();
  const update: UpdateDraft = (change) => set(withPatch(latest(), typeof change === 'function' ? change(latest()) : change));
  const isNew = existing === undefined && catalogGame === undefined;
  const changed = !sameData(draft, initial);
  const isUntouchedCatalogGame = existing === undefined && catalogGame !== undefined && !changed;
  // A game made by hand takes its guide, open under the editor, with it (decision 0021).
  const afterDelete: Leaving = existing && !catalogGameOf(existing) ? 'dismissAll' : 'back';
  const close = useLeaveGuard(changed);
  return {
    draft,
    isSaved: existing !== undefined,
    isNew,
    update,
    counting: countingOf(draft),
    canChooseCounting: canChooseCounting(draft),
    setCounting: (counting) => set(withDraftCounting(latest(), counting)),
    pointRace: pointRaceOf(draft, latest, update),
    switchTarget: (on) => update((d) => targetSwitched(d, on)),
    switchRoundLimit: (on) => update(roundLimitSwitched(on)),
    ...useSteppers(latest, update),
    ...useRefusalTexts(refusal?.draft === draft ? refusal.key : undefined),
    ...useTemplateActions({ id, draft, isUntouchedCatalogGame, afterDelete }, (key) => setRefusal({ draft, key }), close),
    back: () => router.back(),
  };
}

/** What the screen shows of the rule the draft was refused for, if any. */
function useRefusalTexts(refused: DomainErrorKey | undefined): Pick<TemplateEditorScreenState, 'saveError' | 'isLineNameRefused'> {
  const tr = useT();

  return { saveError: refused && tr.errors[refused], isLineNameRefused: refused === 'sheetLineNameRequired' };
}

/** The point race as drawn, its changes starting from the draft as it stands: two quick presses move the target two steps. */
function pointRaceOf(drawn: TemplateDraft, latest: () => TemplateDraft, update: UpdateDraft): PointRaceEdit {
  const edit = (): PointRaceEdit => rulesEditOf(latest(), latest(), true, update);

  return {
    rules: drawn,
    setPressWorth: (step) => edit().setPressWorth(step),
    stepTarget: (direction) => edit().stepTarget(direction),
    addTarget: () => edit().addTarget(),
  };
}

/**
 * The score step and player bounds, one step at a time from the draft as it stands, so two quick presses make two steps;
 * a stepper's value sits beside its buttons, read by no field, so the new one is said.
 */
function useSteppers(latest: () => TemplateDraft, update: UpdateDraft): Pick<TemplateEditorScreenState, 'scoreStep' | 'minPlayers' | 'maxPlayers'> {
  const tr = useT();
  const stepTo = (scoreStep: number): void => {
    update((draft) => scoreStepChosen(draft, scoreStep));
    announce(tr.common.labelled(tr.template.step, tr.format.score(scoreStep)));
  };
  const moveTo = (patch: Pick<GameTemplate, 'minPlayers' | 'maxPlayers'>): void => {
    update(patch);
    announce(`${tr.common.labelled(tr.template.min, String(patch.minPlayers))}, ${tr.common.labelled(tr.template.max, String(patch.maxPlayers))}`);
  };
  // A bound stops at the fewest seats the game takes, two for a finish order, and at the most, six cards for a point race.
  const move = (bound: 'minPlayers' | 'maxPlayers', by: -1 | 1): void => {
    const draft = latest();
    const next = moveBound(draft, bound, by);
    const isWithin = next.minPlayers >= minimumSeats(draft) && next.maxPlayers <= maximumSeats(draft);
    moveTo(isWithin ? next : { minPlayers: draft.minPlayers, maxPlayers: draft.maxPlayers });
  };
  return {
    scoreStep: { lower: () => stepTo(lowerStep(latest().scoreStep)), raise: () => stepTo(raiseStep(latest().scoreStep)) },
    minPlayers: { lower: () => move('minPlayers', -1), raise: () => move('minPlayers', 1) },
    maxPlayers: { lower: () => move('maxPlayers', -1), raise: () => move('maxPlayers', 1) },
  };
}

/** How the editor leaves: back to the screen under it, or back to the tab, closing the game's guide too. */
type Leaving = 'back' | 'dismissAll';

/** The game being saved or deleted: its id, its draft, whether it is a catalogue game left as it started, and how deleting it leaves. */
interface TemplateActionsInput {
  readonly id: TemplateId;
  readonly draft: TemplateDraft;
  readonly isUntouchedCatalogGame: boolean;
  readonly afterDelete: Leaving;
}

/**
 * Leaving with changed rules asks first (HIG Sheets: « If people have unsaved changes… let them confirm »).
 * The returned close lifts the guard before leaving: otherwise the guard would also stop Expo Router's back and dismissAll.
 */
function useLeaveGuard(changed: boolean): (how: Leaving) => void {
  const tr = useT();
  const dialogs = useDialogs();
  const router = useRouter();
  const [leaving, setLeaving] = useState<Leaving | undefined>();
  // Android's own editors ask with a title alone (Contacts: « Discard changes? »): the dialog shows no empty message.
  const [confirmLeave] = useAction(async (leave: () => void) => {
    if (await dialogs.confirm(tr.template.leaveTitle, '', tr.template.leaveConfirm)) leave();
  });
  usePreventRemove(changed && leaving === undefined, ({ repeat }) => confirmLeave(repeat));
  // Declared after the guard, so the guard is lifted in the same commit before leaving.
  useEffect(() => {
    if (leaving === 'back') router.back();
    if (leaving === 'dismissAll') router.dismissAll();
  }, [leaving, router]);
  return setLeaving;
}

/** What the editor starts from: the saved game, on its catalogue sheet where it names no lines, else the catalogue's or a blank one. */
function startingDraft(existing: GameTemplate | undefined, catalogGame: CatalogGame | undefined, locale: Locale): TemplateDraft {
  if (existing) return withCatalogSheet(existing, catalogGameOf(existing));

  return catalogGame ? catalogDraft(catalogGame, locale) : EMPTY;
}

/**
 * Saves the draft, closing the editor once saved, and deletes the saved game, closing it once confirmed;
 * a catalogue game left as it started has nothing to save.
 * @param refuse - gets the rule the draft breaks, to tell under the name what is missing.
 * @param close - leaves the editor past its guard.
 */
function useTemplateActions(
  { id, draft, isUntouchedCatalogGame, afterDelete }: Readonly<TemplateActionsInput>,
  refuse: (key: DomainErrorKey) => void,
  close: (how: Leaving) => void
): Pick<TemplateEditorScreenState, 'save' | 'remove'> {
  const tr = useT();
  const dialogs = useDialogs();
  const { templates } = useServices();
  // Guarded: a double tap on OK would close the editor and then the screen under it. A rule the
  // draft breaks says what is missing; any other failure goes to useAction's generic alert.
  const [save] = useAction(
    async () => {
      try {
        if (!isUntouchedCatalogGame) await templates.save(draft);
      } catch (e) {
        if (!(e instanceof DomainError)) throw e;
        refuse(e.key);
        return;
      }
      close('back');
    },
    { fallback: tr.errors.saveFailed }
  );
  const [remove] = useAction(async () => {
    if (!(await dialogs.confirm(tr.template.deleteTitle(draft.name), tr.template.deleteBody, tr.common.delete))) return;
    await templates.delete(id);
    close(afterDelete);
  });
  return { save, remove };
}
