// Keep the deadline active while the response body is being read, not just
// until its headers arrive. Use AbortController on older mobile browsers.
export function deadlineSignal(ms: number, parent?: AbortSignal | null): AbortSignal {
  if (typeof AbortSignal.timeout === 'function' && (!parent || typeof AbortSignal.any === 'function')) {
    const timeout = AbortSignal.timeout(ms)
    return parent ? AbortSignal.any([parent, timeout]) : timeout
  }

  const controller = new AbortController()
  if (parent?.aborted) {
    controller.abort(parent.reason)
    return controller.signal
  }
  const cancel = () => controller.abort(parent?.reason)
  const timer = setTimeout(() => controller.abort(new DOMException('Request timed out', 'TimeoutError')), ms)
  parent?.addEventListener('abort', cancel, { once: true })
  controller.signal.addEventListener('abort', () => {
    clearTimeout(timer)
    parent?.removeEventListener('abort', cancel)
  }, { once: true })
  return controller.signal
}

export async function requestJson<T>(input: string, init: RequestInit, ms = 40_000): Promise<T> {
  const response = await fetch(input, { ...init, signal: deadlineSignal(ms, init.signal) })
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json() as Promise<T>
}
