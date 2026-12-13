import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BadgeCheck,
  CalendarPlus,
  Check,
  Download,
  Inbox,
  Mail,
  MailOpen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  deleteContent,
  deleteEvent,
  deleteContactMessage,
  errorMessage,
  getMember,
  listApplications,
  listContactMessages,
  listContent,
  listEvents,
  listMembers,
  listRegistrations,
  loadSampleContent,
  saveContent,
  saveEvent,
  saveMember,
  updateApplication,
  updateContactMessage,
} from '../lib/api'
import {
  AWARD_CATEGORIES,
  EMPTY_PERMISSIONS,
  EVENT_TYPES,
  GRADES,
  MEMBER_ROLES,
  MEMBER_STATUSES,
  PERMISSIONS,
  PILLARS,
  ROLE_LABELS,
} from '../lib/constants'
import { downloadCsv, formatDate, formatDateTime, splitLines } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Spinner,
  Stat,
  Textarea,
} from './ui'

/* --------------------------------------------------------------- utilities */

function useLoader(loader, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)

  const reload = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      setData(await loader())
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    reload()
  }, [reload])

  return { data, error, busy, reload }
}

function StatusBadge({ status }) {
  const tone =
    status === 'approved' || status === 'resolved'
      ? 'green'
      : status === 'pending' || status === 'new'
        ? 'amber'
        : status === 'suspended' || status === 'rejected'
          ? 'rose'
          : 'slate'
  return <Badge tone={tone}>{status}</Badge>
}

/* ---------------------------------------------------------------- overview */

export function OverviewPanel({ onOpenTab, sections = null }) {
  const { isAdmin } = useAuth()
  const { data, busy, reload, error } = useLoader(async () => {
    const [applications, members, events, registrations, messages] = await Promise.all([
      listApplications().catch(() => []),
      listMembers().catch(() => []),
      listEvents({ includeDrafts: true }).catch(() => []),
      listRegistrations().catch(() => []),
      listContactMessages().catch(() => []),
    ])
    return { applications, members, events, registrations, messages }
  }, [])

  const [seedMessage, setSeedMessage] = useState('')
  const [seeding, setSeeding] = useState(false)

  if (busy && !data) return <Spinner />
  if (error) return <Alert tone="error">{error}</Alert>

  const upcoming = data.events.filter((event) => String(event.date) >= new Date().toISOString().slice(0, 10))
  const pending = data.applications.filter((app) => app.status === 'pending')
  const unread = data.messages.filter((message) => message.status === 'new')
  const leaders = data.members.filter((member) => member.role === 'leader' && member.status === 'approved')
  const shows = (key) => !sections || sections.includes(key)

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shows('applications') && <Stat label="Pending applications" value={pending.length} icon={Inbox} />}
        <Stat label="Approved members" value={data.members.filter((m) => m.status === 'approved').length} icon={BadgeCheck} />
        <Stat label="Active leaders" value={leaders.length} icon={Users} />
        <Stat label="Upcoming events" value={upcoming.length} icon={CalendarPlus} />
        <Stat label="Total registrations" value={data.registrations.length} icon={UserCheck} />
        {shows('inbox') && <Stat label="Unread messages" value={unread.length} icon={Mail} />}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Needs attention
            </h3>
            <Button variant="ghostLight" size="sm" onClick={reload}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </Button>
          </div>
          <ul className="mt-3 space-y-2">
            {shows('applications') && (
              <li className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="text-sm text-slate-700">
                  {pending.length} application{pending.length === 1 ? '' : 's'} waiting for review
                </span>
                <Button size="sm" variant="outline" onClick={() => onOpenTab?.('applications')}>
                  Review
                </Button>
              </li>
            )}
            {shows('inbox') && (
              <li className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="text-sm text-slate-700">
                  {unread.length} unread contact message{unread.length === 1 ? '' : 's'}
                </span>
                <Button size="sm" variant="outline" onClick={() => onOpenTab?.('inbox')}>
                  Open inbox
                </Button>
              </li>
            )}
            {shows('events') && (
              <li className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5">
                <span className="text-sm text-slate-700">
                  {data.events.filter((event) => event.status !== 'published').length} event draft(s)
                  not published
                </span>
                <Button size="sm" variant="outline" onClick={() => onOpenTab?.('events')}>
                  Events
                </Button>
              </li>
            )}
          </ul>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Signed-in roles</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Admins and advisors have every permission. Student leaders see only the modules enabled
            in their permission map.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {MEMBER_ROLES.map((role) => (
              <Badge key={role} tone={role === 'admin' || role === 'advisor' ? 'cyan' : 'slate'}>
                {ROLE_LABELS[role]}
              </Badge>
            ))}
          </div>
          {isAdmin && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Sample content
              </p>
              <p className="mt-1.5 text-xs leading-5 text-slate-500">
                Copy the launch-year sample events, activities, awards and leader cards into the
                database. Existing records with the same id are overwritten.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2.5"
                loading={seeding}
                onClick={async () => {
                  setSeeding(true)
                  setSeedMessage('')
                  try {
                    const count = await loadSampleContent()
                    setSeedMessage(`${count} records written.`)
                    await reload()
                  } catch (err) {
                    setSeedMessage(errorMessage(err))
                  } finally {
                    setSeeding(false)
                  }
                }}
              >
                <Sparkles className="h-3.5 w-3.5" /> Load sample content
              </Button>
              {seedMessage && <p className="mt-2 text-xs font-medium text-slate-600">{seedMessage}</p>}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ applications */

export function ApplicationsPanel() {
  const { data, busy, reload, error } = useLoader(() => listApplications(), [])
  const [status, setStatus] = useState('pending')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [busyAction, setBusyAction] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (data || [])
      .filter((app) => (status === 'all' ? true : app.status === status))
      .filter((app) =>
        term
          ? `${app.fullName} ${app.email} ${app.grade} ${app.preferredRole}`.toLowerCase().includes(term)
          : true,
      )
  }, [data, status, search])

  const decide = async (application, decision) => {
    setBusyAction(true)
    setActionError('')
    try {
      if (decision === 'approved') {
        const existing = await getMember(application.email)
        if (existing) {
          await saveMember(application.email, { status: 'approved' })
        } else {
          await saveMember(
            application.email,
            {
              fullName: application.fullName,
              grade: application.grade,
              role: 'member',
              status: 'approved',
              leadershipTitle: '',
              accessPermissions: EMPTY_PERMISSIONS,
              schoolApprovedMedia: false,
              notifications: { events: true, news: true, programmes: true },
              displayPreferences: { showOnLeadersPage: false, showPhoto: false },
              createdAt: new Date().toISOString(),
            },
            { create: true },
          )
        }
      }
      await updateApplication(application.id, {
        status: decision,
        reviewedAt: new Date().toISOString(),
      })
      setNotice(
        decision === 'approved'
          ? `${application.fullName} is now an approved member.`
          : `${application.fullName}'s application was rejected.`,
      )
      setSelected(null)
      await reload()
    } catch (err) {
      setActionError(errorMessage(err))
    } finally {
      setBusyAction(false)
    }
  }

  return (
    <div className="space-y-4">
      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['pending', 'approved', 'rejected', 'all'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatus(option)}
              className={
                status === option
                  ? 'rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold capitalize text-white'
                  : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium capitalize text-slate-600 hover:border-accent-300'
              }
            >
              {option}
              {option !== 'all' && ` (${(data || []).filter((a) => a.status === option).length})`}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email"
            className="pl-9"
            aria-label="Search applications"
          />
        </div>
      </div>

      {busy ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title="No applications here">
          New applications appear as students submit the form on /apply.
        </EmptyState>
      ) : (
        <div>
          <ul className="space-y-2 md:hidden">
            {rows.map((app) => (
              <li key={app.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{app.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{app.email}</p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Grade {app.grade} ·{' '}
                  {app.track === 'leadership' ? app.preferredRole || 'Leadership' : 'General member'}
                </p>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">{formatDate(app.createdAt)}</span>
                  <Button size="sm" variant="outline" onClick={() => setSelected(app)}>
                    Review
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
            <div className="overflow-x-auto">
              <table className="data-table min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Applicant</th>
                    <th className="px-4 py-3 font-semibold">Grade</th>
                    <th className="px-4 py-3 font-semibold">Track</th>
                    <th className="hidden px-4 py-3 font-semibold lg:table-cell">Submitted</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{app.fullName}</p>
                        <p className="text-xs text-slate-500">{app.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{app.grade}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {app.track === 'leadership' ? app.preferredRole || 'Leadership' : 'General'}
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-slate-500 lg:table-cell">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => setSelected(app)}>
                          Review
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => {
          setSelected(null)
          setActionError('')
        }}
        title={selected?.fullName || 'Application'}
        description={selected ? `${selected.email} · Grade ${selected.grade}` : ''}
        size="lg"
        footer={
          selected && selected.status === 'pending' ? (
            <>
              <Button
                variant="danger"
                loading={busyAction}
                onClick={() => decide(selected, 'rejected')}
              >
                Reject
              </Button>
              <Button
                variant="success"
                loading={busyAction}
                onClick={() => decide(selected, 'approved')}
              >
                <Check className="h-4 w-4" /> Approve as member
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setSelected(null)}>
              Close
            </Button>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            {actionError && <Alert tone="error">{actionError}</Alert>}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Track</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {selected.track === 'leadership' ? 'Leadership' : 'General member'}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Role wanted</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {selected.preferredRole || '—'}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Status</p>
                <p className="mt-1">
                  <StatusBadge status={selected.status} />
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Areas of interest
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(selected.interests || []).map((interest) => (
                  <Badge key={interest} tone="slate">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Skills and experience
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">
                {selected.skills || 'Not provided.'}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Motivation
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">
                {selected.motivation}
              </p>
            </div>

            {selected.status === 'approved' && (
              <Alert tone="success">
                Approved. Manage this member’s role and leader permissions in the Members tab.
              </Alert>
            )}
            <p className="text-[11px] text-slate-500">
              This record contains personal data. Do not copy it outside school systems.
            </p>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ----------------------------------------------------------------- members */

export function MembersPanel() {
  const { data, busy, reload, error } = useLoader(() => listMembers(), [])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()
    return (data || [])
      .filter((member) => (statusFilter === 'all' ? true : member.status === statusFilter))
      .filter((member) =>
        term ? `${member.fullName} ${member.email} ${member.leadershipTitle}`.toLowerCase().includes(term) : true,
      )
      .sort((a, b) => (a.leadershipTitle ? 0 : 1) - (b.leadershipTitle ? 0 : 1))
  }, [data, search, statusFilter])

  const openMember = (member) => {
    setSelected(member)
    setSaveError('')
    setForm({
      fullName: member.fullName || '',
      grade: member.grade || '',
      role: member.role || 'member',
      status: member.status || 'pending',
      leadershipTitle: member.leadershipTitle || '',
      schoolApprovedMedia: Boolean(member.schoolApprovedMedia),
      accessPermissions: { ...EMPTY_PERMISSIONS, ...(member.accessPermissions || {}) },
    })
  }

  const save = async () => {
    if (!selected || !form) return
    setSaving(true)
    setSaveError('')
    try {
      await saveMember(selected.email, {
        fullName: form.fullName,
        grade: form.grade,
        role: form.role,
        status: form.status,
        leadershipTitle: form.leadershipTitle,
        schoolApprovedMedia: form.schoolApprovedMedia,
        accessPermissions: form.accessPermissions,
      })
      setSelected(null)
      await reload()
    } catch (err) {
      setSaveError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const togglePermission = (key) => {
    setForm((current) => ({
      ...current,
      accessPermissions: { ...current.accessPermissions, [key]: !current.accessPermissions[key] },
    }))
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['all', ...MEMBER_STATUSES].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatusFilter(option)}
              className={
                statusFilter === option
                  ? 'rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold capitalize text-white'
                  : 'rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium capitalize text-slate-600 hover:border-accent-300'
              }
            >
              {option}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search members"
            className="pl-9"
            aria-label="Search members"
          />
        </div>
      </div>

      {busy ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState icon={Users} title="No members match this filter">
          Approve an application to create the first member record.
        </EmptyState>
      ) : (
        <div>
          <ul className="space-y-2 md:hidden">
            {rows.map((member) => (
              <li key={member.email} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{member.fullName}</p>
                    <p className="truncate text-xs text-slate-500">{member.email}</p>
                    {member.leadershipTitle && (
                      <p className="truncate text-[11px] text-accent-700">{member.leadershipTitle}</p>
                    )}
                  </div>
                  <StatusBadge status={member.status} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <Badge tone={member.role === 'admin' || member.role === 'advisor' ? 'cyan' : 'slate'}>
                    {ROLE_LABELS[member.role] || member.role}
                  </Badge>
                  {member.grade && <span>Grade {member.grade}</span>}
                  {member.schoolApprovedMedia && <span className="text-emerald-600">Media approved</span>}
                </div>
                <div className="mt-3 border-t border-slate-100 pt-3 text-right">
                  <Button size="sm" variant="outline" onClick={() => openMember(member)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
            <div className="overflow-x-auto">
              <table className="data-table min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Member</th>
                    <th className="px-4 py-3 font-semibold">Grade</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="hidden px-4 py-3 font-semibold lg:table-cell">Media</th>
                    <th className="px-4 py-3 text-right font-semibold">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((member) => (
                    <tr key={member.email} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{member.fullName}</p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                        {member.leadershipTitle && (
                          <p className="text-[11px] text-accent-700">{member.leadershipTitle}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{member.grade || '—'}</td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={member.role === 'admin' || member.role === 'advisor' ? 'cyan' : 'slate'}
                        >
                          {ROLE_LABELS[member.role] || member.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={member.status} />
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-slate-500 lg:table-cell">
                        {member.schoolApprovedMedia ? 'Approved' : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="outline" onClick={() => openMember(member)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Member and permissions"
        description={selected?.email}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              Save changes
            </Button>
          </>
        }
      >
        {form && (
          <div className="space-y-4">
            {saveError && <Alert tone="error">{saveError}</Alert>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <Input
                  value={form.fullName}
                  onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                />
              </Field>
              <Field label="Grade">
                <Select
                  value={form.grade}
                  onChange={(event) => setForm({ ...form, grade: event.target.value })}
                >
                  <option value="">Staff / not set</option>
                  {GRADES.map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Membership status">
                <Select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value })}
                >
                  {MEMBER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Role">
                <Select
                  value={form.role}
                  onChange={(event) => setForm({ ...form, role: event.target.value })}
                >
                  {MEMBER_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field
              label="Leadership title"
              hint="Shown in the leader workspace and on the leaders page when media consent allows."
            >
              <Input
                value={form.leadershipTitle}
                onChange={(event) => setForm({ ...form, leadershipTitle: event.target.value })}
                placeholder="e.g. Head of Outreach & Media"
              />
            </Field>

            <Checkbox
              label="School-approved media consent"
              description="Allow this student's name and photograph on public pages. Needs a signed consent on file."
              checked={form.schoolApprovedMedia}
              onChange={(event) => setForm({ ...form, schoolApprovedMedia: event.target.checked })}
            />

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Leader permissions
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Only used when the role is <strong>Student leader</strong>. Admins and advisors
                always have every permission.
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {PERMISSIONS.map((permission) => (
                  <Checkbox
                    key={permission.key}
                    label={permission.label}
                    description={permission.hint}
                    checked={form.accessPermissions[permission.key]}
                    onChange={() => togglePermission(permission.key)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ events */

const EMPTY_EVENT = {
  title: '',
  summary: '',
  description: '',
  type: 'workshop',
  date: '',
  endDate: '',
  time: '',
  location: '',
  membersOnly: false,
  capacity: '',
  status: 'published',
}

export function EventsPanel({ canManage = true }) {
  const { data, busy, reload, error } = useLoader(() => listEvents({ includeDrafts: true }), [])
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_EVENT)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [attendees, setAttendees] = useState(null)
  const [attendeeRows, setAttendeeRows] = useState([])
  const [attendeeBusy, setAttendeeBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const openEditor = (event) => {
    setEditing(event || null)
    setFormError('')
    setForm(
      event
        ? {
            title: event.title || '',
            summary: event.summary || '',
            description: event.description || '',
            type: event.type || 'workshop',
            date: event.date || '',
            endDate: event.endDate || '',
            time: event.time || '',
            location: event.location || '',
            membersOnly: Boolean(event.membersOnly),
            capacity: event.capacity || '',
            status: event.status || 'published',
          }
        : EMPTY_EVENT,
    )
    setEditorOpen(true)
  }

  const save = async () => {
    setFormError('')
    if (!form.title.trim()) {
      setFormError('Enter an event title.')
      return
    }
    if (!form.date) {
      setFormError('Choose a date.')
      return
    }
    setSaving(true)
    try {
      await saveEvent(
        {
          ...form,
          title: form.title.trim(),
          summary: form.summary.trim(),
          capacity: Number(form.capacity) || 0,
          membersOnly: Boolean(form.membersOnly),
          allowDuplicate: false,
        },
        editing?.id,
      )
      setEditorOpen(false)
      setNotice(editing ? 'Event updated.' : 'Event created.')
      await reload()
    } catch (err) {
      setFormError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const togglePublish = async (event) => {
    try {
      await saveEvent(
        { ...event, status: event.status === 'published' ? 'draft' : 'published' },
        event.id,
      )
      await reload()
    } catch (err) {
      setNotice(errorMessage(err))
    }
  }

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.title}"? Registrations stay in the database.`)) return
    try {
      await deleteEvent(event.id)
      await reload()
    } catch (err) {
      setNotice(errorMessage(err))
    }
  }

  const openAttendees = async (event) => {
    setAttendees(event)
    setAttendeeBusy(true)
    try {
      setAttendeeRows(await listRegistrations({ eventId: event.id }))
    } catch (err) {
      setAttendeeRows([])
      setNotice(errorMessage(err))
    } finally {
      setAttendeeBusy(false)
    }
  }

  const exportCsv = (event, rows) => {
    downloadCsv(`nexus-${event.id}-registrations.csv`, [
      ['Name', 'Email', 'Comp ID', 'Grade', 'Notes', 'Registered'],
      ...rows.map((row) => [
        row.name,
        row.email,
        row.compId,
        row.grade,
        row.notes,
        formatDateTime(row.createdAt),
      ]),
    ])
  }

  return (
    <div className="space-y-4">
      {notice && <Alert tone="success">{notice}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {(data || []).length} event{(data || []).length === 1 ? '' : 's'} in the calendar.
        </p>
        {canManage && (
          <Button onClick={() => openEditor(null)}>
            <Plus className="h-4 w-4" /> New event
          </Button>
        )}
      </div>

      {busy ? (
        <Spinner />
      ) : (data || []).length === 0 ? (
        <EmptyState icon={CalendarPlus} title="No events yet">
          Create the first workshop or competition.
        </EmptyState>
      ) : (
        <div>
          <ul className="space-y-2 md:hidden">
            {(data || [])
              .slice()
              .sort((a, b) => String(a.date).localeCompare(String(b.date)))
              .map((event) => (
                <li key={event.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold leading-5 text-ink">{event.title}</p>
                      <p className="mt-0.5 text-xs capitalize text-slate-500">
                        {event.type} · {formatDate(event.date)}
                      </p>
                    </div>
                    <StatusBadge status={event.status === 'published' ? 'approved' : 'pending'} />
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    {event.membersOnly ? 'Members only' : 'Open to all'} ·{' '}
                    {event.registrationCount || 0}
                    {event.capacity ? ` / ${event.capacity}` : ''} places
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                    <Button size="sm" variant="outline" onClick={() => openAttendees(event)}>
                      <Users className="h-3.5 w-3.5" /> Attendees
                    </Button>
                    {canManage && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => openEditor(event)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => togglePublish(event)}>
                          {event.status === 'published' ? 'Unpublish' : 'Publish'}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => remove(event)}>
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
          </ul>

          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
            <div className="overflow-x-auto">
              <table className="data-table min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Event</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="hidden px-4 py-3 font-semibold lg:table-cell">Mode</th>
                    <th className="px-4 py-3 font-semibold">Places</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data || [])
                    .slice()
                    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
                    .map((event) => (
                      <tr key={event.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink">{event.title}</p>
                          <p className="text-xs capitalize text-slate-500">{event.type}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{formatDate(event.date)}</td>
                        <td className="hidden px-4 py-3 text-xs text-slate-600 lg:table-cell">
                          {event.membersOnly ? 'Members only' : 'Open to all'}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {event.registrationCount || 0}
                          {event.capacity ? ` / ${event.capacity}` : ''}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            status={event.status === 'published' ? 'approved' : 'pending'}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <Button size="sm" variant="outline" onClick={() => openAttendees(event)}>
                              <Users className="h-3.5 w-3.5" /> Attendees
                            </Button>
                            {canManage && (
                              <>
                                <Button size="sm" variant="outline" onClick={() => openEditor(event)}>
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => togglePublish(event)}>
                                  {event.status === 'published' ? 'Unpublish' : 'Publish'}
                                </Button>
                                <Button size="sm" variant="danger" onClick={() => remove(event)}>
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? 'Edit event' : 'New event'}
        description="Members-only events ask for an approved member account at registration."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              {editing ? 'Save event' : 'Create event'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && <Alert tone="error">{formError}</Alert>}
          <Field label="Title" required>
            <Input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="e.g. Robotics Workshop Programme"
            />
          </Field>
          <Field label="Short summary" hint="One or two lines for event cards.">
            <Textarea
              rows={2}
              value={form.summary}
              onChange={(event) => setForm({ ...form, summary: event.target.value })}
            />
          </Field>
          <Field label="Full description">
            <Textarea
              rows={4}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <Select
                value={form.type}
                onChange={(event) => setForm({ ...form, type: event.target.value })}
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </Field>
            <Field label="Start date" required>
              <Input
                type="date"
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
              />
            </Field>
            <Field label="End date" hint="Optional, for multi-week programmes.">
              <Input
                type="date"
                value={form.endDate}
                onChange={(event) => setForm({ ...form, endDate: event.target.value })}
              />
            </Field>
            <Field label="Time">
              <Input
                value={form.time}
                onChange={(event) => setForm({ ...form, time: event.target.value })}
                placeholder="e.g. Mondays & Wednesdays, 15:30–16:30"
              />
            </Field>
            <Field label="Location">
              <Input
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                placeholder="e.g. Secondary Building — STEM Lab"
              />
            </Field>
            <Field
              label="Capacity"
              hint="0 or empty means no limit. Remaining places show on the site."
            >
              <Input
                type="number"
                min="0"
                value={form.capacity}
                onChange={(event) => setForm({ ...form, capacity: event.target.value })}
              />
            </Field>
            <div className="flex items-end">
              <Checkbox
                label="Members-only event"
                description="Requires an approved member account to register."
                checked={form.membersOnly}
                onChange={(event) => setForm({ ...form, membersOnly: event.target.checked })}
              />
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(attendees)}
        onClose={() => setAttendees(null)}
        title="Attendee list"
        description={attendees?.title}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setAttendees(null)}>
              Close
            </Button>
            <Button onClick={() => exportCsv(attendees, attendeeRows)} disabled={!attendeeRows.length}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </>
        }
      >
        {attendeeBusy ? (
          <Spinner />
        ) : attendeeRows.length === 0 ? (
          <EmptyState icon={Users} title="No registrations yet">
            Sign-ups appear here as students register.
          </EmptyState>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <div className="overflow-x-auto">
              <table className="data-table min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Name</th>
                    <th className="hidden px-3 py-2 font-semibold sm:table-cell">Email</th>
                    <th className="hidden px-3 py-2 font-semibold md:table-cell">Comp ID</th>
                    <th className="px-3 py-2 font-semibold">Grade</th>
                    <th className="hidden px-3 py-2 font-semibold sm:table-cell">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendeeRows.map((row) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2 font-medium text-ink">{row.name}</td>
                      <td className="hidden px-3 py-2 text-xs text-slate-600 sm:table-cell">
                        {row.email}
                      </td>
                      <td className="hidden px-3 py-2 text-xs text-slate-600 md:table-cell">
                        {row.compId || '—'}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{row.grade}</td>
                      <td className="hidden px-3 py-2 text-xs text-slate-500 sm:table-cell">
                        {row.notes || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <p className="mt-3 text-[11px] text-slate-500">
          Personal data: use this list only for event logistics and safeguarding.
        </p>
      </Modal>
    </div>
  )
}

/* ---------------------------------------------------------- registrations */

export function RegistrationsPanel() {
  const { data: events, busy: eventsBusy } = useLoader(() => listEvents({ includeDrafts: true }), [])
  const [eventId, setEventId] = useState('')
  const { data: rows, busy, reload } = useLoader(
    () => (eventId ? listRegistrations({ eventId }) : Promise.resolve([])),
    [eventId],
  )

  const event = (events || []).find((row) => row.id === eventId)

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="Event" hint="Choose an event to see its sign-up list.">
            <Select value={eventId} onChange={(e) => setEventId(e.target.value)}>
              <option value="">Select an event</option>
              {(events || []).map((row) => (
                <option key={row.id} value={row.id}>
                  {formatDate(row.date)} — {row.title}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex gap-2">
            <Button variant="outline" onClick={reload} disabled={!eventId}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Button
              onClick={() =>
                downloadCsv(`nexus-${eventId}-registrations.csv`, [
                  ['Name', 'Email', 'Comp ID', 'Grade', 'Notes', 'Registered'],
                  ...(rows || []).map((row) => [
                    row.name,
                    row.email,
                    row.compId,
                    row.grade,
                    row.notes,
                    formatDateTime(row.createdAt),
                  ]),
                ])
              }
              disabled={!rows?.length}
            >
              <Download className="h-4 w-4" /> CSV
            </Button>
          </div>
        </div>
        {eventsBusy && <Spinner className="mt-3" />}
      </Card>

      {busy ? (
        <Spinner />
      ) : !eventId ? (
        <EmptyState icon={Users} title="Pick an event">
          Records are limited to the events you manage.
        </EmptyState>
      ) : (rows || []).length === 0 ? (
        <EmptyState icon={Users} title="No sign-ups yet">
          {event?.membersOnly ? 'This is a members-only event.' : 'This event is open to all students.'}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="data-table min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="hidden px-4 py-3 font-semibold sm:table-cell">Email</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">Comp ID</th>
                  <th className="px-4 py-3 font-semibold">Grade</th>
                  <th className="hidden px-4 py-3 font-semibold md:table-cell">Notes</th>
                  <th className="hidden px-4 py-3 font-semibold lg:table-cell">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                    <td className="hidden px-4 py-3 text-xs text-slate-600 sm:table-cell">
                      {row.email}
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-slate-600 md:table-cell">
                      {row.compId || '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{row.grade}</td>
                    <td className="hidden px-4 py-3 text-xs text-slate-500 md:table-cell">
                      {row.notes || '—'}
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-slate-500 lg:table-cell">
                      {formatDateTime(row.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

/* --------------------------------------------------------- content manager */

const CONTENT_KINDS = {
  news: {
    label: 'News & announcements',
    singular: 'announcement',
    defaults: { title: '', date: '', body: '', published: true },
  },
  activities: {
    label: 'Past activities',
    singular: 'activity',
    defaults: {
      title: '',
      date: '',
      pillar: 'skills',
      summary: '',
      outcomes: '',
      highlights: '',
      published: true,
    },
  },
  hallOfFame: {
    label: 'Hall of Fame',
    singular: 'award',
    defaults: {
      title: '',
      award: AWARD_CATEGORIES[0],
      year: String(new Date().getFullYear()),
      recipients: '',
      project: '',
      description: '',
      schoolApprovedMedia: false,
      published: true,
    },
  },
  leaders: {
    label: 'Leader cards',
    singular: 'leader',
    defaults: {
      name: '',
      title: '',
      grade: '',
      group: 'heads',
      scope: '',
      responsibilities: '',
      order: 99,
      vacant: false,
      schoolApprovedMedia: false,
      published: true,
    },
  },
}

export function ContentManager({ kind, canManage = true }) {
  const config = CONTENT_KINDS[kind]
  const { data, busy, reload, error } = useLoader(
    () => listContent(kind, { includeDrafts: true }),
    [kind],
  )
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(config.defaults)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const openEditor = (item) => {
    setEditing(item || null)
    setFormError('')
    setForm(
      item
        ? {
            ...config.defaults,
            ...item,
            outcomes: Array.isArray(item.outcomes) ? item.outcomes.join('\n') : item.outcomes || '',
          }
        : { ...config.defaults },
    )
    setOpen(true)
  }

  const save = async () => {
    setFormError('')
    if (!form.title && !form.name) {
      setFormError('Enter a title.')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form }
      if (kind === 'activities') payload.outcomes = splitLines(form.outcomes)
      if (kind === 'leaders') {
        payload.order = Number(form.order) || 99
        payload.grade = String(form.grade || '')
      }
      if (kind === 'hallOfFame') payload.year = String(form.year || '')
      await saveContent(kind, payload, editing?.id)
      setOpen(false)
      await reload()
    } catch (err) {
      setFormError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.title || item.name}"? This cannot be undone.`)) return
    try {
      await deleteContent(kind, item.id)
      await reload()
    } catch (err) {
      setFormError(errorMessage(err))
    }
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {(data || []).length} {config.singular}(s) · public pages show published records only.
        </p>
        {canManage && (
          <Button onClick={() => openEditor(null)}>
            <Plus className="h-4 w-4" /> New {config.singular}
          </Button>
        )}
      </div>

      {busy ? (
        <Spinner />
      ) : (data || []).length === 0 ? (
        <EmptyState icon={Sparkles} title={`No ${config.label.toLowerCase()} yet`}>
          Add the first record to publish it on the website.
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {(data || []).map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold text-ink">{item.title || item.name}</p>
                  {item.published === false ? (
                    <Badge tone="slate">Draft</Badge>
                  ) : (
                    <Badge tone="green">Published</Badge>
                  )}
                  {kind === 'hallOfFame' && <Badge tone="gold">{item.award}</Badge>}
                  {kind === 'leaders' && <Badge tone="slate">{item.title}</Badge>}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  {kind === 'leaders'
                    ? item.responsibilities
                    : item.body || item.summary || item.description || ''}
                </p>
                {(item.date || item.year) && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    {item.date ? formatDate(item.date) : item.year}
                  </p>
                )}
              </div>
              {canManage && (
                <div className="flex shrink-0 gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => openEditor(item)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(item)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`${editing ? 'Edit' : 'New'} ${config.singular}`}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save} loading={saving}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && <Alert tone="error">{formError}</Alert>}

          {kind === 'news' && (
            <>
              <Field label="Title" required>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </Field>
              <Field label="Date">
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </Field>
              <Field label="Body">
                <Textarea
                  rows={6}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                />
              </Field>
            </>
          )}

          {kind === 'activities' && (
            <>
              <Field label="Title" required>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date">
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </Field>
                <Field label="Pillar">
                  <Select
                    value={form.pillar}
                    onChange={(e) => setForm({ ...form, pillar: e.target.value })}
                  >
                    {PILLARS.map((pillar) => (
                      <option key={pillar.value} value={pillar.value}>
                        {pillar.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Summary">
                <Textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </Field>
              <Field label="Key outcomes" hint="One outcome per line.">
                <Textarea
                  rows={4}
                  value={form.outcomes}
                  onChange={(e) => setForm({ ...form, outcomes: e.target.value })}
                />
              </Field>
              <Field label="Highlight" hint="Optional single line shown in gold.">
                <Input
                  value={form.highlights}
                  onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                />
              </Field>
            </>
          )}

          {kind === 'hallOfFame' && (
            <>
              <Field label="Entry title" required>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Award category">
                  <Select
                    value={form.award}
                    onChange={(e) => setForm({ ...form, award: e.target.value })}
                  >
                    {AWARD_CATEGORIES.map((award) => (
                      <option key={award} value={award}>
                        {award}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Year">
                  <Input
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </Field>
                <Field label="Recipients" hint="Leave blank until media consent is approved.">
                  <Input
                    value={form.recipients}
                    onChange={(e) => setForm({ ...form, recipients: e.target.value })}
                  />
                </Field>
                <Field label="Project">
                  <Input
                    value={form.project}
                    onChange={(e) => setForm({ ...form, project: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Description">
                <Textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>
              <Checkbox
                label="Student media consent approved"
                description="When off, the recipient name is hidden on the public page."
                checked={form.schoolApprovedMedia}
                onChange={(e) => setForm({ ...form, schoolApprovedMedia: e.target.checked })}
              />
            </>
          )}

          {kind === 'leaders' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name">
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label="Title">
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </Field>
                <Field label="Grade">
                  <Input
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    placeholder="e.g. 11 (blank for staff)"
                  />
                </Field>
                <Field label="Group">
                  <Select
                    value={form.group}
                    onChange={(e) => setForm({ ...form, group: e.target.value })}
                  >
                    <option value="presidents">Co-Founders & Presidents</option>
                    <option value="staff">Teacher coordinators</option>
                    <option value="executive">Executive</option>
                    <option value="heads">Heads & coordinators</option>
                  </Select>
                </Field>
              </div>
              <Field label="Scope" hint="Short area line, e.g. 'Promotion, announcements, media'.">
                <Input value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} />
              </Field>
              <Field label="Responsibilities">
                <Textarea
                  rows={3}
                  value={form.responsibilities}
                  onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Display order">
                  <Input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                  />
                </Field>
                <div className="flex items-end">
                  <Checkbox
                    label="Position open"
                    description="Shows an 'Applications open' badge instead of a name."
                    checked={form.vacant}
                    onChange={(e) => setForm({ ...form, vacant: e.target.checked })}
                  />
                </div>
              </div>
              <Checkbox
                label="Student media consent approved"
                description="When off, the name is hidden on the public leaders page."
                checked={form.schoolApprovedMedia}
                onChange={(e) => setForm({ ...form, schoolApprovedMedia: e.target.checked })}
              />
            </>
          )}

          <Checkbox
            label="Published"
            description="Unpublished records stay in the database and are hidden from the public site."
            checked={form.published !== false}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------- inbox */

export function InboxPanel() {
  const { data, busy, reload, error } = useLoader(() => listContactMessages(), [])
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(null)

  const rows = (data || []).filter((message) => (filter === 'all' ? true : message.status === filter))

  const setStatus = async (message, status) => {
    try {
      await updateContactMessage(message.id, { status })
      setOpen(null)
      await reload()
    } catch {
      /* keep the list usable */
    }
  }

  return (
    <div className="space-y-4">
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap gap-1.5">
        {['all', 'new', 'read', 'resolved'].map((option) => (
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
            {option}
          </button>
        ))}
      </div>

      {busy ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState icon={Inbox} title="Inbox empty">
          Messages from the contact form arrive here.
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {rows.map((message) => (
            <button
              key={message.id}
              type="button"
              onClick={() => setOpen(message)}
              className="flex w-full flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-accent-300 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold text-ink">{message.name}</p>
                  <StatusBadge status={message.status} />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {message.topic} · {message.email}
                </p>
                <p className="mt-1 line-clamp-1 text-sm text-slate-600">{message.message}</p>
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">
                {formatDateTime(message.createdAt)}
              </span>
            </button>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(open)}
        onClose={() => setOpen(null)}
        title={open?.topic || 'Message'}
        description={open ? `${open.name} · ${open.email}` : ''}
        size="md"
        footer={
          open && (
            <>
              <Button variant="outline" onClick={() => setOpen(null)}>
                Close
              </Button>
              {open.status !== 'read' && (
                <Button variant="outline" onClick={() => setStatus(open, 'read')}>
                  <MailOpen className="h-4 w-4" /> Mark read
                </Button>
              )}
              {open.status !== 'resolved' && (
                <Button variant="success" onClick={() => setStatus(open, 'resolved')}>
                  <Check className="h-4 w-4" /> Mark resolved
                </Button>
              )}
            </>
          )
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <StatusBadge status={open.status} />
              <span>{formatDateTime(open.createdAt)}</span>
            </div>
            <p className="whitespace-pre-line text-sm leading-6 text-slate-600">{open.message}</p>
            <a
              href={`mailto:${open.email}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 hover:text-accent-600"
            >
              <Mail className="h-4 w-4" /> Reply by email
            </a>
            <Button
              variant="ghostLight"
              size="sm"
              className="text-rose-600 hover:bg-rose-50"
              onClick={async () => {
                if (!window.confirm('Delete this message?')) return
                await deleteContactMessage(open.id)
                setOpen(null)
                await reload()
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete message
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
