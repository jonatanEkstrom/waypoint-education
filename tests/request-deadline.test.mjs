import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { deadlineSignal, requestJson } from '../app/lib/request-deadline.ts'

test('deadline preserves cancellation without modern AbortSignal helpers', async () => {
  const nativeTimeout = AbortSignal.timeout
  const nativeAny = AbortSignal.any
  AbortSignal.timeout = undefined
  AbortSignal.any = undefined
  try {
    const controller = new AbortController()
    const reason = new Error('Cancelled by caller')
    const signal = deadlineSignal(5_000, controller.signal)
    controller.abort(reason)
    assert.equal(signal.reason, reason)
    assert.equal(deadlineSignal(5_000, controller.signal).reason, reason)

    const timeout = deadlineSignal(5)
    await new Promise(resolve => timeout.addEventListener('abort', resolve, { once: true }))
    assert.equal(timeout.reason.name, 'TimeoutError')
  } finally {
    AbortSignal.timeout = nativeTimeout
    AbortSignal.any = nativeAny
  }
})

test('JSON request recovers from a stalled response body and supports retry', async () => {
  const server = createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json')
    if (request.url === '/stalled') {
      response.write('{"complete":')
    } else if (request.url === '/unavailable') {
      response.writeHead(503).end('{}')
    } else {
      response.end('{"complete":true}')
    }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    await assert.rejects(requestJson(base + '/stalled', {}, 100), { name: 'TimeoutError' })
    await assert.rejects(requestJson(base + '/unavailable', {}, 1000), /503/)
    assert.deepEqual(await requestJson(base + '/ready', {}, 1000), { complete: true })
  } finally {
    server.closeAllConnections()
    await new Promise(resolve => server.close(resolve))
  }
})
