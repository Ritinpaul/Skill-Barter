import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'

import api from '../api/axios.js'

const renderStars = (rating = 0) => {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0))
  const rounded = Math.round(safeRating)
  return '★★★★★'.slice(0, rounded) + '☆☆☆☆☆'.slice(0, 5 - rounded)
}

const UsersPage = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [skillQuery, setSkillQuery] = useState('')

  const fetchUsers = async (rawQuery = '') => {
    const trimmedQuery = rawQuery.trim()

    if (trimmedQuery.length > 0 && trimmedQuery.length < 2) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const response = trimmedQuery
        ? await api.get('/user/search', { params: { skill: trimmedQuery } })
        : await api.get('/user/all')

      setUsers(response.data?.data?.users || [])
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchUsers(skillQuery)
    }, 320)

    return () => clearTimeout(timer)
  }, [skillQuery])

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="absolute -top-20 -right-20 h-44 w-44 rounded-full bg-cyan-300/30 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold text-slate-900">Explore Talent</h1>
            <p className="mt-2 text-slate-600">
              Search by a specific skill and open profiles to request focused skill exchanges.
            </p>
          </div>

          <label className="w-full max-w-sm text-sm text-slate-700">
            Search by skill
            <input
              value={skillQuery}
              onChange={(event) => setSkillQuery(event.target.value)}
              placeholder="e.g. React, Photoshop, Python"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none ring-cyan-900/10 focus:ring"
            />
          </label>
        </div>
      </section>

      <section className="mt-6">
        {skillQuery.trim().length === 1 ? (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Type at least 2 characters to run a skill search.
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Loading users...</div>
        ) : null}

        {!loading && users.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
            No users available yet.
          </div>
        ) : null}

        {!loading && users.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {users.map((user) => (
              <article
                key={user._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{user.name}</h2>
                    <p className="text-sm text-slate-600">{user.college || 'College not added'}</p>
                    <p className="mt-1 text-xs text-slate-500">{user.email}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-amber-600">{renderStars(user.averageRating)}</p>
                    <p className="text-xs text-slate-500">
                      {Number(user.averageRating || 0).toFixed(2)} ({user.totalFeedbacks || 0} reviews)
                    </p>
                  </div>
                </div>

                {user.matchedSkills?.length ? (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-cyan-700">Matched skills</p>
                    <div className="flex flex-wrap gap-2">
                      {user.matchedSkills.map((skill) => (
                        <span
                          key={`${user._id}-${skill._id}`}
                          className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700"
                        >
                          {skill.skillName}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {user.offeredSkillsPreview?.length ? (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Top offered skills</p>
                    <div className="flex flex-wrap gap-2">
                      {user.offeredSkillsPreview.map((skill) => (
                        <span
                          key={`${user._id}-${skill._id}`}
                          className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                        >
                          {skill.skillName}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {user.bio ? <p className="mt-3 text-sm text-slate-700">{user.bio}</p> : null}

                <div className="mt-5">
                  <Link
                    to={`/users/${user._id}`}
                    className="inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                  >
                    Open profile and request exchange
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  )
}

export default UsersPage
