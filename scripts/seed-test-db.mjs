/** Runs migrations and seeds sample content into the test database (create it first: see README). */
import { spawn } from 'node:child_process'
import path from 'node:path'

import { testEnv } from './test-env.mjs'

// payload's package.json does not export bin.js, so resolve it on disk.
const payloadBin = path.resolve('node_modules/payload/bin.js')

const child = spawn(process.execPath, [payloadBin, 'run', 'src/seed/index.ts'], { env: testEnv, stdio: 'inherit' })
child.on('exit', (code) => process.exit(code ?? 0))
