/** Starts the production build against the test database (used by Playwright and Lighthouse CI). */
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

import { testEnv } from './test-env.mjs'

const require = createRequire(import.meta.url)
const nextBin = require.resolve('next/dist/bin/next')
const port = process.env.E2E_PORT ?? '3100'

const child = spawn(process.execPath, [nextBin, 'start', '-p', port], { env: testEnv, stdio: 'inherit' })
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal))
child.on('exit', (code) => process.exit(code ?? 0))
