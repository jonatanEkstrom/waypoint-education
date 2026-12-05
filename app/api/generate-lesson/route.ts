import { goalGuidance } from '@/app/lib/server/goal-guidance'
import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { nextGoal } from '@/app/lib/server/next-goal'
import { requireAccess } from '@/app/lib/server/access'
import { quickCheckForGoal } from '@/app/lib/lesson-quick-check'
import { laoCashLessonForGoal } from '@/app/lib/server/lao-cash-lessons'
import { defaultCurrency } from '@/app/dashboard/money-model'
import { fieldMissionForGoal, placeMissionForGoal } from '@/app/lib/server/place-missions'
import { earlyLearningStarter } from '@/app/lib/server/early-learning-starters'

import { curriculumBand, teachingGuidance, CURRICULUM_SUBJECTS } from '@/app/lib/curriculum'

export const maxDuration = 45

export async function POST(request: NextRequest) {
  const guard = await requireAccess()
  if ('response' in guard) return guard.response

  try {
    const { child_id, subject_slug } = await request.json()

    const supabase = guard.admin

    // Service role bypasses RLS, so ownership must be checked explicitly.
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('age_group, focus_time, reading_level, city, country, subjects')
      .eq('id', child_id)
      .eq('user_id', guard.user.id)
      .single()

    if (childError || !child) {
      return NextResponse.json({ error: 'child_not_found' }, { status: 404 })
    }

    if (!(child.subjects ?? []).some((name: string) => CURRICULUM_SUBJECTS[name] === subject_slug)) {
      return NextResponse.json({ error: 'subject_not_selected' }, { status: 404 })
    }
    const city = child.city || 'the local area'
    const country = child.country || ''
    const band = curriculumBand(child.age_group)
    const readTogether = band === '3-4' || band === '5-6'
    const [ageResult, subjectResult] = await Promise.all([
      supabase.from('age_groups').select('id').eq('label', band).single(),
      supabase.from('subjects').select('id').eq('slug', subject_slug).single(),
    ])
    if (ageResult.error || !ageResult.data) {
      return NextResponse.json({ error: 'age_group_not_found' }, { status: 422 })
    }
    if (subjectResult.error || !subjectResult.data) {
      return NextResponse.json({ error: 'subject_not_found' }, { status: 404 })
    }

    const { concept, needsReview } = await nextGoal(supabase, child_id, ageResult.data.id, subjectResult.data.id)
    if (!concept) return NextResponse.json({ error: 'all_complete' }, { status: 200 })

    const variant = needsReview ? 'review' : 'lesson'
    const quickCheck = quickCheckForGoal(concept.concept_key, needsReview)
    const context = { city: child.city, country: child.country, band, goal: concept.concept_key,
      readingLevel: child.reading_level }
    const placeMission = placeMissionForGoal(context)
    const fieldMission = placeMission ? null : fieldMissionForGoal(context)
    function lessonResponse(content: Record<string, unknown>) {
      // Rebuild from the current profile on every response, including cache hits.
      // Never persist this with the lesson or let generated content supply a mission.
      const response: Record<string, unknown> = { ...content, ...(quickCheck ? { quick_check: quickCheck } : {}) }
      delete response.place_mission
      delete response.field_mission
      return NextResponse.json({ ...response,
        ...(placeMission ? { place_mission: placeMission } : {}),
        ...(fieldMission ? { field_mission: fieldMission } : {}),
      })
    }
    const localCash = defaultCurrency(child.country) === 'LAK' ? laoCashLessonForGoal(concept.concept_key) : null
    if (localCash) return lessonResponse({ ...localCash, concept_id: concept.id })
    const cache = () => supabase.from('saved_lessons')
    const { data: existing, error: cacheError } = await cache().select('content')
      .match({ child_id, concept_id: concept.id, variant }).maybeSingle()
    if (cacheError) throw cacheError
    if (existing) return lessonResponse(existing.content)

    async function saveLesson(content: Record<string, unknown>) {
      const key = { child_id, concept_id: concept!.id, variant }
      const { error } = await cache().upsert({ ...key, content }, {
        onConflict: 'child_id,concept_id,variant', ignoreDuplicates: true,
      })
      if (error) throw error
      const { data, error: readError } = await cache().select('content').match(key).single()
      if (readError) throw readError
      return lessonResponse(data.content)
    }

    const starter = earlyLearningStarter(concept.concept_key, needsReview)
    if (starter) return await saveLesson({ ...starter, concept_id: concept.id })

    if (concept.concept_key === 'hist_13plus_source_claim') {
      return saveLesson({
        concept_id: concept.id,
        reading_title: 'What can a source prove?',
        introduction: 'A historical source can support part of a claim without proving every part of it. Compare two fictional practice sources about a bridge opening in 1910.',
        main_content: 'Source A, fictional town notice: “The new bridge cuts the walk to the market from 40 minutes to 15.”\n\nSource B, fictional diary: “I reached the market sooner, but the bridge toll took most of my earnings.”\n\nBoth support the idea that a crossing could save time, but neither tells us how every resident was affected.',
        example: needsReview
          ? 'The notice gives two travel times, so it supports a claim about speed. It says nothing about cost, so it cannot tell us if the journey was cheaper.'
          : 'The diary’s author reports a quicker trip but also a toll. That supports a claim about the author’s own experience without telling us whether other travellers felt the same way.',
        activity: {
          title: 'Test a claim',
          materials: 'Paper and pen, or talk it through',
          time: '10 minutes',
          description: 'Consider the claim “The bridge made the market easier to reach for everyone.” Use one detail from a source to say what the claim gets right. Then identify something the two sources leave uncertain. Revise the claim so that it fits the evidence.',
        },
        discussion_questions: ['Whose experience would you want to hear about before making a claim about everyone in town?'],
        check_for_understanding: 'Does Source B support the claim “The bridge made market trips quicker and cheaper for its diarist”? Point to a detail and explain which part of the claim it supports or challenges.',
        parent_success_criterion: 'The learner independently identifies evidence for a quicker trip and explains that the toll challenges the claim that the trip was cheaper.',
        parent_tip: 'Ask your learner to read the claim aloud and point to the exact words in Source B that they are using.',
      })
    }

    const systemPrompt = `You are a children's lesson writer. Write a lesson that teaches EXACTLY one concept, and no other:

Concept: ${concept.concept_name}
Description: ${concept.concept_description}
${goalGuidance(concept.concept_key)}
Learner: ${child.age_group}
Teaching guidance: ${teachingGuidance(child.age_group)}
${needsReview ? 'This learner needs more support on this goal. Start with a simpler worked example and one scaffolded action, then fade the support for the check.' : ''}
Reading level: ${child.reading_level || "unspecified"}
Preferred focus time: ${child.focus_time || "unspecified"}. Use the shorter of this and the teaching guidance; split longer work into steps with movement breaks.
${readTogether ? 'The age guidance takes priority over any example length or format below. The adult-facing tip or success criterion may use fuller sentences.' : ''}

Do not introduce, explain, or drift into any other topic or concept, even if it seems related. The child's city (${city}, ${country}) may only be used as a backdrop or setting for examples — it must never change the subject matter or pull in unrelated topics. Stay strictly within the bounds of the concept above for the entire lesson.
If using the location, make it matter to the task: ask the learner to notice, read or measure a nearby everyday feature or use a picture if needed. Use it only when this teaches the selected concept without adding another skill. Do not invent names, heights, counts, prices or other local facts; label any pretend example as a model, not as a fact about the place.`

    const userPrompt = `Create a short lesson for this learner on the concept "${concept.concept_name}". Return ONLY valid JSON, no markdown.

OUTPUT this exact JSON:
{
  "concept_id": "${concept.id}",
  "reading_title": "Specific lesson title",
  "introduction": "Exactly 2 sentences introducing the topic. Reference ${city} as a backdrop.",
  "main_content": "Point 1 in 1 sentence.\\n\\nPoint 2 in 1 sentence.\\n\\nPoint 3 in 1 sentence.",
  "example": "One concrete example illustrating the concept.",
  "activity": {
    "title": "Activity name",
    "materials": "Materials or 'None needed'",
    "time": "Short duration consistent with the teaching guidance",
    "description": "${readTogether ? 'At most 3 short steps. One action in each step.' : '3-4 sentences describing what to do.'}"
  },
  "discussion_questions": ["One open-ended question about the topic."],
  "check_for_understanding": "${readTogether ? 'One quick task the child can answer by speaking, pointing or showing.' : 'One quick task or question the learner can answer orally, with objects, or in writing.'}",
  "parent_success_criterion": "What the learner must independently show or explain before moving on.",
  "fun_fact": "One surprising fact in 1 sentence.",
  "parent_tip": "One practical action the parent can take to help the learner start the activity, in one or two short sentences. Do not give away the answer to the understanding check."
}`

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 800,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }, { signal: AbortSignal.any([request.signal, AbortSignal.timeout(26_000)]), maxRetries: 0 })

    const raw = response.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('')
    const lesson = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```\s*$/g, '').trim())
    if (typeof lesson?.reading_title !== 'string' || typeof lesson.main_content !== 'string' ||
        typeof lesson.activity?.description !== 'string' || typeof lesson.check_for_understanding !== 'string') {
      throw new Error('Incomplete lesson')
    }
    delete lesson.place_mission
    delete lesson.field_mission
    return await saveLesson({ ...lesson, concept_id: concept.id })
  } catch (error: any) {
    console.error('[generate-lesson] Failed:', error?.code || error?.name)
    return new Response(JSON.stringify({ error: 'lesson_unavailable' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
