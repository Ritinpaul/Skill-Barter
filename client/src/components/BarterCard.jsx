const statusStyles = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  accepted: 'bg-sky-100 text-sky-800 border-sky-200',
  completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-100 text-rose-800 border-rose-200',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-200',
}

const formatStatus = (status = '') => status.charAt(0).toUpperCase() + status.slice(1)

const BarterCard = ({
  request,
  perspective,
  onAction,
  actionInProgress = false,
  canLeaveFeedback = false,
  onLeaveFeedback,
  feedbackInProgress = false,
}) => {
  const counterpart = perspective === 'sent' ? request.receiverId : request.senderId
  const canAcceptOrReject = perspective === 'received' && request.status === 'pending'
  const canCancel = perspective === 'sent' && request.status === 'pending'
  const canComplete = request.status === 'accepted'

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{counterpart?.name || 'Unknown user'}</h3>
          <p className="text-sm text-slate-600">{counterpart?.college || 'College not available'}</p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            statusStyles[request.status] || statusStyles.cancelled
          }`}
        >
          {formatStatus(request.status)}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
        <div className="rounded-md bg-slate-50 p-3">
          <p className="font-semibold text-slate-900">You offer</p>
          <p>{request.skillOfferedId?.skillName || 'N/A'}</p>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <p className="font-semibold text-slate-900">You learn</p>
          <p>{request.skillRequestedId?.skillName || 'N/A'}</p>
        </div>
      </div>

      {request.message ? <p className="mt-4 text-sm text-slate-600">"{request.message}"</p> : null}

      <div className="mt-5 flex flex-wrap gap-2">
        {canAcceptOrReject ? (
          <>
            <button
              type="button"
              onClick={() => onAction('accept', request._id)}
              disabled={actionInProgress}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => onAction('reject', request._id)}
              disabled={actionInProgress}
              className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reject
            </button>
          </>
        ) : null}

        {canCancel ? (
          <button
            type="button"
            onClick={() => onAction('cancel', request._id)}
            disabled={actionInProgress}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        ) : null}

        {canComplete ? (
          <button
            type="button"
            onClick={() => onAction('complete', request._id)}
            disabled={actionInProgress}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Mark Complete
          </button>
        ) : null}

        {canLeaveFeedback ? (
          <button
            type="button"
            onClick={() => onLeaveFeedback?.(request)}
            disabled={feedbackInProgress}
            className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {feedbackInProgress ? 'Opening...' : 'Leave Feedback'}
          </button>
        ) : null}
      </div>
    </article>
  )
}

export default BarterCard
