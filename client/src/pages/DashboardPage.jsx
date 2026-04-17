import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'

import api from '../api/axios.js'
import { useAuth } from '../context/AuthContext.jsx'

const DashboardPage = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState({
    offeredSkills: 0,
    wantedSkills: 0,
    totalRequests: 0,
    pendingRequests: 0,
    completedRequests: 0,
    matchesFound: 0,
    averageRating: Number(user?.averageRating || 0),
    totalFeedbacks: Number(user?.totalFeedbacks || 0),
  })

  useEffect(() => {
    if (!user?._id) {
      setLoading(false)
      return
    }

    const fetchOverview = async () => {
      setLoading(true)

      const [skillsResult, requestsResult, matchesResult, feedbackResult] = await Promise.allSettled([
        api.get('/skills/my'),
        api.get('/barter/my-requests'),
        api.get('/match'),
        api.get(`/feedback/${user._id}`),
      ])

      const next = {
        offeredSkills: 0,
        wantedSkills: 0,
        totalRequests: 0,
        pendingRequests: 0,
        completedRequests: 0,
        matchesFound: 0,
        averageRating: Number(user.averageRating || 0),
        totalFeedbacks: Number(user.totalFeedbacks || 0),
      }

      if (skillsResult.status === 'fulfilled') {
        const skills = skillsResult.value.data?.data?.skills || []
        next.offeredSkills = skills.filter((skill) => skill.type === 'offer').length
        next.wantedSkills = skills.filter((skill) => skill.type === 'want').length
      } else {
        toast.error('Could not load skill stats for dashboard')
      }

      if (requestsResult.status === 'fulfilled') {
        const sent = requestsResult.value.data?.data?.sent || []
        const received = requestsResult.value.data?.data?.received || []
        const allRequests = [...sent, ...received]
        next.totalRequests = allRequests.length
        next.pendingRequests = allRequests.filter((request) => request.status === 'pending').length
        next.completedRequests = allRequests.filter((request) => request.status === 'completed').length
      } else {
        toast.error('Could not load request stats for dashboard')
      }

      if (matchesResult.status === 'fulfilled') {
        next.matchesFound = matchesResult.value.data?.data?.matches?.length || 0
      } else {
        toast.error('Could not load match stats for dashboard')
      }

      if (feedbackResult.status === 'fulfilled') {
        const summary = feedbackResult.value.data?.data?.summary
        next.averageRating = Number(summary?.averageRating || 0)
        next.totalFeedbacks = Number(summary?.totalFeedbacks || 0)
      } else {
        toast.error('Could not load feedback stats for dashboard')
      }

      setOverview(next)
      setLoading(false)
    }

    void fetchOverview()
  }, [user?._id, user?.averageRating, user?.totalFeedbacks])

  const statCards = useMemo(
    () => [
      { label: 'Offered Skills', value: overview.offeredSkills },
      { label: 'Wanted Skills', value: overview.wantedSkills },
      { label: 'Total Requests', value: overview.totalRequests },
      { label: 'Pending Requests', value: overview.pendingRequests },
      { label: 'Completed Exchanges', value: overview.completedRequests },
      { label: 'Matches Found', value: overview.matchesFound },
      { label: 'Average Rating', value: overview.averageRating.toFixed(2) },
      { label: 'Feedback Count', value: overview.totalFeedbacks },
    ],
    [overview]
  )

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-600">
          Welcome back, {user?.name || 'Learner'}. Here is your skill barter overview.
        </p>

        {loading ? <p className="mt-6 text-sm text-slate-500">Loading dashboard overview...</p> : null}

        {!loading ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => (
              <article key={card.label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{card.value}</p>
              </article>
            ))}
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            to="/profile"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Update Profile
          </Link>
          <Link
            to="/match"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Explore Matches
          </Link>
          <Link
            to="/requests"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            View Requests
          </Link>
        </div>
      </section>
    </main>
  )
}

export default DashboardPage
