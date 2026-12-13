import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  PartyPopper,
  Search,
  Users,
} from 'lucide-react'
import { listEvents, registerForEvent, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { EVENT_FILTERS, GRADES, ROLE_LABELS } from '../lib/constants'
import {
  eventTypeLabel,
  formatDate,
  isUpcoming,
  remainingSpots,
  schoolEmailProblem,
  sortEvents,
} from '../lib/utils'
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHero,
  Select,
  Spinner,
  Textarea,
} from '../components/ui'
import SignInModal from '../components/SignInModal'

export default function Events() {
  const { user, member, isApproved } = useAuth()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [signInOpen, setSignInOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const rows = await listEvents()
      setEvents(sortEvents(rows))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return events
      .filter((event) => (filter === 'all' ? true : filter === 'open' ? !event.membersOnly : filter === 'members' ? event.membersOnly : event.type === filter))
      .filter((event) =>
        term
          ? `${event.title} ${event.summary} ${event.location}`.toLowerCase().includes(term)
          : true,
      )
  }, [events, filter, search])

  const upcoming = filtered.filter(isUpcoming)
  const past = filtered.filter((event) => !isUpcoming(event))

  const openRegistration = (event) => {
    if (event.membersOnly && !isApproved) {
      if (!user) {
        setSignInOpen(true)
        return
      }
    }
    setSelected(event)
  }

  return (
    <>
      <PageHero
        eyebrow="Calendar 2026–2027"
        title="Events, workshops and competitions"
        subtitle="Open events need only your name, school email, Comp ID and grade. Members-only programmes require an approved member account."
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="cyanDark">Dual registration modes</Badge>
          <Badge tone="slateDark">Capacity limits enforced</Badge>
          <Badge tone="goldDark">Duplicate sign-ups blocked</Badge>
        </div>
      </PageHero>

      <div className="page-shell py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            {EVENT_FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={
                  filter === option.value
                    ? 'shrink-0 rounded-lg bg-navy-900 px-3.5 py-2 text-sm font-semibold text-white'
                    : 'shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:border-accent-300 hover:text-ink'
                }
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events"
              className="pl-9"
              aria-label="Search events"
            />
          </div>
        </div>

        {user && !isApproved && (
          <Alert tone="info" className="mt-5" title={`Signed in as ${user.email}`}>
            {member
              ? `Your membership is ${member.status}. Members-only events unlock after approval.`
              : 'No member record found for this account yet. Apply to join to unlock member events.'}
          </Alert>
        )}

        {loading ? (
          <div className="py-20 text-center">
            <Spinner />
          </div>
        ) : (
          <>
            <section className="mt-8">
              <h2 className="text-lg text-navy-900">Upcoming</h2>
              {upcoming.length === 0 ? (
                <div className="mt-4">
                  <EmptyState icon={CalendarDays} title="No upcoming events match this filter">
                    Clear the filter or search for something else.
                  </EmptyState>
                </div>
              ) : (
                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  {upcoming.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      onRegister={() => openRegistration(event)}
                      isApproved={isApproved}
                    />
                  ))}
                </div>
              )}
            </section>

            {past.length > 0 && (
              <section className="mt-12">
                <h2 className="text-lg text-navy-900">Past events</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {past.map((event) => (
                    <Card key={event.id} className="p-5 opacity-90">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="slate">{eventTypeLabel(event.type)}</Badge>
                        <span className="text-xs text-slate-500">{formatDate(event.date)}</span>
                      </div>
                      <h3 className="mt-2 text-base leading-6 text-navy-900">{event.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-slate-600">{event.summary}</p>
                      <p className="mt-3 text-xs font-semibold text-slate-500">Registration closed</p>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <div className="mt-12 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-3">
          {[
            [
              'Open events',
              'Any student can register with name, school email, Comp ID, grade and optional notes.',
            ],
            ['Members only', 'Sign in with an approved member account. Your details auto-fill.'],
            ['Fair places', 'Capacity limits and duplicate checks are enforced by the database.'],
          ].map(([title, body]) => (
            <div key={title}>
              <p className="text-sm font-bold text-navy-900">{title}</p>
              <p className="mt-1 text-[13px] leading-6 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </div>

      <RegisterModal
        event={selected}
        onClose={() => setSelected(null)}
        onDone={load}
        isApproved={isApproved}
        user={user}
        member={member}
        requestSignIn={() => {
          setSelected(null)
          setSignInOpen(true)
        }}
      />
      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        reason="Members-only events need an approved member account."
      />
    </>
  )
}

function EventCard({ event, onRegister, isApproved }) {
  const spots = remainingSpots(event)
  const full = spots === 0 && event.capacity > 0
  const locked = event.membersOnly && !isApproved

  return (
    <Card className="flex flex-col p-5 transition hover:border-accent-300">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone={event.type === 'competition' ? 'gold' : 'cyan'}>{eventTypeLabel(event.type)}</Badge>
        <Badge tone={event.membersOnly ? 'slate' : 'green'}>
          {event.membersOnly ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" /> Members only
            </>
          ) : (
            'Open to all'
          )}
        </Badge>
      </div>

      <h3 className="mt-3 text-lg leading-6 text-navy-900">{event.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{event.summary}</p>

      <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-[13px] text-slate-600">
        <div className="flex items-start gap-2">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
          <div>
            <dt className="sr-only">Date</dt>
            <dd>
              {formatDate(event.date)}
              {event.endDate && ` – ${formatDate(event.endDate)}`}
            </dd>
          </div>
        </div>
        {event.time && (
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
            <div>
              <dt className="sr-only">Time</dt>
              <dd>{event.time}</dd>
            </div>
          </div>
        )}
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
          <div>
            <dt className="sr-only">Location</dt>
            <dd>{event.location || 'Location to be confirmed'}</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
          <div>
            <dt className="sr-only">Places</dt>
            <dd>
              {event.capacity
                ? full
                  ? 'Event full'
                  : `${spots} of ${event.capacity} places left`
                : 'No capacity limit'}
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[11px] leading-4 text-slate-500">
          {locked ? 'Approved members only' : event.allowDuplicate === false ? 'One place per email' : ''}
        </p>
        <Button
          onClick={onRegister}
          variant={full ? 'outline' : 'primary'}
          size="sm"
          disabled={full}
        >
          {full ? 'Full' : locked ? 'Members only' : 'Register'}
        </Button>
      </div>
    </Card>
  )
}

function RegisterModal({ event, onClose, onDone, isApproved, user, member, requestSignIn }) {
  const [form, setForm] = useState({ name: '', email: '', compId: '', grade: '', notes: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!event) return
    setDone(false)
    setError('')
    setForm({
      name: isApproved ? member?.fullName || user?.displayName || '' : '',
      email: isApproved ? user?.email || '' : '',
      compId: '',
      grade: isApproved ? member?.grade || '' : '',
      notes: '',
    })
  }, [event, isApproved, member, user])

  if (!event) return null

  const spots = remainingSpots(event)
  const locked = event.membersOnly && !isApproved

  const submit = async (submitEvent) => {
    submitEvent.preventDefault()
    setError('')
    if (!locked) {
      const problem = schoolEmailProblem(form.email)
      if (problem) {
        setError(problem)
        return
      }
      if (!form.name.trim()) {
        setError('Enter your full name.')
        return
      }
      if (!form.compId.trim()) {
        setError('Enter your Comp ID.')
        return
      }
      if (!form.grade) {
        setError('Select your grade.')
        return
      }
    }
    setBusy(true)
    try {
      await registerForEvent(event, form, { isApprovedMember: isApproved })
      setDone(true)
      onDone?.()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={Boolean(event)}
      onClose={onClose}
      title={done ? 'You are registered' : 'Register for this event'}
      description={done ? undefined : event.title}
      size="md"
    >
      {done ? (
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <PartyPopper className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            {form.name}, your place is confirmed for <strong>{event.title}</strong> on{' '}
            {formatDate(event.date)}. A reminder goes to {form.email}.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Tell a teacher coordinator at once if you cannot attend, so your place can go to another
            student.
          </p>
          <Button className="mt-5" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : locked ? (
        <div>
          <Alert tone="warning" title="You need to be a member">
            {user
              ? `You are signed in as ${user.email}, but only approved members can register for this programme.`
              : 'This programme is for approved Nexus members only.'}
          </Alert>
          <div className="mt-4 flex flex-wrap gap-2">
            {!user && <Button onClick={requestSignIn}>Sign in</Button>}
            <a
              href="/register"
              className="inline-flex items-center rounded-lg bg-accent-500 px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-accent-400"
            >
              Register
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-600">
            <p className="flex items-center gap-1.5 font-semibold text-navy-900">
              <CalendarDays className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              {formatDate(event.date)} · {event.time || 'Time to be confirmed'}
            </p>
            <p className="mt-1">{event.location}</p>
            {event.capacity ? (
              <p className="mt-1">
                {spots} of {event.capacity} places left. One place per email address.
              </p>
            ) : null}
          </div>

          {error && <Alert tone="error">{error}</Alert>}

          {isApproved && (
            <Alert tone="info">
              Signed in as an approved member. Your name, email and grade are filled from your
              membership record.
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="reg-name" required>
              <Input
                id="reg-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                disabled={isApproved}
                readOnly={isApproved}
                autoComplete="name"
              />
            </Field>
            <Field label="School email" htmlFor="reg-email" required>
              <Input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                disabled={isApproved}
                readOnly={isApproved}
                autoComplete="email"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Comp ID"
              htmlFor="reg-compid"
              required
              hint="The computer ID the school gives you."
            >
              <Input
                id="reg-compid"
                value={form.compId}
                onChange={(event) => setForm({ ...form, compId: event.target.value })}
              />
            </Field>
            <Field label="Grade" htmlFor="reg-grade" required>
              <Select
                id="reg-grade"
                value={form.grade}
                onChange={(event) => setForm({ ...form, grade: event.target.value })}
                disabled={isApproved}
              >
                <option value="">Select your grade</option>
                {GRADES.map((grade) => (
                  <option key={grade} value={grade}>
                    Grade {grade}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field
            label="Notes for the organisers"
            htmlFor="reg-notes"
            hint="Optional. Accessibility needs, dietary needs, or a team name."
          >
            <Textarea
              id="reg-notes"
              rows={3}
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder="Anything the team should know."
            />
          </Field>

          {member && (
            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              {ROLE_LABELS[member.role] || 'Member'} account · {member.status}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={busy}>
              Confirm registration
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
