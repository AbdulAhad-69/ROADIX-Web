import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BRAND_TOKENS,
  SERVICE_CATEGORY_STYLES,
  STATUS_TONE_CLASSES,
  TYPOGRAPHY_TOKENS,
} from '../src/design-system/tokens.ts'
import { BREAKDOWN_CATEGORIES } from '../src/features/motorist-intake/types.ts'

test('defines the approved ROADIX core brand and typography tokens', () => {
  assert.equal(BRAND_TOKENS.porcelain, '#F8FAFC')
  assert.equal(BRAND_TOKENS.chassis, '#0F172A')
  assert.equal(BRAND_TOKENS.crimson, '#DC2626')
  assert.equal(TYPOGRAPHY_TOKENS.display, 'Plus Jakarta Sans Variable')
  assert.equal(TYPOGRAPHY_TOKENS.body, 'Inter Variable')
})

test('maps every approved semantic category color accurately', () => {
  assert.equal(SERVICE_CATEGORY_STYLES.battery_electrical.hex, '#D97706')
  assert.equal(SERVICE_CATEGORY_STYLES.puncture.hex, '#2563EB')
  assert.equal(SERVICE_CATEGORY_STYLES.overheating_engine.hex, '#DC2626')
  assert.equal(SERVICE_CATEGORY_STYLES.fuel.hex, '#059669')
  assert.equal(SERVICE_CATEGORY_STYLES.towing.hex, '#4F46E5')
  assert.equal(SERVICE_CATEGORY_STYLES.other.hex, '#0D9488')
})

test('provides a matching style token for every source-supported breakdown category', () => {
  for (const category of BREAKDOWN_CATEGORIES) {
    const token = SERVICE_CATEGORY_STYLES[category.id]
    assert.ok(token, `Missing category style token for ${category.id}`)
    assert.ok(token.badgeClasses.length > 0)
    assert.ok(token.selectedCardClasses.length > 0)
  }
})

test('provides container and dot classes for all status badge tones', () => {
  for (const tone of Object.keys(STATUS_TONE_CLASSES) as Array<
    keyof typeof STATUS_TONE_CLASSES
  >) {
    assert.ok(STATUS_TONE_CLASSES[tone].container.length > 0)
    assert.ok(STATUS_TONE_CLASSES[tone].dot.length > 0)
  }
})
