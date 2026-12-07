/**
 * Version-adaptive session construction for the suite.
 *
 * DSH `0.2.3-alpha.4` split the session implementation out of
 * `@deepseek-ai/dsh-session` into `@deepseek-ai/dsh-session-store`, layered over
 * the new `@deepseek-ai/dsh-session-data` package; the package that used to
 * export the class now exports only its interface, types, and pure helpers
 * (including `foldSurface`). `verify:compat` pins one core tree per release, so
 * this module resolves whatever construction API the installed tree ships:
 * the legacy `Session.create` when `@deepseek-ai/dsh-session` still exports it,
 * otherwise the store's `Session.fromData` over an `ArraySessionData` log.
 *
 * The two specifiers assembled below are computed at runtime on purpose: only
 * the `0.2.3-alpha.4` tree installs those packages, and a static specifier would
 * make the older matrix entries fail to resolve them during typecheck.
 */
import type {
  Session as SessionInterface,
  SessionEvent,
  SessionHeader,
  SessionId,
  SessionLogOffset,
  SessionMessageProjection,
  SurfaceFoldResult,
} from '@deepseek-ai/dsh-session'

/** The session contract every supported tree shares. */
export type Session = SessionInterface

const SESSION_STORE = ['@deepseek-ai', 'dsh-session-store'].join('/')
const SESSION_DATA = ['@deepseek-ai', 'dsh-session-data'].join('/')

type CreateSession = (
  id: SessionId,
  seed?: readonly SessionEvent[],
  header?: SessionHeader,
  inheritedEventCount?: SessionLogOffset,
  projections?: readonly SessionMessageProjection[],
) => Session

type FoldSurface = (
  events: readonly SessionEvent[],
  projections?: readonly SessionMessageProjection[],
) => SurfaceFoldResult

interface LegacySessionModule {
  readonly Session?: { create?: CreateSession }
  readonly foldSurface?: FoldSurface
  readonly checkSessionLog?: (
    id: SessionId,
    header: SessionHeader | undefined,
    seed: readonly SessionEvent[] | undefined,
    inheritedEventCount: SessionLogOffset | undefined,
    mode: 'snapshot',
  ) => unknown
}

interface StoreSessionModule {
  readonly Session: {
    fromData: (
      data: unknown,
      options: { mode: 'create'; projections?: readonly SessionMessageProjection[] },
    ) => Session
  }
  readonly foldSurface: FoldSurface
}

interface SessionDataModule {
  readonly ArraySessionData: new (log: unknown) => unknown
}

const legacy = (await import('@deepseek-ai/dsh-session')) as unknown as LegacySessionModule

let create: CreateSession
let fold: FoldSurface

const legacyCreate = legacy.Session?.create
if (typeof legacyCreate === 'function') {
  create = legacyCreate
  fold = legacy.foldSurface!
} else {
  const store = (await import(/* @vite-ignore */ SESSION_STORE)) as StoreSessionModule
  const data = (await import(/* @vite-ignore */ SESSION_DATA)) as SessionDataModule
  const checkSessionLog = legacy.checkSessionLog!
  create = (id, seed, header, inheritedEventCount, projections) =>
    store.Session.fromData(
      new data.ArraySessionData(checkSessionLog(id, header, seed, inheritedEventCount, 'snapshot')),
      { mode: 'create', projections },
    )
  fold = store.foldSurface
}

/**
 * Construct a session with the arguments the suite has always used:
 * `Session.create(id)` starts an empty session, `Session.create(id, events)`
 * replays an existing log, and the optional header, inherited-count, and
 * projections arguments mirror the legacy signature.
 */
export const Session = { create }

/** Replay a complete log through the canonical surface fold. */
export const foldSurface = fold
