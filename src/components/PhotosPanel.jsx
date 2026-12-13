import { useCallback, useEffect, useMemo, useState } from 'react'
import { Camera, Check, ShieldCheck, Trash2, X } from 'lucide-react'
import { deletePhoto, errorMessage, listPhotos, reviewPhoto } from '../lib/api'
import { formatDateTime } from '../lib/utils'
import { Alert, Badge, Button, EmptyState, Spinner } from './ui'

const FILTERS = ['pending', 'approved', 'rejected']

/**
 * Admin and advisor review of About page photos.
 * Approving a photo is the only way it can appear on the public page.
 */
export default function PhotosPanel() {
  const [rows, setRows] = useState([])
  const [filter, setFilter] = useState('pending')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      setRows(await listPhotos({ includePending: true }))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const visible = useMemo(
    () =>
      rows
        .filter((row) => (filter === 'pending' ? row.schoolApproved !== true && row.status !== 'rejected' : filter === 'approved' ? row.schoolApproved === true : row.status === 'rejected'))
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))),
    [rows, filter],
  )

  const counts = useMemo(
    () => ({
      pending: rows.filter((row) => row.schoolApproved !== true && row.status !== 'rejected').length,
      approved: rows.filter((row) => row.schoolApproved === true).length,
      rejected: rows.filter((row) => row.status === 'rejected').length,
    }),
    [rows],
  )

  const review = async (row, schoolApproved) => {
    setActionId(row.id)
    setError('')
    setNotice('')
    try {
      await reviewPhoto(row.id, { schoolApproved })
      setNotice(
        schoolApproved
          ? 'Photo approved. It now shows on the About page.'
          : 'Photo rejected. It stays off the public page.',
      )
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setActionId('')
    }
  }

  const remove = async (row) => {
    if (!window.confirm('Delete this photo for good?')) return
    setActionId(row.id)
    setError('')
    setNotice('')
    try {
      await deletePhoto(row.id)
      setNotice('Photo deleted.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setActionId('')
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
          <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          Photo approval
        </p>
        <p className="mt-1.5 text-sm leading-6 text-slate-600">
          Every upload from the About page starts as <strong>not approved</strong>. Check that the
          school allowed the photo and that it holds no personal contact details, then approve it.
          Only approved photos appear on the public page.
        </p>
      </div>

      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={
              filter === option
                ? 'rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold capitalize text-white'
                : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium capitalize text-slate-600 hover:border-accent-300'
            }
          >
            {option} ({counts[option]})
          </button>
        ))}
        <Button variant="ghostLight" size="sm" onClick={load}>
          Refresh
        </Button>
      </div>

      {busy ? (
        <Spinner />
      ) : visible.length === 0 ? (
        <EmptyState icon={Camera} title={`No ${filter} photos`}>
          Photos uploaded from the About page memories and activity slots appear here.
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((row) => (
            <article
              key={row.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <img
                src={row.image}
                alt={row.caption || row.slotLabel || 'Uploaded club photo'}
                className="h-40 w-full object-cover"
                loading="lazy"
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={row.schoolApproved ? 'green' : row.status === 'rejected' ? 'rose' : 'amber'}>
                    {row.schoolApproved ? 'Approved' : row.status === 'rejected' ? 'Rejected' : 'Pending'}
                  </Badge>
                  <span className="text-[11px] text-slate-400">{formatDateTime(row.createdAt)}</span>
                </div>
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-accent-700">
                  {row.slotLabel || row.slot}
                </p>
                {row.caption && <p className="mt-1 text-sm text-slate-600">{row.caption}</p>}
                <p className="mt-1 text-[11px] text-slate-400">
                  {row.uploaderName || row.uploaderEmail}
                  {row.size ? ` · ${Math.round(row.size / 1024)} KB` : ''}
                </p>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {!row.schoolApproved && (
                    <Button
                      size="sm"
                      variant="success"
                      loading={actionId === row.id}
                      onClick={() => review(row, true)}
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  )}
                  {row.schoolApproved && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actionId === row.id}
                      onClick={() => review(row, false)}
                    >
                      <X className="h-3.5 w-3.5" /> Remove from page
                    </Button>
                  )}
                  {!row.schoolApproved && row.status !== 'rejected' && (
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actionId === row.id}
                      onClick={() => review(row, false)}
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghostLight"
                    loading={actionId === row.id}
                    onClick={() => remove(row)}
                    className="text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
