import { createBrowserClient } from '@supabase/ssr'
import { deadlineSignal } from './request-deadline'

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    global: {
      fetch: (input, init) => {
        const parent = init?.signal ?? (input instanceof Request ? input.signal : null)
        return fetch(input, { ...init, signal: deadlineSignal(12_000, parent) })
      },
    },
  }
)