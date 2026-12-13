import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  Bell,
  Database,
  Lock,
  LogOut,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { errorMessage, isDemoMode, listMyApplications, resetDemoData, saveMember } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { GRADES, PERMISSIONS, ROLE_LABELS } from '../lib/constants'
import { cn, normalizeEmail } from '../lib/utils'
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  Checkbox,
  Field,
  Input,
  Select,
  Spinner,
} from '../components/ui'
import SignInModal from '../components/SignInModal'

export default function Settings() {
  const { user, member, loading, isApproved, isAdmin, isLeader, permissions, signOutUser, refreshMember } =
    useAuth()
  const [signInOpen, setSignInOpen] = useState(false)
  const [form, setForm] = useState({
    fullName: '',
    grade: '',
    notifications: { events: true, news: true, programmes: true },
    displayPreferences: { showOnLeadersPage: false, showPhoto: false },
  })
  const [application, setApplication] = useState(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!member) return
    setForm({
      fullName: member.fullName || '',
      grade: member.grade || '',
      notifications: { events: true, news: true, programmes: true, ...(member.notifications || {}) },
      displayPreferences: {
        showOnLeadersPage: false,
        showPhoto: false,
        ...(member.displayPreferences || {}),
      },
    })
  }, [member])

  useEffect(() => {
    if (!user?.email) return
    let alive = true
    listMyApplications(user.email)
      .then((rows) => {
        if (!alive) return
        setApplication(rows[0] || null)
      })
      .catch(() => {
        /* reviewers only — ignore */
      })
    return () => {
      alive = false
    }
  }, [user?.email])

  if (loading) {
    return (
      <div className="page-shell flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <div className="page-shell py-20">
          <Card className="mx-auto max-w-lg p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900">
              <SettingsIcon className="h-6 w-6 text-accent-400" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-xl text-navy-900">Member settings</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Sign in with your school account to see your membership status, notification
              preferences and display options.
            </p>
            <Button className="mt-6" onClick={() => setSignInOpen(true)}>
              Sign in
            </Button>
            <p className="mt-4 text-xs text-slate-500">
              Sign in with Microsoft, or use a username and password.
            </p>
          </Card>
        </div>
        <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
      </>
    )
  }

  const save = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!member) return
    setSaving(true)
    try {
      await saveMember(user.email, {
        fullName: form.fullName.trim() || member.fullName,
        grade: form.grade,
        notifications: form.notifications,
        displayPreferences: form.displayPreferences,
      })
      await refreshMember()
      setMessage('Settings saved.')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <section className="border-b border-slate-700/60 bg-navy-900">
        <div className="page-shell py-10">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-400">
            Member settings
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl text-white">{member?.fullName || user.displayName || 'Member'}</h1>
            {member ? (
              <Badge tone={member.status === 'approved' ? 'goldDark' : 'slateDark'}>
                {member.status === 'approved' ? ROLE_LABELS[member.role] : `${member.status} member`}
              </Badge>
            ) : (
              <Badge tone="slateDark">No member record</Badge>
            )}
            {isDemoMode && <Badge tone="cyanDark">Demo mode</Badge>}
          </div>
          <p className="mt-1.5 text-sm text-slate-400">{user.email}</p>
        </div>
      </section>

      <div className="page-shell grid gap-6 py-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          {!member && (
            <Card className="p-6">
              <h2 className="text-lg text-navy-900">Membership status</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                No member record is linked to <strong>{user.email}</strong> yet.
              </p>
              {application ? (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Application {application.status}
                  </p>
                  <p className="mt-1 text-sm text-amber-900">
                    Submitted on {new Date(application.createdAt).toLocaleDateString('en-GB')}. The
                    team reviews applications at the end of each month.
                  </p>
                </div>
              ) : (
                <ButtonLink to="/apply" className="mt-4">
                  Apply to join
                </ButtonLink>
              )}
            </Card>
          )}

          {member && (
            <Card className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg text-navy-900">Profile</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Your name and grade are used for event rosters. Only you and staff can see them.
                  </p>
                </div>
                <BadgeCheck className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              </div>

              {message && (
                <Alert tone="success" className="mt-4">
                  {message}
                </Alert>
              )}
              {error && (
                <Alert tone="error" className="mt-4">
                  {error}
                </Alert>
              )}

              <form onSubmit={save} className="mt-5 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="settings-name">
                    <Input
                      id="settings-name"
                      value={form.fullName}
                      onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                      autoComplete="name"
                    />
                  </Field>
                  <Field label="Grade" htmlFor="settings-grade">
                    <Select
                      id="settings-grade"
                      value={form.grade}
                      onChange={(event) => setForm({ ...form, grade: event.target.value })}
                    >
                      <option value="">Not a student / not set</option>
                      {GRADES.map((grade) => (
                        <option key={grade} value={grade}>
                          Grade {grade}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <Bell className="h-4 w-4 text-accent-600" aria-hidden="true" /> Notifications
                  </p>
                  <div className="mt-2 space-y-2">
                    <Checkbox
                      label="Event reminders"
                      description="Sign-up confirmations and reminders for events you join."
                      checked={form.notifications.events}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          notifications: { ...form.notifications, events: event.target.checked },
                        })
                      }
                    />
                    <Checkbox
                      label="News and announcements"
                      description="New programmes, deadlines and results."
                      checked={form.notifications.news}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          notifications: { ...form.notifications, news: event.target.checked },
                        })
                      }
                    />
                    <Checkbox
                      label="Programme opportunities"
                      description="Robotics, SSD cohorts, WIL and competition places."
                      checked={form.notifications.programmes}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          notifications: { ...form.notifications, programmes: event.target.checked },
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <UserRound className="h-4 w-4 text-accent-600" aria-hidden="true" /> Display
                    preferences
                  </p>
                  <div className="mt-2 space-y-2">
                    <Checkbox
                      label="Show my name on the leaders page"
                      description="Only applies if you hold a leadership position and media consent is approved."
                      checked={form.displayPreferences.showOnLeadersPage}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          displayPreferences: {
                            ...form.displayPreferences,
                            showOnLeadersPage: event.target.checked,
                          },
                        })
                      }
                    />
                    <Checkbox
                      label="Show my photograph on public pages"
                      description="Photographs need a signed media consent from a parent or guardian."
                      checked={form.displayPreferences.showPhoto}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          displayPreferences: {
                            ...form.displayPreferences,
                            showPhoto: event.target.checked,
                          },
                        })
                      }
                    />
                  </div>
                  <p
                    className={cn(
                      'mt-2 rounded-lg p-3 text-xs leading-5',
                      member.schoolApprovedMedia
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-slate-50 text-slate-600',
                    )}
                  >
                    Public media consent:{' '}
                    <strong>{member.schoolApprovedMedia ? 'approved by the school' : 'not approved'}</strong>
                    . A teacher coordinator or administrator records this flag. Your preference here
                    is stored, but the school flag decides what appears publicly.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Button type="submit" loading={saving}>
                    <Save className="h-4 w-4" aria-hidden="true" /> Save settings
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={async () => {
                      await signOutUser()
                    }}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {isDemoMode && (
            <Card className="p-6">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Database className="h-4 w-4 text-accent-600" aria-hidden="true" /> Demo data
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This build runs in demo mode, so data is stored in this browser only. Reset it to
                restore the sample events, members and applications.
              </p>
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => {
                  resetDemoData()
                  window.location.reload()
                }}
              >
                Reset sample data
              </Button>
            </Card>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <ShieldCheck className="h-4 w-4 text-accent-600" aria-hidden="true" /> Membership
            </p>
            {member ? (
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Status</dt>
                  <dd className="font-semibold text-ink">{member.status}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Role</dt>
                  <dd className="font-semibold text-ink">{ROLE_LABELS[member.role] || member.role}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Title</dt>
                  <dd className="text-right font-semibold text-ink">
                    {member.leadershipTitle || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Media consent</dt>
                  <dd className="font-semibold text-ink">
                    {member.schoolApprovedMedia ? 'Approved' : 'Not approved'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-slate-600">No record linked to this account.</p>
            )}
          </Card>

          {(isLeader || isAdmin) && (
            <Card className="p-5">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Lock className="h-4 w-4 text-accent-600" aria-hidden="true" /> Your permissions
              </p>
              <ul className="mt-3 space-y-2">
                {PERMISSIONS.map((permission) => {
                  const allowed = isAdmin || permissions[permission.key]
                  return (
                    <li key={permission.key} className="flex items-start gap-2 text-[13px]">
                      <span
                        className={cn(
                          'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                          allowed ? 'bg-emerald-500' : 'bg-slate-300',
                        )}
                        aria-hidden="true"
                      />
                      <span className={allowed ? 'text-slate-700' : 'text-slate-400'}>
                        {permission.label}
                      </span>
                    </li>
                  )
                })}
              </ul>
              <p className="mt-3 text-[11px] leading-5 text-slate-500">
                {isAdmin
                  ? 'Administrators and advisors have every permission.'
                  : 'A teacher coordinator or administrator changes these from the admin page.'}
              </p>
              <ButtonLink to="/leader" variant="outline" size="sm" className="mt-3">
                Open leader workspace
              </ButtonLink>
            </Card>
          )}

          {application && member && (
            <Card className="p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Application record
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Track: {application.track === 'leadership' ? application.preferredRole || 'Leadership' : 'General member'}
              </p>
              <p className="text-sm text-slate-600">Status: {application.status}</p>
              <p className="mt-1 text-xs text-slate-500">
                Submitted {new Date(application.createdAt).toLocaleDateString('en-GB')}
              </p>
            </Card>
          )}

          <Card className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Privacy</p>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-6 text-slate-600">
              <li>Your email is never shown on public pages.</li>
              <li>Rosters are visible only to staff and permitted leaders.</li>
              <li>
                Safeguarding questions go to{' '}
                <Link to="/contact" className="link-underline font-semibold text-accent-700">
                  the club inbox
                </Link>
                .
              </li>
            </ul>
          </Card>
        </aside>
      </div>
    </>
  )
}
