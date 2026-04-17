import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import api from '../api/axios.js'
import FeedbackCard from '../components/FeedbackCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const categories = [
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

const proficiencyLevels = ['Beginner', 'Intermediate', 'Advanced']

const ProfilePage = () => {
  const { user, updateCurrentUser } = useAuth()

  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    college: '',
  })
  const [skillForm, setSkillForm] = useState({
    skillName: '',
    type: 'offer',
    category: 'Other',
    proficiencyLevel: 'Intermediate',
    description: '',
  })

  const [skills, setSkills] = useState([])
  const [feedbacks, setFeedbacks] = useState([])
  const [feedbackSummary, setFeedbackSummary] = useState({ averageRating: 0, totalFeedbacks: 0 })
  const [loadingSkills, setLoadingSkills] = useState(true)
  const [loadingFeedback, setLoadingFeedback] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingSkill, setSavingSkill] = useState(false)

  useEffect(() => {
    if (!user) {
      return
    }

    setProfileForm({
      name: user.name || '',
      bio: user.bio || '',
      college: user.college || '',
    })
  }, [user])

  useEffect(() => {
    void fetchMySkills()
  }, [])

  useEffect(() => {
    if (!user?._id) {
      return
    }

    void fetchFeedback(user._id)
  }, [user?._id])

  const fetchMySkills = async () => {
    setLoadingSkills(true)
    try {
      const response = await api.get('/skills/my')
      setSkills(response.data.data?.skills || [])
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to load skills'
      toast.error(message)
    } finally {
      setLoadingSkills(false)
    }
  }

  const fetchFeedback = async (userId) => {
    setLoadingFeedback(true)
    try {
      const response = await api.get(`/feedback/${userId}`)
      setFeedbacks(response.data?.data?.feedbacks || [])
      setFeedbackSummary(
        response.data?.data?.summary || {
          averageRating: 0,
          totalFeedbacks: 0,
        }
      )
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to load feedback'
      toast.error(message)
    } finally {
      setLoadingFeedback(false)
    }
  }

  const offeredSkills = useMemo(
    () => skills.filter((skill) => skill.type === 'offer'),
    [skills]
  )

  const wantedSkills = useMemo(() => skills.filter((skill) => skill.type === 'want'), [skills])

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setProfileForm((current) => ({ ...current, [name]: value }))
  }

  const handleSkillChange = (event) => {
    const { name, value } = event.target
    setSkillForm((current) => ({ ...current, [name]: value }))
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()
    setSavingProfile(true)

    try {
      const response = await api.put('/user/update', profileForm)
      const updatedUser = response.data.data?.user
      if (updatedUser) {
        updateCurrentUser(updatedUser)
      }
      toast.success(response.data.message || 'Profile updated')
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed'
      toast.error(message)
    } finally {
      setSavingProfile(false)
    }
  }

  const handleSkillSubmit = async (event) => {
    event.preventDefault()
    setSavingSkill(true)

    try {
      const response = await api.post('/skills/add', skillForm)
      const createdSkill = response.data.data?.skill
      if (createdSkill) {
        setSkills((current) => [createdSkill, ...current])
      } else {
        await fetchMySkills()
      }

      setSkillForm({
        skillName: '',
        type: skillForm.type,
        category: 'Other',
        proficiencyLevel: 'Intermediate',
        description: '',
      })

      toast.success(response.data.message || 'Skill added')
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add skill'
      toast.error(message)
    } finally {
      setSavingSkill(false)
    }
  }

  const handleDeleteSkill = async (skillId) => {
    try {
      const response = await api.delete(`/skills/${skillId}`)
      setSkills((current) => current.filter((skill) => skill._id !== skillId))
      toast.success(response.data.message || 'Skill deleted')
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete skill'
      toast.error(message)
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1">
          <h1 className="text-2xl font-semibold text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-600">Update your details for better matches.</p>

          <form onSubmit={handleProfileSubmit} className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                type="text"
                name="name"
                value={profileForm.name}
                onChange={handleProfileChange}
                required
                minLength={2}
                maxLength={60}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              College
              <input
                type="text"
                name="college"
                value={profileForm.college}
                onChange={handleProfileChange}
                maxLength={120}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Bio
              <textarea
                name="bio"
                value={profileForm.bio}
                onChange={handleProfileChange}
                maxLength={300}
                rows={4}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              />
            </label>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full rounded-md bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-2xl font-semibold text-slate-900">My Skills</h2>
          <p className="mt-1 text-sm text-slate-600">
            Add what you can offer and what you want to learn.
          </p>

          <form onSubmit={handleSkillSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700 md:col-span-2">
              Skill Name
              <input
                type="text"
                name="skillName"
                value={skillForm.skillName}
                onChange={handleSkillChange}
                required
                minLength={2}
                maxLength={80}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Type
              <select
                name="type"
                value={skillForm.type}
                onChange={handleSkillChange}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              >
                <option value="offer">I can offer this</option>
                <option value="want">I want to learn this</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Category
              <select
                name="category"
                value={skillForm.category}
                onChange={handleSkillChange}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700 md:col-span-2">
              Proficiency
              <select
                name="proficiencyLevel"
                value={skillForm.proficiencyLevel}
                onChange={handleSkillChange}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              >
                {proficiencyLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700 md:col-span-2">
              Description
              <textarea
                name="description"
                value={skillForm.description}
                onChange={handleSkillChange}
                maxLength={200}
                rows={3}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none ring-slate-900/10 focus:ring"
              />
            </label>

            <button
              type="submit"
              disabled={savingSkill}
              className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 md:col-span-2"
            >
              {savingSkill ? 'Adding skill...' : 'Add Skill'}
            </button>
          </form>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <section>
              <h3 className="text-lg font-semibold text-slate-900">Offered Skills</h3>
              {loadingSkills ? (
                <p className="mt-2 text-sm text-slate-500">Loading...</p>
              ) : offeredSkills.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No offered skills yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {offeredSkills.map((skill) => (
                    <li
                      key={skill._id}
                      className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-slate-900">{skill.skillName}</p>
                          <p className="text-xs text-slate-500">
                            {skill.category} • {skill.proficiencyLevel}
                          </p>
                          {skill.description ? <p className="mt-1 text-xs">{skill.description}</p> : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            void handleDeleteSkill(skill._id)
                          }}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <h3 className="text-lg font-semibold text-slate-900">Wanted Skills</h3>
              {loadingSkills ? (
                <p className="mt-2 text-sm text-slate-500">Loading...</p>
              ) : wantedSkills.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">No wanted skills yet.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {wantedSkills.map((skill) => (
                    <li
                      key={skill._id}
                      className="rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-slate-900">{skill.skillName}</p>
                          <p className="text-xs text-slate-500">
                            {skill.category} • {skill.proficiencyLevel}
                          </p>
                          {skill.description ? <p className="mt-1 text-xs">{skill.description}</p> : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            void handleDeleteSkill(skill._id)
                          }}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Feedback Received</h2>
            <p className="mt-1 text-sm text-slate-600">Ratings from completed barter exchanges.</p>
          </div>

          <div className="rounded-lg bg-slate-100 px-4 py-2 text-right">
            <p className="text-lg font-semibold text-slate-900">
              {Number(feedbackSummary.averageRating || 0).toFixed(2)}/5
            </p>
            <p className="text-xs text-slate-600">{feedbackSummary.totalFeedbacks || 0} reviews</p>
          </div>
        </div>

        {loadingFeedback ? <p className="mt-4 text-sm text-slate-500">Loading feedback...</p> : null}

        {!loadingFeedback && feedbacks.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No feedback yet. Complete exchanges to build your trust score.</p>
        ) : null}

        {!loadingFeedback && feedbacks.length > 0 ? (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {feedbacks.map((feedback) => (
              <FeedbackCard key={feedback._id} feedback={feedback} />
            ))}
          </div>
        ) : null}
      </section>
    </main>
  )
}

export default ProfilePage