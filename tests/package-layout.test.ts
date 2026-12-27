/**
 * Publish-layout guard tests: the prebuilt tarball must stay portable and complete:
 *
 *  - `files` carries every install-time artifact and no repository-only doc;
 *  - the host bundle `lib/index.js` is external-clean: it imports only
 *    `@deepseek-ai/*` peers and `node:` builtins — no relative paths, no
 *    bare third-party dependencies that would break outside a checkout;
 *  - every `exports` subpath target exists on disk (prebuilt portability);
 *  - `devDependencies` never carry machine-local paths;
 *  - metadata that installers and the DSH registry read (main/types/dsh
 *    bundle patch/peer range) stays intact.
 */
import { access, readdir, readFile } from 'node:fs/promises'
import { dirname, isAbsolute, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// fileURLToPath: `URL.pathname` keeps a leading `/` on Windows (`/E:/...`),
// which `join` turns into a bogus `E:\E:\...` root.
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg: {
  name: string
  private?: boolean
  version: string
  main?: string
  types?: string
  type?: string
  icon?: string
  files?: string[]
  exports?: Record<string, unknown>
  scripts?: Record<string, string>
  dsh?: { bundle?: { patch?: string }; client?: { platform?: string; inject?: string[] } }
  peerDependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  engines?: Record<string, string>
} = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))

/** All specifiers imported by the prebuilt host entry. */
async function hostImports(): Promise<string[]> {
  const body = await readFile(join(root, pkg.main!), 'utf8')
  const specifiers: string[] = []
  for (const match of body.matchAll(/from\s+"([^"]+)"/g)) specifiers.push(match[1]!)
  return specifiers
}

async function exists(path: string): Promise<void> {
  await access(path)
}

describe('package layout', () => {
  it('ships every artifact the plugin needs at install time', () => {
    expect(pkg.name).toBe('dsh-nonead-prompt-rewind')
    expect(pkg.private).not.toBe(true)
    for (const entry of [
      'lib',
      'cordis.patch.yml',
      'docs/DETAIL.md',
      'docs/DETAIL.zh.md',
      'SECURITY.md',
      // Read by the harness as package resources, not only by the repository.
      'locale/*.json',
      'assets/icon.svg',
    ]) {
      expect(pkg.files, `files must include ${entry}`).toContain(entry)
    }
  })

  it('keeps repository-only documentation out of the tarball', () => {
    // `files` is an allowlist; the npm page renders the README itself and its
    // relative links resolve against the repository, so these need no bytes here.
    for (const entry of ['docs', 'assets/screenshots', 'CONTRIBUTING.md', 'CHANGELOG.md']) {
      expect(pkg.files, `${entry} must stay out of the tarball`).not.toContain(entry)
    }
  })

  it('exposes only declared entry points', () => {
    expect(pkg.main).toBe('lib/index.js')
    expect(pkg.types).toBe('lib/types/index.d.ts')
    expect(Object.keys(pkg.exports ?? {}).sort())
      .toEqual(['.', './client', './locale/*.json', './package.json'])
  })

  it('declares the display metadata the Plugins page reads', async () => {
    // The harness reads `icon` (a manifest-relative file, at most 256 KiB, one
    // of SVG/PNG/JPEG/WebP) and, through the exports map, `locale/<lang>.json`
    // carrying `meta.title` / `meta.description`.
    const icon = pkg.icon
    expect(icon).toMatch(/^\.\/(?!.*\.\.).*\.(svg|png|jpe?g|webp)$/)
    const bytes = await readFile(join(root, icon!.slice(2)))
    expect(bytes.byteLength).toBeLessThanOrEqual(256 * 1024)

    // Every shipped locale file is discovered from disk, so adding a language
    // needs no edit here. The two baseline locales must always be present.
    const localeDir = join(root, 'locale')
    const files = (await readdir(localeDir)).filter(file => file.endsWith('.json')).sort()
    expect(files).toEqual(expect.arrayContaining(['en.json', 'zh.json']))
    for (const file of files) {
      const raw = await readFile(join(localeDir, file), 'utf8')
      const locale = JSON.parse(raw) as { meta?: { title?: string; description?: string } }
      expect(locale.meta?.title, `${file} title`).toBeTruthy()
      expect(locale.meta?.description, `${file} description`).toBeTruthy()
      // Keep the shipped metadata uniform: two-space JSON plus a final newline.
      expect(raw, `${file} formatting`).toBe(`${JSON.stringify(locale, null, 2)}\n`)
    }
  })

  it('declares the DSH bundle patch and client injection', () => {
    expect(pkg.dsh?.bundle?.patch).toBe('./cordis.patch.yml')
    expect(pkg.dsh?.client?.platform).toBe('web')
    expect(pkg.dsh?.client?.inject?.length).toBeGreaterThan(0)
    expect(pkg.peerDependencies?.['@deepseek-ai/cordis']).toBeDefined()
  })

  it('keeps the host bundle external-clean (no relative or bare imports)', async () => {
    const specifiers = await hostImports()
    expect(specifiers.length).toBeGreaterThan(0)
    for (const specifier of specifiers) {
      const allowed = specifier.startsWith('@deepseek-ai/') || specifier.startsWith('node:')
      expect(allowed, `unexpected host import: ${specifier}`).toBe(true)
    }
  })

  it('ships prebuilt artifacts behind every export and dsh reference', async () => {
    await exists(join(root, 'lib/index.js'))
    await exists(join(root, 'lib/client.js'))
    await exists(join(root, 'lib/types/index.d.ts'))
    await exists(join(root, 'lib/types/client/index.d.ts'))
    await exists(join(root, pkg.dsh!.bundle!.patch!))
  })

  it('never pins machine-local devDependency paths', () => {
    for (const [name, specifier] of Object.entries(pkg.devDependencies ?? {})) {
      const local = isAbsolute(specifier)
        || /^(?:file|link):/u.test(specifier)
        || /^[A-Za-z]:[\\/]/u.test(specifier)
      expect(local, `devDependency ${name} must not use a machine-local path: ${specifier}`).toBe(false)
    }
  })

  it('keeps the engines range aligned with the CI matrix', () => {
    expect(pkg.engines?.node).toBe('>=24.9.0')
  })

  it('declares the adapted DSH range on the peer tuple', async () => {
    // release.md: since DSH 0.2.1-alpha.4 `engines.dsh` is the sole admission
    // criterion, so it declares the whole range — the floor on the peer tuple
    // plus an exclusive upper bound. The floor is read from the manifest so the
    // assertion survives a DSH line change.
    //
    // The declared range deliberately spans THREE lines (0.2.1.x through
    // 0.4.0.x): the host capability probe (§8.3 of docs/DEVELOPMENT-GUIDE.zh.md)
    // decides what works per version, so the exclusive bound may name any minor
    // from the floor's next one through the highest minor the matrix claims, in
    // either `.0-0` (excludes that minor) or `.1-0` (includes its whole patch
    // line) form, or one minor above the highest claimed minor in `.0-0` form
    // only — a ceiling that admits the whole claimed line's patch series and
    // reserves the next line without claiming any of its releases — and must
    // strictly exceed every claimed release. The bound is
    // checked against the matrix, not the pinned devDependencies, because
    // verify:compat rewrites those per release while this manifest rule must
    // hold on every pinned tree.
    const tuples = Object.entries(pkg.peerDependencies ?? {})
      .filter(([name]) => name.startsWith('@deepseek-ai/dsh-'))
      .map(([, peerRange]) => /\d+\.\d+\.\d+/.exec(peerRange)?.[0])
    expect(new Set(tuples).size, 'every dsh peer must name one tuple').toBe(1)
    const tuple = tuples[0]
    const [floorMajor, floorMinor] = (tuple ?? '').split('.')
    const script = await readFile(join(root, 'scripts/verify-compat.mjs'), 'utf8')
    const matrixBlock = /const CLAIMED_MATRIX = \[([\s\S]*?)\]/.exec(script)?.[1] ?? ''
    const matrix = [...matrixBlock.matchAll(/'([0-9][^']*)'/g)].map((match) => match[1]!)
    expect(matrix.length, 'CLAIMED_MATRIX must name at least one release').toBeGreaterThan(0)
    const claimedMax = Math.max(...matrix.map((version) => Number(version.split('.')[1])))
    const head = floorMajor === '0' ? '0' : String(Number(floorMajor) + 1)
    const ceilings: string[] = []
    for (let minor = Number(floorMinor) + 1; minor <= claimedMax + 1; minor += 1) {
      ceilings.push(`${head}.${minor}.0-0`)
      // `.1-0` admits the whole `minor` patch line, so it is only sound for a
      // minor the matrix actually claims; the extra `.0-0` form one minor above
      // reserves the next line without claiming any of its releases.
      if (minor <= claimedMax) ceilings.push(`${head}.${minor}.1-0`)
    }
    const declared = pkg.engines?.dsh
    const parsed = /^>=(\d+\.\d+\.\d+)(?:-[0-9A-Za-z.-]+)? <(\d+\.\d+\.\d+-0)$/.exec(declared ?? '')
    expect(parsed, `engines.dsh must bound the peer tuple, found ${String(declared)}`).not.toBeNull()
    expect(parsed?.[1]).toBe(tuple)
    expect(ceilings, `the ceiling must span the floor's next minor through one minor above the matrix's highest line, found ${String(parsed?.[2])}`).toContain(parsed?.[2])
    const bound = /^>=(\d+\.\d+\.\d+)(?:-[0-9A-Za-z.-]+)? <(\d+)\.(\d+)\.(\d+)-0$/.exec(declared ?? '')
    for (const version of matrix) {
      const v = /^(\d+)\.(\d+)\.(\d+)/.exec(version)
      expect(v, `matrix entry must be a version: ${version}`).not.toBeNull()
      const admits = bound !== null && (
        Number(bound[2]) > Number(v![1])
        || (Number(bound[2]) === Number(v![1])
          && (Number(bound[3]) > Number(v![2])
            || (Number(bound[3]) === Number(v![2]) && Number(bound[4]) > Number(v![3]))))
      )
      expect(admits, `engines.dsh ${String(declared)} must admit claimed release ${version}`).toBe(true)
    }
  })

  it('anchors the verified matrix to the declared floor', async () => {
    // The defect this pins: `engines.dsh` named a floor the default matrix did
    // not start at, so a release the range admitted was never run. The floor is
    // now the first claimed release, and the baseline every devDependency pins
    // must sit inside the matrix — otherwise `npm run check` verifies a tree no
    // claim covers.
    const script = await readFile(join(root, 'scripts/verify-compat.mjs'), 'utf8')
    const matrixBlock = /const CLAIMED_MATRIX = \[([\s\S]*?)\]/.exec(script)?.[1] ?? ''
    const matrix = [...matrixBlock.matchAll(/'([0-9][^']*)'/g)].map((match) => match[1]!)
    expect(matrix.length, 'CLAIMED_MATRIX must name at least one release').toBeGreaterThan(0)

    const floor = /^>=(\d+\.\d+\.\d+-[0-9A-Za-z.-]+) /.exec(pkg.engines?.dsh ?? '')?.[1]
    expect(floor, `engines.dsh must name a prerelease floor: ${String(pkg.engines?.dsh)}`).toBeTruthy()
    expect(matrix[0], 'the default matrix must start at the declared floor').toBe(floor)

    const baseline = (pkg.devDependencies?.['@deepseek-ai/dsh-session'] ?? '').replace(/^[~^]/, '')
    expect(matrix, 'the verified baseline must be a claimed release').toContain(baseline)

    const unclaimedBlock = /const RECORDED_UNCLAIMED = \[([\s\S]*?)\]/.exec(script)?.[1] ?? ''
    const unclaimed = [...unclaimedBlock.matchAll(/'([0-9][^']*)'/g)].map((match) => match[1]!)
    for (const version of unclaimed) {
      expect(matrix, `${version} is recorded unclaimed and cannot also be claimed`).not.toContain(version)
    }
  })

  it('verifies the cordis family at the version its peer floor names', () => {
    // The host bundles these itself, so they bind like a dsh package does: one
    // version on both sides, and the suite runs against exactly that version
    // instead of a nearby older copy.
    const peers: Record<string, string> = pkg.peerDependencies ?? {}
    const devs: Record<string, string> = pkg.devDependencies ?? {}
    for (const name of ['@deepseek-ai/cordis', '@deepseek-ai/schemastery']) {
      const peer = peers[name]
      expect(peer, `${name} must declare a peer floor`).toMatch(/^\^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u)
      expect(devs[name], `${name} must be installed at that floor`).toBe(peer?.slice(1))
    }
  })
})
