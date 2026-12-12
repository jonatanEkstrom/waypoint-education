import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import ts from 'typescript'
import { firstPeriodOfferEligible, ensureFirstPeriodCoupon } from '../app/lib/server/offer.ts'

const require = createRequire(import.meta.url)
const routeSource = readFileSync(new URL('../app/api/stripe/checkout/route.ts', import.meta.url), 'utf8')
const compiled = ts.transpileModule(routeSource, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
} }).outputText

function fixture({ profile = null, lookupError = false, signedIn = true, coupon = {} } = {}) {
  const calls = []
  const stripe = {
    coupons: { retrieve: async () => ({ id: 'off', valid: true, percent_off: 50, duration: 'once', ...coupon }) },
    subscriptions: { retrieve: async () => ({ status: 'canceled' }) },
    customers: { create: async () => { calls.push('new customer'); return { id: 'synthetic' } } },
    checkout: { sessions: { create: async (settings) => { calls.push(settings); return { url: 'https://example.test/checkout' } } } },
  }
  const admin = { from: () => ({
    select: () => ({ eq: (column, id) => {
      assert.equal(column, 'id')
      assert.equal(id, 'fixture-user')
      return { maybeSingle: async () => ({ data: profile, error: lookupError ? {} : null }) }
    } }),
    upsert: async () => {},
  }) }
  const access = {
    requireUser: async () => signedIn
      ? { user: { id: 'fixture-user', email: 'fixture@example.test' }, admin }
      : { response: Response.json({ error: 'unauthorized' }, { status: 401 }) },
    getAccessProfile: async () => null,
    hasAccess: () => false,
  }
  const mockedRequire = (name) => {
    if (name === 'stripe') return function Stripe() { return stripe }
    if (name.endsWith('/server/access')) return access
    if (name.endsWith('/server/offer')) return { firstPeriodOfferEligible, ensureFirstPeriodCoupon }
    return require(name)
  }
  const exports = {}
  new Function('require', 'exports', compiled)(mockedRequire, exports)
  return { ...exports, calls }
}

const request = (expected_offer) => new Request('https://example.test/api/stripe/checkout', {
  method: 'POST', body: JSON.stringify({ billing: 'monthly', expected_offer }),
})
const canceledProfile = { stripe_customer_id: 'fixture-customer', stripe_subscription_id: 'fixture-canceled' }

test('new account can see and check out with the 50% offer', async () => {
  const { GET, POST, calls } = fixture()
  const quote = await GET()
  assert.match(quote.headers.get('cache-control'), /private, no-store/)
  assert.deepEqual(await quote.json(), { offerEligible: true })
  assert.equal(calls.length, 0)
  assert.equal((await POST(request(true))).status, 200)
  assert.deepEqual(calls.at(-1).discounts, [{ coupon: 'off' }])
})

test('former subscriber sees regular pricing and gets no discount', async () => {
  const { GET, POST, calls } = fixture({ profile: canceledProfile })
  assert.deepEqual(await (await GET()).json(), { offerEligible: false })
  assert.equal((await POST(request(false))).status, 200)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].discounts, undefined)
  assert.equal(calls[0].customer, 'fixture-customer')
})

test('stale discount quote is rejected before Checkout', async () => {
  const { POST, calls } = fixture({ profile: canceledProfile })
  assert.equal((await POST(request(true))).status, 409)
  assert.deepEqual(calls, [])
})

test('failed billing lookup cannot be treated as a new subscriber', async () => {
  const { GET, POST, calls } = fixture({ lookupError: true })
  assert.equal((await GET()).status, 503)
  assert.equal((await POST(request(true))).status, 500)
  assert.deepEqual(calls, [])
})

test('signed-out users are not quoted an individual discount', async () => {
  const { GET, POST, calls } = fixture({ signedIn: false })
  const quote = await GET()
  assert.equal(quote.status, 401)
  assert.deepEqual(await quote.json(), { offerEligible: null })
  assert.equal((await POST(request(true))).status, 401)
  assert.deepEqual(calls, [])
})

test('misconfigured reusable coupons cannot open Checkout', async () => {
  for (const coupon of [
    { valid: false }, { percent_off: 10 }, { duration: 'forever' }, { applies_to: { products: ['restricted'] } },
  ]) {
    const { POST, calls } = fixture({ coupon })
    assert.equal((await POST(request(true))).status, 500)
    assert.deepEqual(calls, [])
  }
})

test('a missing coupon is created with 50% off once', async () => {
  let created
  const stripe = { coupons: {
    retrieve: async () => { throw { code: 'resource_missing' } },
    create: async (settings) => { created = settings; return { id: settings.id } },
  } }
  assert.equal(await ensureFirstPeriodCoupon(stripe), 'WAYPOINT_FIRST_PERIOD_50')
  assert.equal(created.percent_off, 50)
  assert.equal(created.duration, 'once')
})
