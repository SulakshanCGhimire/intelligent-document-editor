import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'

export interface DocumentStore {
  fetch(documentName: string): Promise<Uint8Array | null>
  store(documentName: string, state: Uint8Array): Promise<void>
}

export function createMemoryStore(): DocumentStore & { data: Map<string, Uint8Array> } {
  const data = new Map<string, Uint8Array>()
  return {
    data,
    fetch: async name => data.get(name) ?? null,
    store: async (name, state) => void data.set(name, state),
  }
}

/** One file per document. Names are hashed so a document name can never escape the data dir. */
export function createFileStore(dir: string): DocumentStore {
  const fileFor = (name: string) => path.join(dir, createHash('sha256').update(name).digest('hex') + '.ydoc')
  return {
    async fetch(name) {
      try {
        return new Uint8Array(await readFile(fileFor(name)))
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
        throw e
      }
    },
    async store(name, state) {
      await mkdir(dir, { recursive: true })
      const target = fileFor(name)
      const tmp = `${target}.${process.pid}.tmp`
      await writeFile(tmp, state)
      await rename(tmp, target) // atomic replace: a crash never leaves a half-written file
    },
  }
}
