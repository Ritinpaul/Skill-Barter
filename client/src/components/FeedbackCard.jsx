const renderStars = (rating = 0) => {
  const normalized = Math.max(1, Math.min(5, Number(rating) || 0))
  return '★★★★★'.slice(0, normalized) + '☆☆☆☆☆'.slice(0, 5 - normalized)
}

const FeedbackCard = ({ feedback }) => {
  const fromUser = feedback?.fromUser

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">{fromUser?.name || 'Anonymous user'}</p>
          <p className="text-xs text-slate-500">{fromUser?.college || 'College not added'}</p>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold text-amber-600">{renderStars(feedback?.rating)}</p>
          <p className="text-xs text-slate-500">{feedback?.rating || 0}/5</p>
        </div>
      </div>

      {feedback?.comment ? (
        <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">{feedback.comment}</p>
      ) : (
        <p className="mt-3 text-sm text-slate-500">No written comment provided.</p>
      )}

      <p className="mt-3 text-xs text-slate-400">
        {feedback?.createdAt ? new Date(feedback.createdAt).toLocaleDateString() : 'Date unavailable'}
      </p>
    </article>
  )
}

export default FeedbackCard