#!/usr/bin/env node
/**
 * Smoke test of the packed `@empathyco/x-components` tarball in host applications. It installs the
 * tarballs (and the ones of its workspace dependencies) in a throwaway host with `npm`, bundles a
 * minimal app with Vite, and runs the bundle in JSDOM. The hosts are:
 *
 * - `without-pinia`: the host does not declare `pinia`. The package must still be resolved, as it
 *   is a dependency of x-components, and the plugin must create its own instance.
 * - `with-pinia-<version>`: the host has its own Pinia installed in the app, once per major of the
 *   supported range. There must be a single copy of `pinia`, the plugin must reuse the instance of
 *   the host, and must not install it again.
 * - `device-without-pinia`: the host does not declare `pinia` but uses the `device` module, which
 *   has a Pinia store. The bundle must contain Pinia code (a single copy, the one of x-components),
 *   the wire and a raw commit must reach the store, and the size difference with `without-pinia` is
 *   reported. `without-pinia` is the negative control: it must not contain Pinia code.
 * - `with-pinia-<version>` also uses the `device` module: its state must live in the Pinia of the
 *   host (`x/device`), shared with `XPlugin.store.state.x.device`.
 * - `with-pinia-<version>-dev`: the same host built in development, the negative control of the
 *   warning about a Pinia installed after X: with Pinia installed before X it must not appear.
 * - `pinia-after-x-<version>`: the host installs its Pinia after X. The plugin keeps its private
 *   instance, the module state lives in the private instance and keeps working, and X warns
 *   (development build) that Pinia must be installed before X. The Pinia of the host does not get
 *   the `x/device` store.
 * - `ai-chat`: the default setup of `/ai-chat` (`AiChat` with a `#result` slot), loaded lazily in
 *   its own chunk, with a mock agent. The chat must answer and render the result of an A2UI surface
 *   in the slot. It also checks the bundle budget of the AI chat: our own code in its chunk (the
 *   code of the `@empathyco` packages that only the AI chat needs) must not exceed 25 kB gzip. The
 *   official AG-UI client and its dependencies (`@ag-ui/*`, zod, fast-json-patch…) are not counted:
 *   their size is accepted and reported, so an upgrade that makes them grow is visible. The other
 *   third-party packages of the chunk (the Markdown parser…) are reported too.
 *
 * The bundle of the `without-pinia` host must not contain Pinia code (a module with a Pinia store
 * brings it). The bundles of the hosts that do not import `/ai-chat` must not contain the Markdown
 * parser of the `ai-chat` module (`markdown-exit`) either.
 *
 * Besides running the app, it type checks a file that imports the public types of the package with
 * `skipLibCheck: false`, so type imports that do not resolve in the host are detected.
 *
 * Set SMOKE_PACKED_NO_BUILD=1 to skip the build step and use the tarballs that already exist (CI
 * uses this, because its "Install Build & Pack" step already built and packed every package).
 *
 * Set SMOKE_PACKED_KEEP=1 to keep the temporary directories of the hosts.
 *
 * Set SMOKE_PACKED_HOSTS to a comma-separated list of hosts to only check them, for example
 * `SMOKE_PACKED_HOSTS=ai-chat`.
 *
 * TODO: temporary safety net of the Vuex to Pinia migration (https://github.com/empathyco/x/issues/2210).
 * Keep this test until the migration is finished. Once it is done, move the `ai-chat` host (the
 * AI chat bundle budget) to a permanent test, and remove the rest of this script (or the whole
 * script, the `smoke:packed-hosts` script of the root `package.json` and its step in
 * `.github/workflows/ci.yml`).
 */
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const repoRoot = join(fileURLToPath(new URL('../../', import.meta.url)))
const packagesDir = join(repoRoot, 'packages')
const xComponentsDir = join(packagesDir, 'x-components')
const workspaceDependencies = ['x-adapter', 'x-adapter-platform', 'x-types', 'x-utils']

const errors = []
const MAX_LAYER_OVERHEAD_BYTES = 6 * 1024
const hostDirs = new Set()
const bundleSizes = {}

// The temporary hosts of a failed check are kept on purpose, but not the ones of an interruption.
process.on('SIGINT', () => {
  for (const hostDir of hostDirs) {
    rmSync(hostDir, { recursive: true, force: true })
  }
  process.exit(130)
})
const steps = []

/** The hosts to check, from `SMOKE_PACKED_HOSTS` (comma-separated names). All by default. */
const onlyHosts = process.env.SMOKE_PACKED_HOSTS?.split(',').map(name => name.trim())

const shouldCheckHost = name => !onlyHosts || onlyHosts.includes(name)

const step = message => {
  steps.push(message)
  console.log(`- ${message}`)
}

const fail = message => {
  errors.push(message)
  console.error(`  ! ${message}`)
}

const readJson = path => JSON.parse(readFileSync(path, 'utf8'))

/**
 * Tarball of the current version of a package (`empathyco-<name>-<version>.tgz`), looked up in
 * the package directory and in `packages`.
 *
 * @returns {string | null}
 */
function currentTarball(packageDir) {
  const { name, version } = readJson(join(packageDir, 'package.json'))
  const fileName = `${name.replace('@', '').replace('/', '-')}-${version}.tgz`
  return [packageDir, packagesDir].map(dir => join(dir, fileName)).find(existsSync) ?? null
}

/**
 * Gets the tarball of a package, packing it if the build did not do it.
 *
 * @returns {string}
 */
function getTarball(packageName) {
  const packageDir = join(packagesDir, packageName)
  const existing = currentTarball(packageDir)
  if (existing) {
    return existing
  }
  execSync('pnpm pack', { cwd: packageDir, stdio: 'ignore' })
  const packed = currentTarball(packageDir)
  if (!packed) {
    throw new Error(`Could not pack ${packageName}`)
  }
  return packed
}

/** Runs a command in a directory, returning its output. Throws with the output on failure. */
function run(command, args, cwd) {
  try {
    return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe' })
  } catch (error) {
    throw new Error(
      `${command} ${args.join(' ')} failed in ${cwd}\n${error.stdout ?? ''}\n${error.stderr ?? ''}`,
    )
  }
}

/** Finds all the installed copies of a package in `node_modules`. */
function findInstalledCopies(hostDir, packageName) {
  return run('find', ['.', '-type', 'd', '-path', `*/node_modules/${packageName}`], hostDir)
    .split('\n')
    .filter(path => path && existsSync(join(hostDir, path, 'package.json')))
}

const hostMain = ({ withPinia, withDevice, piniaAfterX }) => `
import { platformAdapter } from '@empathyco/x-adapter-platform'
import { XPlugin, xPlugin } from '@empathyco/x-components'
import { searchBoxXModule } from '@empathyco/x-components/search-box'
import { createApp, nextTick } from 'vue'
${withPinia ? "import { createPinia, getActivePinia } from 'pinia'" : ''}
${withDevice ? "import { deviceXModule } from '@empathyco/x-components/device'" : ''}

const result = {}
window.__SMOKE__ = result

async function main() {
  const warnings = []
  console.warn = (...args) => {
    warnings.push(String(args[0]))
  }
  const app = createApp({ render: () => null })
  let hostPinia
  let hostPiniaInstallCalls = 0
  ${
    withPinia
      ? `hostPinia = createPinia()
  const originalInstall = hostPinia.install
  hostPinia.install = (...args) => {
    hostPiniaInstallCalls++
    return originalInstall.apply(hostPinia, args)
  }
  ${piniaAfterX ? '' : 'app.use(hostPinia)'}`
      : ''
  }
  app.use(xPlugin, { adapter: platformAdapter })
  ${piniaAfterX ? 'app.use(hostPinia)' : ''}
  result.moduleName = searchBoxXModule.name
  const root = document.createElement('div')
  document.body.appendChild(root)
  app.mount(root)

  XPlugin.store.commit('x/searchBox/setQuery', 'query-1')
  result.committedQuery = XPlugin.store.state.x.searchBox.query
  result.getterQuery = XPlugin.store.getters['x/searchBox/trimmedQuery']
  await XPlugin.bus.emit('UserIsTypingAQuery', 'query-2')
  await nextTick()
  result.wiredQuery = XPlugin.store.state.x.searchBox.query
  result.hasPinia = !!XPlugin.pinia
  result.hostPiniaInstalled = !!app.config.globalProperties.$pinia
  result.piniaIsHost = !!hostPinia && XPlugin.pinia === hostPinia
  result.hostPiniaInstallCalls = hostPiniaInstallCalls
  result.piniaWarnings = warnings.filter(text => text.includes('Install Pinia before X')).length
  ${
    withDevice
      ? `result.deviceModuleName = deviceXModule.name
  result.deviceInitialName = XPlugin.store.state.x.device.name
  await XPlugin.bus.emit('DeviceProvided', 'device-a')
  await nextTick()
  result.deviceWiredName = XPlugin.store.state.x.device.name
  XPlugin.store.commit('x/device/setName', 'device-b')
  result.deviceCommittedName = XPlugin.store.state.x.device.name
  result.deviceStateInXPinia =
    !!XPlugin.pinia && XPlugin.pinia.state.value['x/device'] === XPlugin.store.state.x.device
  ${
    withPinia
      ? `result.deviceStateInHostPinia =
    hostPinia.state.value['x/device'] === XPlugin.store.state.x.device
  ${piniaAfterX ? '' : 'result.activePiniaIsHost = getActivePinia() === hostPinia'}`
      : ''
  }`
      : ''
  }
}

main()
  .catch(error => {
    result.error = String((error && error.stack) || error)
  })
  .finally(() => {
    result.done = true
  })
`

const hostViteConfig = `
import { defineConfig } from 'vite'

export default defineConfig({
  logLevel: 'warn',
  // The same flags that @vitejs/plugin-vue defines in a host, so Vue and Pinia devtools code is
  // removed from the bundle as it is in a real host.
  define: {
    'process.env.NODE_ENV': '"production"',
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  build: {
    lib: { entry: 'main.js', formats: ['iife'], name: 'Host', fileName: () => 'host.js' },
    minify: true,
  },
})
`

const runBundle = `
const { readFileSync } = require('node:fs')
const { JSDOM } = require('jsdom')

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  runScripts: 'outside-only',
  url: 'https://example.com/',
})
dom.window.eval(readFileSync('dist/host.js', 'utf8'))
const started = Date.now()
const interval = setInterval(() => {
  const result = dom.window.__SMOKE__
  if (!result) {
    console.log(JSON.stringify({ error: 'The bundle did not set window.__SMOKE__' }))
    process.exit(0)
  }
  if (result.done || Date.now() - started > 15000) {
    clearInterval(interval)
    console.log(JSON.stringify(result))
    process.exit(0)
  }
}, 50)
`

const typesCheck = `import type { XPluginOptions } from '@empathyco/x-components'
import type {} from '@empathyco/x-components/device'
import type {} from '@empathyco/x-components/search-box'

export const options: Partial<XPluginOptions> = {}
`

const tsconfig = {
  compilerOptions: {
    strict: true,
    module: 'esnext',
    moduleResolution: 'node',
    target: 'esnext',
    skipLibCheck: false,
    noEmit: true,
    types: [],
  },
  files: ['types-check.ts'],
}

/** Type checks the host with `skipLibCheck: false`, returning the lines of the diagnostics. */
function typeCheck(hostDir) {
  try {
    run('node_modules/.bin/tsc', ['-p', '.'], hostDir)
    return []
  } catch (error) {
    return error.message.split('\n').filter(line => line.includes('error TS'))
  }
}

/**
 * The oldest version of each major of the `pinia` range supported by x-components. I.e. `^3.0.4 ||
 * ^4.0.0` gives `3.0.4` and `4.0.0`.
 *
 * @returns {string[]}
 */
function supportedPiniaVersions() {
  const range = readJson(join(xComponentsDir, 'package.json')).peerDependencies.pinia
  return range.split('||').map(alternative => alternative.trim().replace(/^[\^~]/, ''))
}

/**
 * Writes the `package.json` of a host, with the tarballs of x-components and its workspace
 * dependencies, and the `vue`, `vuex` (and `pinia`) versions of x-components.
 */
function writeHostPackageJson(hostDir, { name, withPinia, piniaVersion, xComponentsTarball }) {
  const xComponentsPackage = readJson(join(xComponentsDir, 'package.json'))
  const dev = xComponentsPackage.devDependencies
  const tarballs = {
    '@empathyco/x-components': xComponentsTarball ?? getTarball('x-components'),
    ...Object.fromEntries(
      workspaceDependencies.map(dependency => [
        readJson(join(packagesDir, dependency, 'package.json')).name,
        getTarball(dependency),
      ]),
    ),
  }
  const dependencies = {
    ...Object.fromEntries(Object.entries(tarballs).map(([key, path]) => [key, `file:${path}`])),
    vue: dev.vue,
    vuex: dev.vuex,
    ...(withPinia ? { pinia: piniaVersion } : {}),
  }
  writeFileSync(
    join(hostDir, 'package.json'),
    JSON.stringify({
      name: `smoke-${name}`,
      private: true,
      type: 'module',
      dependencies,
      devDependencies: { vite: dev.vite, jsdom: dev.jsdom, typescript: dev.typescript },
      overrides: Object.fromEntries(Object.keys(tarballs).map(key => [key, `$${key}`])),
    }),
  )
}

async function checkHost({
  name,
  withPinia,
  piniaVersion,
  xComponentsTarball,
  isBaseline = false,
  withDevice = false,
  piniaAfterX = false,
  development = false,
}) {
  const label = `host ${name}`
  const hostDir = mkdtempSync(join(tmpdir(), `x-smoke-${name}-`))
  hostDirs.add(hostDir)
  console.log(`\n> ${label} (${hostDir})`)
  writeHostPackageJson(hostDir, { name, withPinia, piniaVersion, xComponentsTarball })
  writeFileSync(join(hostDir, 'main.js'), hostMain({ withPinia, withDevice, piniaAfterX }))
  // The warning about the order of installation is only emitted in development.
  writeFileSync(
    join(hostDir, 'vite.config.mjs'),
    development ? replaceOnce(hostViteConfig, '"production"', '"development"') : hostViteConfig,
  )
  writeFileSync(join(hostDir, 'run-bundle.cjs'), runBundle)
  writeFileSync(join(hostDir, 'types-check.ts'), typesCheck)
  writeFileSync(join(hostDir, 'tsconfig.json'), JSON.stringify(tsconfig))

  const before = errors.length
  try {
    run('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts'], hostDir)
    step(`${label}: installed`)

    const copies = findInstalledCopies(hostDir, 'pinia')
    if (isBaseline) {
      step(`${label}: baseline tarball, ${copies.length} copies of pinia`)
    } else if (copies.length === 1) {
      step(`${label}: a single copy of pinia installed (${copies[0]})`)
    } else {
      fail(
        `${label}: expected a single copy of pinia, found ${copies.length}: ${copies.join(', ')}`,
      )
    }
    if (!isBaseline) {
      const tree = run('npm', ['ls', 'pinia', '--all'], hostDir)
      if (!withPinia && !tree.includes('@empathyco/x-components')) {
        fail(`${label}: pinia does not come from x-components\n${tree}`)
      }
    }

    run('node_modules/.bin/vite', ['build'], hostDir)
    const bundleSize = statSync(join(hostDir, 'dist', 'host.js')).size
    bundleSizes[name] = bundleSize
    step(`${label}: bundled (${(bundleSize / 1024).toFixed(1)} kB IIFE)`)
    if (!isBaseline) {
      const bundle = readFileSync(join(hostDir, 'dist', 'host.js'), 'utf8')
      // Without modules that have a Pinia store, Pinia must not reach the bundle of the host.
      const hasPiniaCode = /\$onAction|\$subscribe/.test(bundle)
      if (!withPinia && !withDevice && hasPiniaCode) {
        fail(`${label}: the bundle contains pinia code, but no module uses it`)
      }
      // The `device` module has a Pinia store, so its host must have Pinia in the bundle.
      if (withDevice && !hasPiniaCode) {
        fail(`${label}: the bundle does not contain pinia code, but the device module uses it`)
      }
      if (name === 'device-without-pinia' && bundleSizes['without-pinia']) {
        step(
          `${label}: the device module adds ` +
            `${((bundleSize - bundleSizes['without-pinia']) / 1024).toFixed(1)} kB to the ` +
            'bundle without pinia, accepted and not limited',
        )
      }
      // TODO: this control of the Markdown parser is part of the temporary safety net: remove it
      // together with the script, or move it to a permanent test of the bundle size.
      // The hosts do not import `@empathyco/x-components/ai-chat`, so the Markdown parser that it
      // needs must not reach their bundle.
      if (bundle.includes('markdown-exit')) {
        fail(`${label}: the bundle contains markdown-exit, but no module of the host uses it`)
      } else {
        step(`${label}: markdown-exit is not in the bundle`)
      }
    }

    const result = JSON.parse(run('node', ['run-bundle.cjs'], hostDir).trim().split('\n').pop())
    const expectations = {
      error: undefined,
      moduleName: 'searchBox',
      committedQuery: 'query-1',
      getterQuery: 'query-1',
      wiredQuery: 'query-2',
      hasPinia: withPinia || withDevice,
      hostPiniaInstalled: withPinia,
      piniaIsHost: withPinia && !piniaAfterX,
      hostPiniaInstallCalls: withPinia ? 1 : 0,
      ...(development ? { piniaWarnings: piniaAfterX ? 1 : 0 } : {}),
      ...(withDevice
        ? {
            deviceModuleName: 'device',
            deviceInitialName: null,
            deviceWiredName: 'device-a',
            deviceCommittedName: 'device-b',
            deviceStateInXPinia: true,
            ...(withPinia
              ? {
                  deviceStateInHostPinia: !piniaAfterX,
                  ...(piniaAfterX ? {} : { activePiniaIsHost: true }),
                }
              : {}),
          }
        : {}),
    }
    for (const [key, expected] of Object.entries(expectations)) {
      if (result[key] !== expected) {
        fail(
          `${label}: expected ${key} to be ${JSON.stringify(expected)}, got ${JSON.stringify(result[key])}`,
        )
      }
    }
    if (errors.length === before) {
      step(`${label}: the app runs as expected`)
    }

    // The declarations of the package have errors that are not related to pinia (i.e. in the vue
    // components), so only the diagnostics that mention the `pinia` module make the check fail.
    const diagnostics = typeCheck(hostDir)
    const piniaDiagnostics = diagnostics.filter(line => /['"]pinia['"/]/.test(line))
    if (piniaDiagnostics.length > 0) {
      fail(`${label}: pinia types do not resolve\n${piniaDiagnostics.join('\n')}`)
    } else {
      step(
        `${label}: pinia types resolve with skipLibCheck: false ` +
          `(${diagnostics.length} unrelated diagnostics ignored)`,
      )
    }
  } catch (error) {
    fail(`${label}: ${error.message}`)
  } finally {
    if (process.env.SMOKE_PACKED_KEEP || errors.length > before) {
      console.log(`  (kept ${hostDir})`)
    } else {
      rmSync(hostDir, { recursive: true, force: true })
    }
  }
}

// --- AI chat host: the default `/ai-chat` setup and its bundle budget ---------------------------

/**
 * Maximum size (gzip) of our own code in the chunk of the default `/ai-chat` setup: the code of the
 * `@empathyco` packages that only the AI chat needs. The official AG-UI client and its
 * dependencies are not counted (their size is accepted and only reported), nor any other
 * third-party package, which is reported too.
 */
const MAX_AI_CHAT_OWN_GZIP_BYTES = 25 * 1024
/**
 * Floor of the own code measured in the AI chat chunk. Under it, the measure is not looking at the
 * AI chat (for example, because it ended up in the initial graph) and the budget would pass for the
 * wrong reason.
 */
const MIN_AI_CHAT_OWN_GZIP_BYTES = 5 * 1024

/** The stream of the mock agent of the AI chat host: an answer and an A2UI surface with a Result. */
const aiChatAgentStream = `
const events = [
  { type: 'RUN_STARTED', threadId: 'thread-1', runId: 'run-1' },
  { type: 'TEXT_MESSAGE_START', messageId: 'answer-1', role: 'assistant' },
  { type: 'TEXT_MESSAGE_CONTENT', messageId: 'answer-1', delta: 'These are **the best** ones.' },
  { type: 'TEXT_MESSAGE_END', messageId: 'answer-1' },
  {
    type: 'ACTIVITY_SNAPSHOT',
    messageId: 'surface-1',
    activityType: 'a2ui-surface',
    content: {
      operations: [
        { version: 'v0.9', createSurface: { surfaceId: 's-1', catalogId: 'empathy/ai-mode/v1' } },
        {
          version: 'v0.9',
          updateComponents: {
            surfaceId: 's-1',
            components: [
              { id: 'root', component: 'Result', result: { __id: 'sku-1', __name: 'Running shoes' } },
            ],
          },
        },
      ],
    },
  },
  { type: 'RUN_FINISHED', threadId: 'thread-1', runId: 'run-1' },
]

export function aiChatResponse() {
  const text = events.map(event => 'data: ' + JSON.stringify(event) + '\\n\\n').join('')
  return new Response(text, { status: 200, headers: { 'Content-Type': 'text/event-stream' } })
}
`

/** The AI chat of the host, in its own chunk: `AiChat` with a `#result` slot. */
const aiChatChunk = `
import { AiChat, aiChatXModule } from '@empathyco/x-components/ai-chat'
import { h } from 'vue'

export const moduleName = aiChatXModule.name

export const ChatApp = {
  render: () =>
    h(AiChat, null, {
      result: ({ result }) => h('span', { class: 'smoke-result' }, result.name),
    }),
}
`

/** The app of the AI chat host: the core and the search box, and the AI chat loaded lazily. */
const aiChatHostMain = `
import { platformAdapter } from '@empathyco/x-adapter-platform'
import { XPlugin, xPlugin } from '@empathyco/x-components'
import { searchBoxXModule } from '@empathyco/x-components/search-box'
import { createApp, h, nextTick, shallowRef } from 'vue'
import { aiChatResponse } from './agent.js'

const result = {}
window.__SMOKE__ = result

async function waitFor(condition) {
  const started = Date.now()
  while (!condition()) {
    if (Date.now() - started > 10000) {
      return false
    }
    await new Promise(resolve => setTimeout(resolve, 20))
  }
  return true
}

async function main() {
  const chat = shallowRef(null)
  const app = createApp({ render: () => (chat.value ? h(chat.value) : null) })
  app.use(xPlugin, {
    adapter: {
      ...platformAdapter,
      aiChat: async () => aiChatResponse(),
      aiChatFollowups: async () => ({ followups: [] }),
    },
  })
  result.searchBoxModuleName = searchBoxXModule.name
  const root = document.createElement('div')
  document.body.appendChild(root)
  app.mount(root)

  const { ChatApp, moduleName } = await import('./chat.js')
  result.moduleName = moduleName
  chat.value = ChatApp
  await nextTick()
  result.rendersChat = !!root.querySelector('.x-ai-chat')

  await XPlugin.bus.emit('UserSentAChatMessage', 'running shoes')
  result.answered = await waitFor(() => !!root.querySelector('.smoke-result'))
  result.answer = root.querySelector('.x-ai-chat-message--assistant strong')?.textContent
  result.resultName = root.querySelector('.smoke-result')?.textContent
  result.status = XPlugin.store.state.x.aiChat.status
}

main()
  .catch(error => {
    result.error = String((error && error.stack) || error)
  })
  .finally(() => {
    result.done = true
  })
`

/**
 * The Vite config that measures the AI chat chunk: an ES build with code splitting, where every
 * third-party package goes to its own \`vendor-<package>\` chunk, so the code of the \`@empathyco\`
 * packages is the only one left in the other chunks. It writes the chunks, their imports and their
 * gzip size to \`stats.json\`.
 */
const aiChatSizeViteConfig = `
import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'

const PACKAGE_REGEX = /.*node_modules\\/((?:@[^/]+\\/)?[^/]+)/

export default defineConfig({
  logLevel: 'warn',
  define: {
    'process.env.NODE_ENV': '"production"',
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  build: {
    outDir: 'dist-size',
    lib: { entry: 'main.js', formats: ['es'], fileName: () => 'host.js' },
    minify: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const packageName = PACKAGE_REGEX.exec(id)?.[1]
          if (packageName && !packageName.startsWith('@empathyco/')) {
            return 'vendor-' + packageName.replace('/', '__')
          }
        },
      },
    },
  },
  plugins: [
    {
      name: 'smoke-stats',
      generateBundle(_options, bundle) {
        const chunks = Object.values(bundle)
          .filter(output => output.type === 'chunk')
          .map(chunk => ({
            fileName: chunk.fileName,
            name: chunk.name,
            isEntry: chunk.isEntry,
            imports: chunk.imports,
            dynamicImports: chunk.dynamicImports,
            gzip: gzipSync(chunk.code).length,
          }))
        this.emitFile({ type: 'asset', fileName: 'stats.json', source: JSON.stringify(chunks) })
      },
    },
  ],
})
`

/**
 * Replaces `search` with `replacement` in a template, and throws if `search` is not there, so a
 * template that drifts fails here and not later with an unrelated error.
 *
 * @param source - The template to patch.
 * @param search - The text to replace. It has to be in the template.
 * @param replacement - The text to put in its place.
 * @returns The patched template.
 */
function replaceOnce(source, search, replacement) {
  if (!source.includes(search)) {
    throw new Error(`cannot patch the host template, it does not contain: ${search}`)
  }
  return source.replace(search, () => replacement)
}

/** The AI chat runs in JSDOM, which has no `Response` nor streams: they come from Node. */
const runAiChatBundle = replaceOnce(
  runBundle,
  "dom.window.eval(readFileSync('dist/host.js', 'utf8'))",
  `for (const name of ['Response', 'Headers', 'ReadableStream', 'TextEncoder', 'TextDecoder', 'structuredClone']) {
  dom.window[name] = globalThis[name]
}
if (!dom.window.crypto?.randomUUID) {
  Object.defineProperty(dom.window, 'crypto', { value: globalThis.crypto })
}
dom.window.eval(readFileSync('dist/host.js', 'utf8'))`,
)

/**
 * The packages that the official AG-UI client brings: \`@ag-ui/client\` and its dependencies (and
 * peer dependencies, as \`zod\`), recursively, as they are installed in the host.
 *
 * @returns {Set<string>}
 */
function agUiClientPackages(hostDir) {
  const packages = new Set()
  const pending = ['@ag-ui/client']
  while (pending.length > 0) {
    const name = pending.pop()
    const packageJsonPath = join(hostDir, 'node_modules', name, 'package.json')
    if (packages.has(name) || !existsSync(packageJsonPath)) {
      continue
    }
    packages.add(name)
    const { dependencies = {}, peerDependencies = {} } = readJson(packageJsonPath)
    pending.push(...Object.keys(dependencies), ...Object.keys(peerDependencies))
  }
  return packages
}

const formatKb = bytes => `${(bytes / 1024).toFixed(1)} kB`

/**
 * Measures the chunk of the AI chat from the stats of the size build: the chunks that only the
 * lazy import of the AI chat loads, split in our own code, the AG-UI client and other packages.
 */
function measureAiChatChunk(hostDir) {
  const chunks = readJson(join(hostDir, 'dist-size', 'stats.json'))
  const byFile = new Map(chunks.map(chunk => [chunk.fileName, chunk]))
  const collect = (fileNames, withDynamic) => {
    const seen = new Set()
    const pending = [...fileNames]
    while (pending.length > 0) {
      const fileName = pending.pop()
      if (seen.has(fileName) || !byFile.has(fileName)) {
        continue
      }
      seen.add(fileName)
      const chunk = byFile.get(fileName)
      pending.push(...chunk.imports, ...(withDynamic ? chunk.dynamicImports : []))
    }
    return seen
  }
  const entries = chunks.filter(chunk => chunk.isEntry)
  const initial = collect(
    entries.map(chunk => chunk.fileName),
    false,
  )
  const lazy = [
    ...collect(
      [...initial].flatMap(fileName => byFile.get(fileName).dynamicImports),
      true,
    ),
  ]
    .filter(fileName => !initial.has(fileName))
    .map(fileName => byFile.get(fileName))

  const agUiPackages = agUiClientPackages(hostDir)
  const vendorName = chunk =>
    chunk.name.startsWith('vendor-') ? chunk.name.slice('vendor-'.length).replace('__', '/') : null
  const sum = list => list.reduce((total, chunk) => total + chunk.gzip, 0)
  const own = lazy.filter(chunk => vendorName(chunk) === null)
  const agUi = lazy.filter(chunk => agUiPackages.has(vendorName(chunk)))
  const others = lazy.filter(chunk => vendorName(chunk) && !agUiPackages.has(vendorName(chunk)))
  if (!lazy.length || !agUi.length || sum(own) < MIN_AI_CHAT_OWN_GZIP_BYTES) {
    throw new Error(
      `the AI chat chunk was not measured (lazy chunks: ${lazy.length}, own code: ` +
        `${formatKb(sum(own))}, AG-UI client: ${formatKb(sum(agUi))}). The AI chat must be loaded ` +
        `only through a dynamic import for the budget to mean anything`,
    )
  }
  return {
    own: sum(own),
    agUi: sum(agUi),
    agUiPackages: agUi.map(vendorName),
    others: others.map(chunk => `${vendorName(chunk)} ${formatKb(chunk.gzip)}`),
  }
}

/**
 * Checks the default `/ai-chat` setup in a host: the AI chat, loaded lazily, renders an answer and
 * the result of an A2UI surface with the `#result` slot, and our own code of its chunk is within
 * the budget.
 */
async function checkAiChatHost() {
  const name = 'ai-chat'
  const label = `host ${name}`
  const hostDir = mkdtempSync(join(tmpdir(), `x-smoke-${name}-`))
  hostDirs.add(hostDir)
  console.log(`\n> ${label} (${hostDir})`)
  writeHostPackageJson(hostDir, { name, withPinia: false })
  writeFileSync(join(hostDir, 'main.js'), aiChatHostMain)
  writeFileSync(join(hostDir, 'agent.js'), aiChatAgentStream)
  writeFileSync(join(hostDir, 'chat.js'), aiChatChunk)
  writeFileSync(
    join(hostDir, 'vite.config.mjs'),
    replaceOnce(
      hostViteConfig,
      "fileName: () => 'host.js' },",
      "fileName: () => 'host.js' },\n    rollupOptions: { output: { inlineDynamicImports: true } },",
    ),
  )
  writeFileSync(join(hostDir, 'vite.size.config.mjs'), aiChatSizeViteConfig)
  writeFileSync(join(hostDir, 'run-bundle.cjs'), runAiChatBundle)

  const before = errors.length
  try {
    run('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts'], hostDir)
    step(`${label}: installed`)

    run('node_modules/.bin/vite', ['build'], hostDir)
    const result = JSON.parse(run('node', ['run-bundle.cjs'], hostDir).trim().split('\n').pop())
    const expectations = {
      error: undefined,
      moduleName: 'aiChat',
      rendersChat: true,
      answered: true,
      answer: 'the best',
      resultName: 'Running shoes',
      status: 'finished',
    }
    for (const [key, expected] of Object.entries(expectations)) {
      if (result[key] !== expected) {
        fail(
          `${label}: expected ${key} to be ${JSON.stringify(expected)}, got ${JSON.stringify(result[key])}`,
        )
      }
    }
    if (errors.length === before) {
      step(`${label}: the AI chat answers, with the result of an A2UI surface in the #result slot`)
    }

    run('node_modules/.bin/vite', ['build', '--config', 'vite.size.config.mjs'], hostDir)
    const size = measureAiChatChunk(hostDir)
    step(
      `${label}: AG-UI client in the AI chat chunk: ${formatKb(size.agUi)} gzip ` +
        `(${size.agUiPackages.join(', ')}), accepted and not counted in the budget`,
    )
    step(`${label}: other packages in the AI chat chunk: ${size.others.join(', ') || 'none'}`)
    if (size.own > MAX_AI_CHAT_OWN_GZIP_BYTES) {
      fail(
        `${label}: our own code in the AI chat chunk is ${formatKb(size.own)} gzip ` +
          `(max ${formatKb(MAX_AI_CHAT_OWN_GZIP_BYTES)})`,
      )
    } else {
      step(
        `${label}: our own code in the AI chat chunk is ${formatKb(size.own)} gzip ` +
          `(max ${formatKb(MAX_AI_CHAT_OWN_GZIP_BYTES)})`,
      )
    }
  } catch (error) {
    fail(`${label}: ${error.message}`)
  } finally {
    if (process.env.SMOKE_PACKED_KEEP || errors.length > before) {
      console.log(`  (kept ${hostDir})`)
    } else {
      rmSync(hostDir, { recursive: true, force: true })
    }
  }
}

if (process.env.SMOKE_PACKED_NO_BUILD) {
  step('skipping the build step (SMOKE_PACKED_NO_BUILD=1); using existing tarballs')
} else {
  console.log('\n> pnpm --filter @empathyco/x-components... build')
  execSync('pnpm --filter @empathyco/x-components... build', { cwd: repoRoot, stdio: 'inherit' })
}
if (!currentTarball(xComponentsDir)) {
  fail('@empathyco/x-components: no tarball found — did the build/pack step run?')
} else {
  if (shouldCheckHost('without-pinia')) {
    await checkHost({ name: 'without-pinia', withPinia: false })
  }
  // One host per major of the supported range of `pinia`, with the oldest version of each major, so
  // the host and x-components must share a single copy of it.
  for (const piniaVersion of supportedPiniaVersions()) {
    if (shouldCheckHost(`with-pinia-${piniaVersion}`)) {
      await checkHost({
        name: `with-pinia-${piniaVersion}`,
        withPinia: true,
        piniaVersion,
        withDevice: true,
      })
    }
  }
  // Development builds with Pinia installed before X: the negative control of the warning.
  for (const piniaVersion of supportedPiniaVersions()) {
    if (shouldCheckHost(`with-pinia-${piniaVersion}-dev`)) {
      await checkHost({
        name: `with-pinia-${piniaVersion}-dev`,
        withPinia: true,
        piniaVersion,
        withDevice: true,
        development: true,
      })
    }
  }
  if (shouldCheckHost('device-without-pinia')) {
    await checkHost({ name: 'device-without-pinia', withPinia: false, withDevice: true })
  }
  // The host installs its Pinia after X (an integration error): X warns, and keeps working with
  // its private instance. It depends on every major of Pinia setting `$pinia` when it is installed.
  for (const piniaVersion of supportedPiniaVersions()) {
    if (shouldCheckHost(`pinia-after-x-${piniaVersion}`)) {
      await checkHost({
        name: `pinia-after-x-${piniaVersion}`,
        withPinia: true,
        piniaVersion,
        withDevice: true,
        piniaAfterX: true,
        development: true,
      })
    }
  }
  if (shouldCheckHost('ai-chat')) {
    await checkAiChatHost()
  }
  // Optional: a tarball built from the base branch, to check that a host without Pinia modules
  // does not get bigger.
  const baselineTarball = process.env.SMOKE_PACKED_BASELINE_TARBALL
  if (baselineTarball && shouldCheckHost('without-pinia')) {
    await checkHost({
      name: 'baseline',
      withPinia: false,
      xComponentsTarball: baselineTarball,
      isBaseline: true,
    })
    const difference = bundleSizes['without-pinia'] - bundleSizes.baseline
    // The coexistence layer (bridge, router and emitters code) is always bundled, but Pinia is not.
    if (difference > MAX_LAYER_OVERHEAD_BYTES) {
      fail(
        `the bundle without pinia is ${difference} bytes bigger than the baseline ` +
          `(max ${MAX_LAYER_OVERHEAD_BYTES})`,
      )
    } else {
      step(`the bundle without pinia differs ${difference} bytes from the baseline`)
    }
  }
}

console.log('')
if (errors.length > 0) {
  console.error(`smoke:packed-hosts FAILED with ${errors.length} error(s):`)
  for (const error of errors) {
    console.error(`  - ${error}`)
  }
  process.exit(1)
}
console.log(`smoke:packed-hosts OK (${steps.length} checks passed)`)
