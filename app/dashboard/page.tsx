import { redirect } from 'next/navigation'
import { adminClient, getAccessProfile, getSessionUser, hasAccess } from '../lib/server/access'
import LessonDashboard from './lesson-dashboard'

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ child?: string | string[] }> }) {
  const user = await getSessionUser()
  if (!user) redirect('/auth')

  const admin = adminClient()
  const { child } = await searchParams
  const validChild = typeof child === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(child)

  // Both reads depend only on the verified user, not on each other. Render
  // nothing from the child lookup unless the account also passes the paywall.
  const [profile, childResult] = await Promise.all([
    getAccessProfile(admin, user.id),
    validChild
      ? admin.from('children')
        .select('id, user_id, name, age_group, city, country, language_learning, subjects')
        .eq('id', child)
        .eq('user_id', user.id)
        .maybeSingle()
      : null,
  ])
  if (!hasAccess(profile)) redirect('/subscribe')
  if (childResult?.error) throw childResult.error
  const selectedChild = childResult?.data ?? null
  if (child !== undefined && !selectedChild) redirect('/dashboard/children')

  return <LessonDashboard
    key={selectedChild?.id ?? user.id}
    selectedChild={selectedChild}
    accountId={user.id}
    trialEndsAt={profile?.subscription_status === 'trial' ? profile.trial_end_date : null}
  />
}
