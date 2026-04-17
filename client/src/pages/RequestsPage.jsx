import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import api from '../api/axios.js'
import BarterCard from '../components/BarterCard.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const ACTION_ROUTES = {
  accept: '/barter/accept',
  reject: '/barter/reject',
  cancel: '/barter/cancel',
  complete: '/barter/complete',
}

const EMPTY_FEEDBACK_MODAL = {
  open: false,
  request: null,
  rating: 5,
  comment: '',
  submitting: false,
}

const RequestsPage = () => {
  const { user } = useAuth()
  const [tab, setTab] = useState('received')
  const [sent, setSent] = useState([])
  const [received, setReceived] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionRequestId, setActionRequestId] = useState('')
  const [feedbackModal, setFeedbackModal] = useState(EMPTY_FEEDBACK_MODAL)

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const response = await api.get('/barter/my-requests')
      setSent(response.data?.data?.sent || [])
      setReceived(response.data?.data?.received || [])
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load requests')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchRequests()
  }, [])

  const activeRequests = useMemo(() => (tab === 'sent' ? sent : received), [tab, sent, received])

  const handleAction = async (action, requestId) => {
    const route = ACTION_ROUTES[action]
    if (!route) {
      return
    }

    try {
      setActionRequestId(requestId)
      const response = await api.put(`${route}/${requestId}`)
      toast.success(response.data?.message || 'Request updated')
      await fetchRequests()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update request')
    } finally {
      setActionRequestId('')
    }
  }

  const canLeaveFeedback = (request) => {
    if (!request || request.status !== 'completed') {
      return false
    }

    if (tab === 'sent') {
      return !request.feedbackGiven?.sender
    }

    return !request.feedbackGiven?.receiver
  }

  const openFeedbackModal = (request) => {
    setFeedbackModal({
      open: true,
      request,
      rating: 5,
      comment: '',
      submitting: false,
    })
  }

  const closeFeedbackModal = () => {
    setFeedbackModal(EMPTY_FEEDBACK_MODAL)
  }

  const submitFeedback = async (event) => {
    event.preventDefault()

    if (!feedbackModal.request || !user?._id) {
      return
    }

    const isSentTab = tab === 'sent'
    const toUser = isSentTab
      ? feedbackModal.request.receiverId?._id
      : feedbackModal.request.senderId?._id

    if (!toUser) {
      toast.error('Could not resolve feedback recipient')
      return
    }

    try {
      setFeedbackModal((current) => ({ ...current, submitting: true }))

      const response = await api.post('/feedback', {
        barterId: feedbackModal.request._id,
        toUser,
        rating: feedbackModal.rating,
        comment: feedbackModal.comment,
      })

      toast.success(response.data?.message || 'Feedback submitted')
      closeFeedbackModal()
      await fetchRequests()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit feedback')
      setFeedbackModal((current) => ({ ...current, submitting: false }))
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">Barter Requests</h1>
        <p className="mt-2 text-slate-600">Track incoming and outgoing barter exchanges.</p>

        <div className="mt-5 flex gap-2 rounded-lg bg-slate-100 p-1 text-sm">
          <button
            type="button"
            onClick={() => setTab('received')}
            className={`rounded-md px-3 py-2 font-medium transition ${
              tab === 'received' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Received ({received.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('sent')}
            className={`rounded-md px-3 py-2 font-medium transition ${
              tab === 'sent' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sent ({sent.length})
          </button>
        </div>
      </section>

      <section className="mt-6 space-y-4">
        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Loading requests...</div>
        ) : null}

        {!loading && activeRequests.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
            No {tab} requests found.
          </div>
        ) : null}

        {!loading
          ? activeRequests.map((request) => (
              <BarterCard
                key={request._id}
                request={request}
                perspective={tab}
                onAction={handleAction}
                actionInProgress={actionRequestId === request._id}
                canLeaveFeedback={canLeaveFeedback(request)}
                onLeaveFeedback={openFeedbackModal}
                feedbackInProgress={feedbackModal.open && feedbackModal.request?._id === request._id}
              />
            ))
          : null}
      </section>

      {feedbackModal.open && feedbackModal.request ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-semibold text-slate-900">Leave Feedback</h2>
            <p className="mt-1 text-sm text-slate-600">
              Share how this learning exchange went.
            </p>

            <form className="mt-5 space-y-4" onSubmit={submitFeedback}>
              <div>
                <p className="text-sm font-medium text-slate-700">Rating</p>
                <div className="mt-2 flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setFeedbackModal((current) => ({ ...current, rating: value }))}
                      className={`rounded-md border px-3 py-2 text-sm font-semibold transition ${
                        feedbackModal.rating >= value
                          ? 'border-amber-400 bg-amber-50 text-amber-700'
                          : 'border-slate-300 text-slate-500 hover:border-slate-400'
                      }`}
                    >
                      {value}★
                    </button>
                  ))}
                </div>
              </div>

              <label className="block text-sm text-slate-700">
                Comment
                <textarea
                  rows={4}
                  value={feedbackModal.comment}
                  onChange={(event) =>
                    setFeedbackModal((current) => ({ ...current, comment: event.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  maxLength={500}
                  placeholder="What did they do well?"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeFeedbackModal}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  disabled={feedbackModal.submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={feedbackModal.submitting}
                  className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:bg-slate-300"
                >
                  {feedbackModal.submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  )
}

export default RequestsPage
