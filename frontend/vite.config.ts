import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // The app runs mammoth's browser build (via the package "browser" field); use it in tests too.
    alias: { mammoth: 'mammoth/mammoth.browser.js' },
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
  resolve: {
    // CRITICAL: Forces Vite to merge duplicate packages caused by --legacy-peer-deps
    dedupe: [
      'y-prosemirror', 
      '@tiptap/pm', 
      'prosemirror-state', 
      'prosemirror-view',
      'prosemirror-model',
      'prosemirror-transform'
    ]
  }
})