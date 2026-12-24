/**
 * Version-adaptive session construction for the suite.
 *
 * DSH `0.2.3-alpha.4` split the session implementation out of
 * `@deepseek-ai/dsh-session` into `@deepseek-ai/dsh-session-store`, layered over
 * the new `@deepseek-ai/dsh-session-data` package; the package that used to
 * export the class now exports only its interface, types, and pure helpers
 * (including `foldSurface`). `0.3.0-alpha.1` moved the projection state cells
 * onto a `SessionDataService`: an `ArraySessionData` must be bound to the
 * service whose state registry holds the registered units, and the service's
 * context is what unit registration talks to.
 *
 * `verify:compat` pins one core tree per release, so this module resolves
 * whatever construction API the installed tree ships: the legacy
 * `Session.create` when `@deepseek-ai/dsh-session` still exports it, otherwise
 * the store's `Session.fromData` over an `ArraySessionData` log. On trees that
 * ship `SessionDataService`, the module also keeps a shared in-memory service
 * (with the store's state definitions mounted) so plain `Session.create` calls
 * can read projection state, and exposes `createSessionHarness()` for tests
 * that need a context owning both the projection registry and the service.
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
import { Context } from '@deepseek-ai/cordis'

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
  readonly SessionStore?: new (ctx: Context) => unknown
}

interface SessionDataModule {
  readonly ArraySessionData: new (log: unknown, service?: unknown) => unknown
  readonly SessionDataService?: SessionDataServiceCtor
}

/** Snapshot returned by the rc.3 `SessionDataService.getStates()`. */
export interface SessionStateSnapshotLike {
  readonly states: Record<string, unknown>
  readonly meta: Record<string, { readonly seq: number; readonly stateVersion: number | undefined }>
}

/** The subset of `SessionDataService` the probes rely on. */
export interface SessionDataServiceLike {
  register(definition: unknown): unknown
  create(id: SessionId, meta?: unknown, options?: { readonly seed?: readonly SessionEvent[] }): Promise<SessionDataLike>
  getStates(data: unknown, keys?: unknown): SessionStateSnapshotLike
}

interface SessionDataLike {
  readonly header: { readonly id: SessionId }
  getStates(keys?: unknown): SessionStateSnapshotLike
}

type SessionDataServiceCtor = new (ctx: Context) => SessionDataServiceLike

/** Checkpoint rows the suite asserts over a rewound log. */
export interface CheckpointRows {
  readonly [key: string]: { readonly ver: number; readonly seq: number; readonly val: unknown } | undefined
}

let MemorySessionDataService: SessionDataServiceCtor | undefined
let storeRef: StoreSessionModule | undefined
let fromDataRef: StoreSessionModule['Session']['fromData'] | undefined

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
  storeRef = store
  fromDataRef = store.Session.fromData
  let service: SessionDataServiceLike | undefined
  if (typeof data.SessionDataService === 'function') {
    const Base = data.SessionDataService
    class MemorySessionDataServiceImpl extends Base {
      protected createData(
        header: SessionHeader,
        options: { readonly seed?: readonly SessionEvent[]; readonly inheritedEventCount?: SessionLogOffset },
      ): Promise<unknown> {
        return Promise.resolve().then(() =>
          new data.ArraySessionData(
            checkSessionLog(header.id, header, options.seed, options.inheritedEventCount, 'snapshot'),
            this,
          ))
      }

      open(id: SessionId): Promise<never> {
        return Promise.reject(new Error(`no stored session "${id}"`))
      }
    }
    MemorySessionDataService = MemorySessionDataServiceImpl as unknown as SessionDataServiceCtor
    // One service whose context has the store mounted: the store registers the
    // `toolUpdates` / `requestHeader` / `requestContext` state definitions on
    // `ctx.sessionData`, which plain `Session.create` sessions then read.
    const sharedCtx = new Context()
    service = new MemorySessionDataService(sharedCtx)
    if (store.SessionStore !== undefined) await plug(sharedCtx, store.SessionStore)
  }
  create = (id, seed, header, inheritedEventCount, projections) =>
    store.Session.fromData(
      new data.ArraySessionData(checkSessionLog(id, header, seed, inheritedEventCount, 'snapshot'), service),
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

/**
 * A context that owns its own in-memory `sessionData` service (with the
 * store's state definitions mounted, on trees that need the service), plus a
 * factory creating sessions bound to that service so projection reads and
 * rewinds see the same state registry.
 */
export interface SessionHarness {
  readonly ctx: Context
  create(id: SessionId, seed?: readonly SessionEvent[]): Promise<Session>
  checkpointRows(session: Session): CheckpointRows
}

/**
 * Build a fresh context for projection probes. On legacy trees this is a bare
 * context; on `SessionDataService` trees it mounts a memory provider and the
 * store plugin so unit registration and session state reads resolve.
 */
export async function createSessionHarness(): Promise<SessionHarness> {
  const ctx = new Context()
  const fromData = fromDataRef
  const Store = storeRef?.SessionStore
  if (MemorySessionDataService !== undefined) {
    new MemorySessionDataService(ctx)
    if (Store !== undefined) await plug(ctx, Store)
  }
  const createInContext = async (id: SessionId, seed?: readonly SessionEvent[]): Promise<Session> => {
    if (MemorySessionDataService === undefined) return create(id, seed)
    const service = (ctx as unknown as { sessionData: SessionDataServiceLike }).sessionData
    const data = await service.create(id, {}, { seed })
    return fromData!(data, { mode: 'create' })
  }
  return {
    ctx,
    create: createInContext,
    checkpointRows: (session) => checkpointRowsOf(ctx, session),
  }
}

/**
 * Checkpoint rows for one session. Trees through 0.2.3 expose
 * `sessionProjections.checkpoint`; `0.3.0-alpha.1` removed that registry
 * method, so the rows are rebuilt from the session's state snapshot exactly as
 * the testkit's `checkpointRowsOf` helper does.
 */
export function checkpointRowsOf(ctx: Context, session: Session): CheckpointRows {
  const registry = (ctx as unknown as {
    sessionProjections?: { checkpoint?: (subject: Session) => CheckpointRows }
  }).sessionProjections
  if (typeof registry?.checkpoint === 'function') return registry.checkpoint(session)
  const view = (session as unknown as {
    readonlyView: () => { getStates: () => SessionStateSnapshotLike }
  }).readonlyView()
  const snapshot = view.getStates()
  const rows: Record<string, { ver: number; seq: number; val: unknown }> = {}
  for (const [key, meta] of Object.entries(snapshot.meta)) {
    if (meta.stateVersion === undefined) continue
    rows[key] = { ver: meta.stateVersion, seq: meta.seq, val: structuredClone(snapshot.states[key]) }
  }
  return rows
}

/** `ctx.plugin` with a runtime-resolved plugin constructor. */
async function plug(ctx: Context, plugin: unknown): Promise<unknown> {
  const run = ctx.plugin as unknown as (factory: unknown) => Promise<unknown>
  return await run.call(ctx, plugin)
}
