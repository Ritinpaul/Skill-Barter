const renderSkillPills = (skills, emptyMessage) => {
  if (!skills?.length) {
    return <p className="text-sm text-slate-500">{emptyMessage}</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill._id}
          className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
        >
          {skill.skillName}
        </span>
      ))}
    </div>
  )
}

const MatchCard = ({ match, onSendRequest, isSending = false }) => {
  const canSendRequest = match?.skillsYouCanOffer?.length > 0 && match?.skillsYouCanRequest?.length > 0

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">{match.user.name}</h3>
          <p className="text-sm text-slate-600">{match.user.college || 'College not added yet'}</p>
          {match.user.bio ? <p className="mt-2 text-sm text-slate-600">{match.user.bio}</p> : null}
        </div>

        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          Match score: {match.matchScore}
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <section>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">They can teach you</h4>
          {renderSkillPills(match.relevantOffers, 'No matching offered skills found')}
        </section>

        <section>
          <h4 className="mb-2 text-sm font-semibold text-slate-700">You can teach them</h4>
          {renderSkillPills(match.skillsYouCanOffer, 'No matching exchange skill found')}
        </section>
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={() => onSendRequest(match)}
          disabled={!canSendRequest || isSending}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isSending ? 'Sending...' : 'Send Request'}
        </button>
      </div>
    </article>
  )
}

export default MatchCard
