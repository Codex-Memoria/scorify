import type { StateCreator } from 'zustand';
import type { TemplateId } from '@/domain/game/ids';
import { compareTemplateAdds } from '@/domain/game/order';
import type { GameTemplate } from '@/domain/game/types';

/** The games the user saved, with their rules, in the order they were added. */
export interface TemplatesSlice {
  readonly templates: readonly GameTemplate[];
  /** Adds `template`, or replaces the one with its id, keeping the order they were added in. */
  putTemplate(template: GameTemplate): void;
  removeTemplate(id: TemplateId): void;
}

/** Builds the templates slice of the app's store. */
export const createTemplatesSlice: StateCreator<TemplatesSlice> = (set) => ({
  templates: [],
  putTemplate: (template) => set((s) => ({ templates: [...s.templates.filter((t) => t.id !== template.id), template].sort(compareTemplateAdds) })),
  removeTemplate: (id) => set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
});
