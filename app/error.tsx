'use client'

import Link from 'next/link'

export default function RouteError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg p-8">
      <h1 className="text-xl font-bold">This page could not load</h1>
      <p role="alert" className="my-4">Please check your connection and try again.</p>
      <button type="button" className="mr-4 rounded border px-4 py-2" onClick={reset}>Try again</button>
      <Link href="/dashboard/children" className="underline">Choose a child</Link>
    </main>
  )
}
