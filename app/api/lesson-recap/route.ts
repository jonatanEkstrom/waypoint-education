import { NextRequest, NextResponse } from 'next/server'
import { requireAccess } from '@/app/lib/server/access'
import { recapWindow, RECAP_LIMIT, summariseRecap } from '@/app/lib/lesson-recap'
import { deadlineSignal } from '@/app/lib/request-deadline'

const HEADERS = { 'Cache-Control': 'private, no-store' }
const CHILD_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
export const maxDuration = 20

export async function GET(request: NextRequest) {
  try {
    const guard = await requireAccess()
    if ('response' in guard) return guard.response
    const childId = request.nextUrl.searchParams.get('child')
    if (!childId || !CHILD_ID.test(childId)) {
      return NextResponse.json({ error: 'invalid_child' }, { status: 400, headers: HEADERS })
    }
    const signal = deadlineSignal(9_000, request.signal)
    // The server client uses service-role access; verify ownership before fetching data.
    const { data: child, error: childError } = await guard.admin.from('children')
      .select('id').eq('id', childId).eq('user_id', guard.user.id).abortSignal(signal).maybeSingle()
    if (childError) throw childError
    if (!child) return NextResponse.json({ error: 'child_not_found' }, { status: 404, headers: HEADERS })

    const now = new Date()
    const { from, through } = recapWindow(now)
    const { data, error } = await guard.admin.from('child_progress')
      .select('concept_id, completed_at, curriculum_concepts!inner(concept_name, subjects!inner(name))')
      .eq('child_id', child.id).eq('status', 'completed')
      .gte('completed_at', from).lte('completed_at', through)
      .order('completed_at', { ascending: false }).order('concept_id')
      .limit(RECAP_LIMIT + 1).abortSignal(signal)
    if (error) throw error
    // Both embeds are many-to-one foreign keys (concept_id → curriculum_concepts;
    // subject_id → subjects). The untyped Supabase schema infers arrays instead.
    return NextResponse.json(summariseRecap(data as unknown as Parameters<typeof summariseRecap>[0] ?? [], now), { headers: HEADERS })
  } catch {
    return NextResponse.json({ error: 'lesson_recap_unavailable' }, { status: 503, headers: HEADERS })
  }
}
