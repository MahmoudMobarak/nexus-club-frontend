import { useCallback, useEffect, useState } from 'react'
import { ChevronDown, Mail, Phone, UserRound } from 'lucide-react'
import { errorMessage, listMembershipRequests, updateMembershipRequest } from '../lib/api'
import { formatDateTime } from '../lib/utils'
import { Alert, Badge, Button, Spinner } from './ui'

const STATUS_TONE = { pending: 'amber', reviewed: 'green' }

function Detail({ label, value }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-line text-sm leading-6 text-ink">{value}</dd>
    </div>
  )
}

export default function RequestsPanel() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    listMembershipRequests()
      .then((list) => setRows(list))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  const markReviewed = async (row) => {
    const status = row.status === 'reviewed' ? 'pending' : 'reviewed'
    try {
      await updateMembershipRequest(row.id, { status, reviewedAt: new Date().toISOString() })
      setRows((list) => list.map((entry) => (entry.id === row.id ? { ...entry, status } : entry)))
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl text-navy-900">Membership registration forms</h2>
          <p className="mt-1 text-sm text-slate-600">
            {rows.length} form{rows.length === 1 ? '' : 's'} sent from the public register page.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load}>
          Refresh
        </Button>
      </div>

      {rows.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          No registration forms yet. Students use the Register tab on the public site.
        </p>
      )}

      <div className="space-y-3">
        {rows.map((row) => {
          const open = openId === row.id
          return (
            <article key={row.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setOpenId(open ? '' : row.id)}
                className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-slate-50"
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-navy-900">{row.fullName}</span>
                    <Badge tone={STATUS_TONE[row.status] || 'slate'}>{row.status || 'pending'}</Badge>
                    {row.leaderWanted && <Badge tone="gold">Leader — {row.leaderPosition}</Badge>}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Class {row.className} · {row.email} · {formatDateTime(row.createdAt)}
                  </span>
                </span>
                <ChevronDown
                  className={open ? 'h-4 w-4 rotate-180 text-slate-400' : 'h-4 w-4 text-slate-400'}
                  aria-hidden="true"
                />
              </button>

              {open && (
                <div className="border-t border-slate-100 px-4 py-4">
                  <dl className="grid gap-4 sm:grid-cols-2">
                    <Detail label="Comp ID" value={row.compId} />
                    <Detail label="Grade" value={row.grade ? `Grade ${row.grade}` : ''} />
                    <Detail label="Parent phone" value={row.parentPhone} />
                    <Detail label="Student phone" value={row.personalPhone} />
                    <Detail label="Interests" value={(row.interests || []).join(', ')} />
                    <Detail label="Why join" value={row.whyJoin} />
                    <Detail label="School problem" value={row.schoolProblem} />
                    <Detail label="Proof links" value={row.proofLinks} />
                    <Detail label="Proof note" value={row.proofNote} />
                    {row.leaderWanted && (
                      <>
                        <Detail label="Leader position" value={row.leaderPosition} />
                        <Detail label="Time per week" value={row.leaderHours} />
                        <Detail label="Plan for the role" value={row.leaderVision} />
                        <Detail label="Experience" value={row.leaderExperience} />
                        <Detail label="Leader proof" value={row.leaderProof} />
                        <Detail label="Reference" value={row.leaderReference} />
                      </>
                    )}
                  </dl>

                  {row.proofImage && (
                    <img
                      src={row.proofImage}
                      alt={`Proof from ${row.fullName}`}
                      className="mt-4 max-h-64 rounded-lg border border-slate-200 object-contain"
                    />
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <a
                      href={`mailto:${row.email}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-700 hover:text-accent-600"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Reply by email
                    </a>
                    {row.parentPhone && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {row.parentPhone}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <UserRound className="h-3.5 w-3.5" aria-hidden="true" /> {row.fullName}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => markReviewed(row)}>
                      {row.status === 'reviewed' ? 'Mark as new' : 'Mark as reviewed'}
                    </Button>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
