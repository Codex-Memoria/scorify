import { isObject, isString } from '@/lib/guards';

/**
 * What the error log keeps: enough to understand a crash, never scores or player names. The app's
 * messages name ids and steps, not values; values logged or thrown otherwise keep their kind only.
 */
export interface LogEntry {
  /** ISO 8601 timestamp, in UTC. */
  readonly at: string;
  /** Where it came from: a recorded or uncaught error, a fatal uncaught error, an unhandled promise rejection, a render error or console.error. */
  readonly kind: 'error' | 'fatal' | 'promise' | 'render' | 'console';
  readonly message: string;
  readonly stack?: string;
  /** The route on screen when it happened, e.g. `/game/[id]/round`. */
  readonly screen?: string;
}

/** A readable message and, for an Error, its stack. */
export interface ErrorDescription {
  readonly message: string;
  readonly stack?: string;
}

// Keyed by every kind, so adding one without listing it here fails to compile.
const KINDS: Record<LogEntry['kind'], true> = { error: true, fatal: true, promise: true, render: true, console: true };
const isKind = (v: unknown): v is LogEntry['kind'] => isString(v) && Object.hasOwn(KINDS, v);

const MAX_ENTRIES = 300;
const MAX_MESSAGE = 1000;
const MAX_STACK = 4000;

// Bounds a chain whose causes loop back on themselves.
const MAX_CAUSES = 5;

/**
 * The file may hold this many entries past the limit before it is rewritten: entries are appended to it,
 * and trimming in batches keeps each from costing a rewrite.
 */
const FILE_SLACK = 100;

/**
 * A bounded message from anything thrown or logged, plus the stack of an Error: an Error by its
 * name, message and causes, a string as written, any other value by its kind.
 */
export function describeError(value: unknown): ErrorDescription {
  if (value instanceof Error) {
    return { message: clip(errorText(value), MAX_MESSAGE), ...(value.stack ? { stack: clip(value.stack, MAX_STACK) } : {}) };
  }
  return { message: typeof value === 'string' ? clip(value, MAX_MESSAGE) : kindOf(value) };
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max)}…` : text);

/** An error's name and message, then those of each cause it chains; a batch's failures, held as a list of causes, each follow. */
function errorText(error: Error, depth = 0): string {
  const own = `${error.name}: ${error.message}`;
  if (error.cause === undefined || depth >= MAX_CAUSES) return own;
  const causes: readonly unknown[] = Array.isArray(error.cause) ? error.cause : [error.cause];
  return [own, ...causes.map((cause) => `Caused by: ${causeText(cause, depth + 1)}`)].join('\n');
}

function causeText(cause: unknown, depth: number): string {
  return cause instanceof Error ? errorText(cause, depth) : describeError(cause).message;
}

/** A value's kind only, such as `[object]`: a rejected or logged value may hold scores or names. */
function kindOf(value: unknown): string {
  if (value === null) return '[null]';
  return Array.isArray(value) ? '[array]' : `[${typeof value}]`;
}

/**
 * console.error arguments as one entry: every argument, an Error included, joins into the message and the first Error gives the stack.
 * Only a leading string stays text (the message or React's format); the strings substituted into it may hold names, so they keep their kind only.
 */
export function describeConsole(args: readonly unknown[]): ErrorDescription {
  const error = args.find((a): a is Error => a instanceof Error);
  const message = args.map((arg, i) => (typeof arg === 'string' && i > 0 ? kindOf(arg) : describeError(arg).message)).join(' ');
  const stack = error ? describeError(error).stack : undefined;
  return { message: clip(message, MAX_MESSAGE), ...(stack === undefined ? {} : { stack }) };
}

/** The newest entries up to the limit. */
export function newestEntries(entries: readonly LogEntry[], max = MAX_ENTRIES): LogEntry[] {
  return entries.length > max ? entries.slice(entries.length - max) : [...entries];
}

/** Adds an entry and drops the oldest ones past the limit. */
export function appendEntry(entries: readonly LogEntry[], entry: LogEntry, max = MAX_ENTRIES): LogEntry[] {
  return newestEntries([...entries, entry], max);
}

/** Whether a file of `lineCount` entries is past the limit and its slack, and wants rewriting down to the limit. */
export function isFileOversized(lineCount: number): boolean {
  return lineCount > MAX_ENTRIES + FILE_SLACK;
}

/** One entry per line in the stored file; a damaged line is skipped and counted, the others are kept. */
export function parseLog(text: string): { readonly entries: LogEntry[]; readonly skipped: number } {
  const lines = text.split('\n').filter(Boolean);
  const entries = lines.flatMap((line) => {
    try {
      return entryOf(JSON.parse(line));
    } catch {
      // A line cut by a crash mid-write is not JSON: it counts as skipped below.
      return [];
    }
  });
  return { entries, skipped: lines.length - entries.length };
}

/** An entry rebuilt from a stored line's value, or none when the value is not an entry. */
function entryOf(value: unknown): LogEntry[] {
  if (!isObject(value) || !isString(value.at) || !isKind(value.kind) || !isString(value.message)) return [];
  const { at, kind, message, stack, screen } = value;
  return [{ at, kind, message, ...(isString(stack) && { stack }), ...(isString(screen) && { screen }) }];
}

/** The stored file: one JSON entry per line, as `parseLog` reads it back. */
export const serializeLog = (entries: readonly LogEntry[]): string => entries.map((e) => JSON.stringify(e)).join('\n') + (entries.length ? '\n' : '');

/** The shared text: the diagnostics header, then the newest entries first. */
export function formatLog(entries: readonly LogEntry[], header: string): string {
  const body = [...entries]
    .reverse()
    .map((e) => [`[${e.at}] ${e.kind.toUpperCase()}${e.screen ? ` · ${e.screen}` : ''}`, e.message, e.stack].filter(Boolean).join('\n'));
  return [header, `${entries.length} entries`, ...body].join('\n\n') + '\n';
}
