import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRefCountedRegistry } from './refCountedRegistry'

describe('refCountedRegistry', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  const make = () => {
    const dispose = vi.fn()
    let n = 0
    const reg = createRefCountedRegistry(() => ({ id: ++n }), dispose, 1000)
    return { reg, dispose }
  }

  it('returns the same instance for the same key and different for others', () => {
    const { reg } = make()
    expect(reg.get('a')).toBe(reg.get('a'))
    expect(reg.get('a')).not.toBe(reg.get('b'))
  })

  it('survives a StrictMode-style retain/release/retain cycle', () => {
    const { reg, dispose } = make()
    const first = reg.get('a')
    reg.retain('a')
    reg.release('a') // simulated unmount
    reg.retain('a') // simulated remount
    vi.advanceTimersByTime(5000)
    expect(dispose).not.toHaveBeenCalled()
    expect(reg.get('a')).toBe(first)
  })

  it('disposes after the grace period once fully released', () => {
    const { reg, dispose } = make()
    const v = reg.get('a')
    reg.retain('a')
    reg.release('a')
    vi.advanceTimersByTime(999)
    expect(dispose).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(dispose).toHaveBeenCalledWith(v, 'a')
    expect(reg.has('a')).toBe(false)
  })

  it('does not dispose while another consumer still holds it', () => {
    const { reg, dispose } = make()
    reg.get('a')
    reg.retain('a')
    reg.retain('a')
    reg.release('a')
    vi.advanceTimersByTime(5000)
    expect(dispose).not.toHaveBeenCalled()
  })

  it('disposes a resource that was created but never retained', () => {
    const { reg, dispose } = make()
    reg.get('orphan')
    vi.advanceTimersByTime(1000)
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('creates a fresh instance after disposal', () => {
    const { reg } = make()
    const first = reg.get('a')
    vi.advanceTimersByTime(1000)
    expect(reg.get('a')).not.toBe(first)
  })
})
