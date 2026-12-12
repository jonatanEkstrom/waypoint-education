'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { deadlineSignal } from './request-deadline'

/** No personalized price until the server confirms the signed-in account qualifies. */
export function useCheckoutOffer() {
  const [eligibility, setEligibility] = useState<boolean | null>(null)
  const pending = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    pending.current?.abort()
    const request = new AbortController()
    pending.current = request
    setEligibility(null)
    try {
      const res = await fetch('/api/stripe/checkout', {
        cache: 'no-store',
        signal: deadlineSignal(8_000, request.signal),
      })
      if (!res.ok) return
      const { offerEligible } = await res.json()
      if (!request.signal.aborted && typeof offerEligible === 'boolean') setEligibility(offerEligible)
    } catch {
      // Keep a neutral CTA if account eligibility cannot be loaded.
    }
  }, [])

  useEffect(() => {
    void refresh()
    return () => pending.current?.abort()
  }, [refresh])

  return { eligibility, refresh }
}
