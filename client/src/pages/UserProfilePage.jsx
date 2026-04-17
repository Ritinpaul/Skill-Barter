import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

import api from '../api/axios.js'

const initialFormState = {
  skillOfferedId: '',
  skillRequestedId: '',
  message: '',
}

const SkillPill = ({ skill }) => (
  <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
    {skill.skillName}
  </span>
)

const UserProfilePage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [userProfile, setUserProfile] = useState(null)
  const [offeredSkills, setOfferedSkills] = useState([])
  const [wantedSkills, setWantedSkills] = useState([])
  const [myOfferedSkills, setMyOfferedSkills] = useState([])
  const [requestForm, setRequestForm] = useState(initialFormState)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      try {
        const [profileResponse, mySkillsResponse] = await Promise.all([
          api.get(`/user/${id}`),
          api.get('/skills/my'),
        ])

        const profileData = profileResponse.data?.data || {}
        const mySkills = mySkillsResponse.data?.data?.skills || []

        const profileUser = profileData.user || null
        const profileOfferedSkills = profileData.skills?.offered || []
        const profileWantedSkills = profileData.skills?.wanted || []
        const myOfferOnly = mySkills.filter((skill) => skill.type === 'offer')

        setUserProfile(profileUser)
        setOfferedSkills(profileOfferedSkills)
        setWantedSkills(profileWantedSkills)
        setMyOfferedSkills(myOfferOnly)

        setRequestForm({
          skillOfferedId: myOfferOnly[0]?._id || '',
          skillRequestedId: profileOfferedSkills[0]?._id || '',
          message: profileUser
            ? `Hi ${profileUser.name.split(' ')[0]}! I would love to exchange skills with you.`
            : '',
        })
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load user profile')
      } finally {
        setLoading(false)
      }
    }

    void fetchData()
  }, [id])

  const canSendRequest = useMemo(
    () => myOfferedSkills.length > 0 && offeredSkills.length > 0,
    [myOfferedSkills, offeredSkills]
  )

  const updateFormField = (field, value) => {
    setRequestForm((current) => ({ ...current, [field]: value }))
  }

  const submitRequest = async (event) => {
    event.preventDefault()

    if (!canSendRequest) {
      toast.error('Both users must have offered skills to create an exchange request')
      return
    }

    if (!requestForm.skillOfferedId || !requestForm.skillRequestedId) {
      toast.error('Please select both offered and requested skills')
      return
    }

    try {
      setSending(true)
      const response = await api.post('/barter/request', {
        receiverId: id,
        skillOfferedId: requestForm.skillOfferedId,
        skillRequestedId: requestForm.skillRequestedId,
        message: requestForm.message,
      })

      toast.success(response.data?.message || 'Exchange request sent')
      navigate('/requests')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send exchange request')
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-slate-600 shadow-sm">Loading profile...</div>
      </main>
    )
  }

  if (!userProfile) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-rose-700 shadow-sm">
          User profile could not be loaded.
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="absolute -top-24 -right-20 h-56 w-56 rounded-full bg-cyan-300/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-amber-300/20 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">Skill Profile</p>
            <h1 className="mt-2 text-4xl font-semibold text-slate-900">{userProfile.name}</h1>
            <p className="mt-2 text-slate-600">{userProfile.college || 'College not added yet'}</p>
            {userProfile.bio ? <p className="mt-3 max-w-3xl text-slate-700">{userProfile.bio}</p> : null}
          </div>

          <div className="rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-right">
            <p className="text-xs uppercase tracking-wide text-cyan-700">Trust score</p>
            <p className="mt-1 text-xl font-semibold text-cyan-900">
              {Number(userProfile.averageRating || 0).toFixed(2)} / 5
            </p>
            <p className="text-xs text-cyan-700">{userProfile.totalFeedbacks || 0} reviews</p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-3">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-2xl font-semibold text-slate-900">Skill Snapshot</h2>
          <p className="mt-1 text-sm text-slate-600">Preview what they can teach and what they are currently learning.</p>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Can Teach</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {offeredSkills.length > 0 ? offeredSkills.map((skill) => <SkillPill key={skill._id} skill={skill} />) : null}
                {offeredSkills.length === 0 ? <p className="text-sm text-slate-500">No offered skills listed.</p> : null}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Wants To Learn</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {wantedSkills.length > 0 ? wantedSkills.map((skill) => <SkillPill key={skill._id} skill={skill} />) : null}
                {wantedSkills.length === 0 ? <p className="text-sm text-slate-500">No wanted skills listed.</p> : null}
              </div>
            </div>
          </div>
        </article>

        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Request Exchange</h2>
            <Link to="/users" className="text-xs font-semibold text-cyan-700 hover:text-cyan-900">
              Back to users
            </Link>
          </div>

          <p className="mt-2 text-sm text-slate-600">Submit a barter request with a clear skill-for-skill proposal.</p>

          <form className="mt-5 space-y-4" onSubmit={submitRequest}>
            <label className="block text-sm text-slate-700">
              I will teach
              <select
                value={requestForm.skillOfferedId}
                onChange={(event) => updateFormField('skillOfferedId', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                required
              >
                {myOfferedSkills.map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.skillName}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm text-slate-700">
              I want to learn
              <select
                value={requestForm.skillRequestedId}
                onChange={(event) => updateFormField('skillRequestedId', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                required
              >
                {offeredSkills.map((skill) => (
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
                value={requestForm.message}
                onChange={(event) => updateFormField('message', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                maxLength={300}
              />
            </label>

            {!canSendRequest ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                You need at least one offered skill on your profile, and this user must also offer at least one skill.
              </p>
            ) : null}

            <button
              type="submit"
              disabled={sending || !canSendRequest}
              className="w-full rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {sending ? 'Sending request...' : 'Send Exchange Request'}
            </button>
          </form>
        </aside>
      </section>
    </main>
  )
}

export default UserProfilePage
