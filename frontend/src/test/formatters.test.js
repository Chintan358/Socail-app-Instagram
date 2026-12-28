import { describe, expect, it } from 'vitest'
import { formatCount, validateImageFile } from '../utils/formatters'

describe('formatters & validators', () => {
  it('formats large counts cleanly', () => {
    expect(formatCount(42)).toBe('42')
    expect(formatCount(1500)).toBe('1.5K')
    expect(formatCount(2500000)).toBe('2.5M')
  })

  it('validates image file types and sizes', () => {
    const badType = new File(['abc'], 'anim.gif', { type: 'image/gif' })
    expect(validateImageFile(badType)).toMatch(/Only JPG, JPEG, PNG, and WEBP/)

    const validPng = new File(['abc'], 'photo.png', { type: 'image/png' })
    expect(validateImageFile(validPng)).toBeNull()
  })
})
