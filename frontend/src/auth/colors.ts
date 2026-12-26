const PALETTE = [
  '#e11d48', '#db2777', '#9333ea', '#4f46e5', '#2563eb', '#0891b2',
  '#0d9488', '#16a34a', '#65a30d', '#ca8a04', '#ea580c', '#dc2626',
]

/** Stable colour per user id, so a collaborator keeps the same colour in every session. */
export function colorForUser(id: string): string {
  let h = 2166136261 // FNV-1a
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return PALETTE[h % PALETTE.length]
}
