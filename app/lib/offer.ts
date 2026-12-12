'use client'
/**
 * Launch offer: from this moment, new customers get 50% off their first billing
 * period (any plan) instead of the 10-day free trial. Runs until removed.
 * Keep in sync with OFFER_START in app/lib/server/offer.ts.
 */
export const OFFER_START_ISO = '2026-12-01T00:00:00+01:00'

export function isOfferLive(now: Date = new Date()): boolean {
  return now >= new Date(OFFER_START_ISO)
}

/** The introductory offer replaced the trial on 1 December 2026.
 * Render the active offer on the server and client so crawlers and visitors
 * without JavaScript never see the retired offer.
 */
export function useOfferLive(): boolean {
  return true
}

export function halfPrice(price: number): string {
  const v = price / 2
  return Number.isInteger(v) ? String(v) : v.toFixed(2)
}

export const OFFER_TAGLINE = '50% off your first billing period for eligible new subscribers · Cancel anytime'
export const TRIAL_TAGLINE = '10 days free · No card required'
