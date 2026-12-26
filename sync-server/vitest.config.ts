import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // The e2e test imports frontend source; make sure it shares this package's single Yjs copy,
    // pointing at the exact ESM file Node loads for Hocuspocus (a different build = two incompatible Yjs runtimes).
    alias: { yjs: path.resolve(__dirname, 'node_modules/yjs/dist/yjs.mjs') },
  },
})
