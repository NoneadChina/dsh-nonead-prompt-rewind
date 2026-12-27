# DSH release matrix

Which DSH core releases this plugin claims, and the evidence behind each claim.

`package.json` declares `engines.dsh` as `>=0.2.1-alpha.3 <0.5.0-0`. A range is a
promise, so every installable release inside it must typecheck and pass the
suite — the default matrix is **every** installable release in the range, not a
sample. `npm run verify:compat` is the machine that checks the promise: it pins
all `@deepseek-ai/dsh-*` dev dependencies to one release at a time, installs the
tree, runs the three TypeScript configs and vitest, then restores the baseline
`package.json` and install. Nothing about a run is left behind, including after
a failure.

```
npm run verify:compat                  # every claimed release (29)
npm run verify:compat -- 0.2.2-rc.5    # one release
npm run verify:compat -- --unclaimed   # only the recorded-out builds
npm run verify:compat -- --all         # claimed + recorded-out builds
```

## Why the floor is `0.2.1-alpha.3`

`0.2.1-alpha.1` and `0.2.1-alpha.2` install, typecheck and run, but they predate
the marker-aware token fold (`stateVersion 6`, which joined in
`0.2.1-alpha.3`). A rewind there publishes the cut surface's smaller token
figure — `12` where the pre-cut log says `48` in the `compat-gaps` G4 probe — so
a user would read spend they never saved. That is a host capability the plugin
cannot supply from outside. Rather than declare a range it cannot honour, those
two builds are **recorded unclaimed**: `npm run verify:compat -- --unclaimed`
re-measures them, their failure does not turn the run red, and the script says
so if they ever start passing.

`0.2.1-alpha.1` is additionally the only build in the line that never published
`@deepseek-ai/dsh-working-directory`, which `src/index.ts` imports as a type.

## Claimed releases — all 29 verified

| Release | Packages | Result | Notes |
| --- | --- | --- | --- |
| `0.2.1-alpha.3` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | Floor. The marker-aware token fold (`stateVersion 6`) is present from here. |
| `0.2.1-alpha.4` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.1-alpha.5` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.1-rc.1` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.1-rc.2` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.1-rc.3` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.1-rc.4` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.1-rc.5` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | First claimed release this plugin shipped against. |
| `0.2.2-alpha.2` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.2-alpha.3` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.2-rc.1` | `dsh-client-commands`, `dsh-error`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.2-rc.2` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | First build that shipped every package the plugin's dev tree then named — `dsh-client-commands` joined the tree only in the `0.4.0` line. |
| `0.2.2-rc.3` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.2-rc.4` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.2-rc.5` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | The version the desktop profile ships. |
| `0.2.3-alpha.1` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | |
| `0.2.3-alpha.2` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | Two things moved here: cordis `4.2` replaced the inherited `ctx.root` property with the symbol slot `ctx[Context.root]` (see the shim below), and the release added `dsh-brand`, `dsh-workspace`, `dsh-util-values` and `dsh-system-prompt` as peers of other packages — none is added to `devDependencies`, because nothing on the plugin's load path imports them and the suite resolves without them. |
| `0.2.3-alpha.3` | `dsh-client-commands`, `dsh-session-data`, `dsh-session-store` absent | pass | The previous baseline. The companion packages roll to cordis `4.2.0-alpha.2`, cosmokit `1.10.0-alpha.2` and schemastery `3.20.0-alpha.2`, and the `@deepseek-ai/dsh-*` line moves to `alpha.3`; nothing on the plugin load path changes contract, so the suite and the host verification pass with no source edit. |
| `0.2.3-alpha.4` | `dsh-client-commands` absent | pass | The `alpha` dist-tag at the time (previous baseline). The session implementation moves out of `@deepseek-ai/dsh-session` into the new `@deepseek-ai/dsh-session-store`, layered over the new `@deepseek-ai/dsh-session-data` package: `Session.create` is replaced by `Session.fromData` over an `ArraySessionData` log, and `foldSurface` moves with it (the old package keeps the interface and pure helpers). The companion packages roll to cordis `4.2.0-alpha.3`, cosmokit `1.10.0-alpha.3` and schemastery `3.20.0-alpha.3`. Nothing on the plugin's runtime path changes contract; the suite gains a version-adaptive constructor in `tests/session-core.ts`, so one tree still serves every claimed release. |
| `0.3.0-alpha.1` | `dsh-client-commands` absent | pass | Projection state cells move onto a `SessionDataService`: `ArraySessionData` must be constructed with the service that owns the registered units, and `sessionProjections.checkpoint` is removed. The plugin's runtime path reads sessions through the interface only, so the adaptation is confined to `tests/session-core.ts` (a memory service plus the store mounted for its state definitions; checkpoint rows rebuilt from `getStates()`) and `scripts/verify-host.mjs` (same service; no-op `sessions.flush` for sessions never entered into the real store). |
| `0.3.0-rc.1` | `dsh-client-commands` absent | pass | |
| `0.3.0-rc.2` | `dsh-client-commands` absent | pass | First run failed only on the pre-existing `snapshot-horizon` timing flake (the 35-anchor `horizonDays: 0` case raced the commit-path debounced prune); the test now configures `retentionDays: 0` on the store so both paths disable the horizon, and the release was re-verified green. |
| `0.3.0-rc.3` | `dsh-client-commands` absent | pass | Previous baseline; companion packages cordis `4.2.1`, cosmokit `1.10.1`, schemastery `3.20.1`. No source change beyond the `0.3.0-alpha.1` test harness adaptation. |
| `0.3.0-rc.4` | `dsh-client-commands` absent | pass | The `latest` dist-tag at the time. |
| `0.3.0-rc.5` | `dsh-client-commands` absent | pass | The `next` dist-tag at the time. |
| `0.4.0-alpha.1` | `dsh-client-commands` absent | pass | The previous baseline; the `alpha` dist-tag at the time. Companion packages unchanged. `dsh-agent` gains a transitive `dsh-brand` dependency (dev-only, off the plugin's load path). No source change beyond the `0.3.0-alpha.1` test harness adaptation. |
| `0.4.0-alpha.2` | complete | pass | The command-UI types split into a new `@deepseek-ai/dsh-client-commands` package: `dsh-client-ui-commands/client` re-exports `CommandDecoration` / `SelectOption` etc. from it and declares no dependency on it, so the plugin pins it as a devDependency (types-only; erased at build time). No source change. |
| `0.4.0-alpha.3` | complete | pass | The `alpha` dist-tag. |
| `0.4.0-rc.1` | complete | pass | Baseline (`devDependencies`); the `next` dist-tag. Companion packages roll to cordis `4.3.0`, cosmokit `1.11.0` and schemastery `3.21.0` (peers `^4.3.0` / `^3.21.0`). |

A missing package is a fact about that release, not about the plugin's runtime
contract: those packages are dev-only here (the plugin imports none of them at
runtime), so the install step keeps the baseline version of a package the
release never published and reports it as `absent` next to the row.

## Recorded unclaimed: `0.2.1-alpha.1`, `0.2.1-alpha.2`

| Release | Packages | Typecheck | Suite | Why it is not claimed |
| --- | --- | --- | --- | --- |
| `0.2.1-alpha.1` | `dsh-error`, `dsh-working-directory` absent | pass | 1 failure (`compat-gaps` G4) | Pre-`stateVersion 6`: the token breakdown follows the cut surface (`12`) instead of the pre-cut log (`48`). |
| `0.2.1-alpha.2` | `dsh-error` absent | pass | 1 failure (`compat-gaps` G4) | Same gap; `dsh-working-directory` returns, the token fold does not. |

Both are installable and load, which is why they are recorded rather than
deleted from the script: the difference is a measured fact, and
`npm run verify:compat -- --unclaimed` re-measures it.

## The 0.2.0 line: not claimed

`0.2.0-rc.2` typechecks — all three configs pass, which says the API surface the
plugin compiles against exists — but the suite has one recorded difference, and
the release is missing two packages:

| Release | Packages | Typecheck | Suite | Why it is not claimed |
| --- | --- | --- | --- | --- |
| `0.2.0-rc.2` | `@deepseek-ai/dsh-error`, `@deepseek-ai/dsh-working-directory` absent | pass | 1 failure (`compat-gaps` G4) | Same token-fold gap as the two `0.2.1` alphas above: the figure follows the cut surface, not the log. |

`0.2.0-rc.1` is the same line and is not separately claimed. Both 0.2.0
releases also predate `dsh-working-directory`, so the typecheck above only
proves the typings line up against the substituted baseline — it is not a claim
that the plugin loads there.

## The 0.3.0 and 0.4.0 lines: claimed (`0.3.0-alpha.1`, `rc.1` … `rc.5`, `0.4.0-alpha.1` … `rc.1`)

`npm view @deepseek-ai/dsh-session versions` lists ten releases in the declared
range beyond the 0.2.x lines: `0.3.0-alpha.1`, `0.3.0-rc.1` … `0.3.0-rc.5`, and
the `0.4.0` line `0.4.0-alpha.1` … `alpha.3`, `0.4.0-rc.1`. All ten are in
`CLAIMED_MATRIX`, each verified against its own pinned tree (three typecheck configs
plus the full suite), and `0.4.0-rc.1` is the `devDependencies` baseline. The 0.3.0
line was already admitted by `>=0.2.1-alpha.3 <0.3.1-0`; claiming `0.4.0-alpha.1`
moved the ceiling to `<0.4.1-0`, and claiming `0.4.0-rc.1` moved it to `<0.5.0-0`
in `engines.dsh` and on all 21 `@deepseek-ai/dsh-*` peer ranges.

The one contract change on the line is in `0.3.0-alpha.1`: projection state cells
moved onto a `SessionDataService`, so an `ArraySessionData` must be bound to the
service that owns the registered units and `sessionProjections.checkpoint` is
gone. The plugin's runtime path constructs no sessions and reads no projection
rows, so only the test harness (`tests/session-core.ts`) and `scripts/verify-host.mjs`
gained a version-adaptive branch: a memory `SessionDataService` subclass, the
store mounted so its `toolUpdates` / `requestHeader` / `requestContext` state
definitions exist, checkpoint rows rebuilt from `getStates()`, and a no-op
`sessions.flush` in the host harness where its bare sessions are never entered
into the real store. No further contract change appeared through `rc.5` or the
`0.4.0` line: the `0.4.0-alpha.2` package split (`dsh-client-commands`) is
types-only — the re-exported names and shapes are unchanged — so it needs the
devDependency pin, not a source edit.

## Compatibility shims

`main` carries one, and only because both sides of it are live in a claimed
release:

- **Attachment read** (`src/client/index.ts`). `0.2.2` takes the complete
  structured reference (`{ attachmentId, mediaType, bytes, width, height, name? }`);
  `0.2.1` takes the bare `AttachmentId`. The plugin's reader calls the
  structured form first and retries with the id when the host returns an error
  or throws, so an image-bearing refill works on both lines.

There is deliberately **no** root-context shim any more. 0.6.5 read
`ctx[Context.root]` and fell back to the inherited `ctx.root` so that the
host-RPC channel could re-base its service onto the application root; on
`0.2.3-alpha.2` that compiles but still does not mount the channel, because
`connection.rpc.handle` resolves `webServer` from the context the Connection
service is *read from*, and the root resolves no WebServer either. See
[U10 in audit.md](audit.md#u10--generic-rpc-route-registration-fails-from-a-plugin-scope)
for the invariant and the working registration.

Everything else is written against the structural faces the plugin declares for
itself, not against exported types, so a relocated or renamed upstream type does
not break the build.

## Related

- Incompatibility inventory and invariants: [audit.md](audit.md)
- Interfaces the plugin depends on: [../harness-reference.md](../harness-reference.md)
- Release and tag rules: [../release/release.md](../release/release.md)
