import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import api from '../api/axios.js'
import MatchCard from '../components/MatchCard.jsx'

const CATEGORY_OPTIONS = [
  'All',
  'Programming',
  'Design',
  'Data Science',
  'Marketing',
  'Music',
  'Language',
  'Photography',
  'Writing',
  'Other',
]

const EMPTY_REQUEST_STATE = {
  open: false,
  match: null,
  skillOfferedId: '',
  skillRequestedId: '',
  message: '',
  sending: false,
}

const MatchPage = () => {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [requestState, setRequestState] = useState(EMPTY_REQUEST_STATE)

  const fetchMatches = async (selectedCategory) => {
    try {
      setLoading(true)
      const response = await api.get('/match', {
        params: selectedCategory === 'All' ? undefined : { category: selectedCategory },
      })

      setMatches(response.data?.data?.matches || [])
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load matches')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchMatches(category)
  }, [category])

  const closeRequestModal = () => {
    setRequestState(EMPTY_REQUEST_STATE)
  }

  const openRequestModal = (match) => {
    const defaultOffered = match.skillsYouCanOffer?.[0]?._id || ''
    const defaultRequested = match.skillsYouCanRequest?.[0]?._id || ''

    setRequestState({
      open: true,
      match,
      skillOfferedId: defaultOffered,
      skillRequestedId: defaultRequested,
      message: `Hi ${match.user.name.split(' ')[0]}! Would you like to exchange skills?`,
      sending: false,
    })
  }

  const updateRequestField = (field, value) => {
    setRequestState((prev) => ({ ...prev, [field]: value }))
  }

  const handleSendRequest = async (event) => {
    event.preventDefault()

    if (!requestState.match) {
      return
    }

    if (!requestState.skillOfferedId || !requestState.skillRequestedId) {
      toast.error('Select both offered and requested skills before sending')
      return
    }

    try {
      setRequestState((prev) => ({ ...prev, sending: true }))

      const response = await api.post('/barter/request', {
        receiverId: requestState.match.user._id,
        skillOfferedId: requestState.skillOfferedId,
        skillRequestedId: requestState.skillRequestedId,
        message: requestState.message,
      })

      toast.success(response.data?.message || 'Barter request sent')
      closeRequestModal()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send request')

      setRequestState((prev) => ({ ...prev, sending: false }))
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Skill Matches</h1>
            <p className="mt-2 text-slate-600">
              Discover students who can teach what you need and learn what you offer.
            </p>
          </div>

          <label className="flex flex-col gap-1 text-sm text-slate-700">
            Filter by category
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-md border border-slate-300 px-3 py-2"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="mt-6 space-y-4">
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Loading matches...</div>
        ) : null}

        {!loading && matches.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
            No compatible matches found yet. Add more skills in your profile to improve match quality.
          </div>
        ) : null}

        {!loading
          ? matches.map((match) => (
              <MatchCard
                key={match.user._id}
                match={match}
                onSendRequest={openRequestModal}
                isSending={requestState.sending && requestState.match?.user?._id === match.user._id}
              />
            ))
          : null}
      </section>

      {requestState.open && requestState.match ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-slate-900">
              Send request to {requestState.match.user.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Choose what you will teach and what you want to learn.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleSendRequest}>
              <label className="block text-sm text-slate-700">
                I will teach
                <select
                  value={requestState.skillOfferedId}
                  onChange={(event) => updateRequestField('skillOfferedId', event.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  required
                >
                  {requestState.match.skillsYouCanOffer.map((skill) => (
                    <option key={skill._id} value={skill._id}>
                      {skill.skillName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-slate-700">
                I want to learn
                <select
                  value={requestState.skillRequestedId}
                  onChange={(event) => updateRequestField('skillRequestedId', event.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  required
                >
                  {requestState.match.skillsYouCanRequest.map((skill) => (
                    <option key={skill._id} value={skill._id}>
                      {skill.skillName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm text-slate-700">
                Message
                <textarea
                  rows={4}
                  value={requestState.message}
                  onChange={(event) => updateRequestField('message', event.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  maxLength={250}
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeRequestModal}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  disabled={requestState.sending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={requestState.sending}
                  className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:bg-slate-300"
                >
                  {requestState.sending ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  )
}

export default MatchPage
