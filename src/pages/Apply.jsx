import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CircleDot,
  Clock,
  GraduationCap,
  Info,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { createApplication, errorMessage, listMyApplications } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import {
  ALLOWED_DOMAINS,
  GRADES,
  INTERESTS,
  LEADERSHIP_ROLES,
  TRACKS,
} from '../lib/constants'
import { normalizeEmail, schoolEmailProblem } from '../lib/utils'
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Card,
  Checkbox,
  Field,
  Input,
  PageHero,
  Select,
  Textarea,
} from '../components/ui'
import SignInModal from '../components/SignInModal'

const EMPTY_FORM = {
  fullName: '',
  email: '',
  grade: '',
  track: 'general',
  preferredRole: '',
  interests: [],
  skills: '',
  motivation: '',
  consent: false,
}

export default function Apply() {
  const { user, member, isApproved, refreshMember } = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null)
  const [serverError, setServerError] = useState('')
  const [existing, setExisting] = useState(null)
  const [signInOpen, setSignInOpen] = useState(false)
  const resultRef = useRef(null)

  useEffect(() => {
    if (!user?.email) return
    setForm((current) => ({
      ...current,
      email: current.email || user.email,
      fullName: current.fullName || member?.fullName || user.displayName || '',
    }))
  }, [user?.email, member?.fullName, user?.displayName])

  useEffect(() => {
    if (!user?.email) {
      setExisting(null)
      return
    }
    let alive = true
    listMyApplications(user.email)
      .then((rows) => {
        if (!alive) return
        setExisting(rows[0] || null)
      })
      .catch(() => {
        /* not a reviewer — status still comes from the member record */
      })
    return () => {
      alive = false
    }
  }, [user?.email, submitted])

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const toggleInterest = (interest) => {
    setForm((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : [...current.interests, interest],
    }))
  }

  const validate = () => {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Enter your full name as it appears in school records.'
    else if (form.fullName.trim().length < 3) next.fullName = 'Enter your full name.'
    const emailProblem = schoolEmailProblem(form.email)
    if (emailProblem) next.email = emailProblem
    if (!form.grade) next.grade = 'Select your grade.'
    if (form.track === 'leadership' && !form.preferredRole) {
      next.preferredRole = 'Choose the role you want to apply for.'
    }
    if (form.interests.length === 0) next.interests = 'Choose at least one area of interest.'
    if (form.motivation.trim().length < 40) {
      next.motivation = 'Write at least 40 characters so the team can assess your application.'
    }
    if (!form.consent) next.consent = 'Please confirm that your details may be used to review this application.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const result = await createApplication(form)
      setSubmitted(result)
      setForm(EMPTY_FORM)
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, 60)
      await refreshMember()
    } catch (error) {
      setServerError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  /* ------------------------------------------------------------ sign-in gate */
  if (!user) {
    return (
      <>
        <PageHero
          eyebrow="Applications"
          title="Apply to join Nexus Club"
          subtitle="Sign in with your school account to open the application form. Nexus never uses a separate password."
        />
        <div className="page-shell py-14">
          <Card className="mx-auto max-w-xl p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900">
              <Mail className="h-6 w-6 text-accent-400" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl text-navy-900">One step before the form</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Applications use school SSO so that every submission matches a real school account.
              Membership is not required to apply.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={() => setSignInOpen(true)}>Sign in with school account</Button>
              <ButtonLink to="/about" variant="outline">
                Learn about Nexus
              </ButtonLink>
            </div>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Student accounts only. Personal accounts are refused.
            </p>
          </Card>
        </div>
        <SignInModal
          open={signInOpen}
          onClose={() => setSignInOpen(false)}
          reason="Sign in with your school account to apply for Nexus Club."
        />
      </>
    )
  }

  /* -------------------------------------------------------- already a member */
  if (isApproved) {
    return (
      <>
        <PageHero
          eyebrow="Applications"
          title="You are already an approved Nexus member"
          subtitle="Your membership is active, so no new application is needed."
        />
        <div className="page-shell py-14">
          <Card className="mx-auto max-w-2xl p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
              <BadgeCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl text-navy-900">Welcome to the club</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Signed in as <strong>{user.email}</strong>. Members can register for members-only
              events and manage notification preferences in member settings.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/events">
                Members-only events <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink to="/settings" variant="outline">
                Member settings
              </ButtonLink>
              {member?.role !== 'member' && (
                <ButtonLink to="/leader" variant="outline">
                  Leader workspace
                </ButtonLink>
              )}
            </div>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHero
        eyebrow={`Applications open · ${GRADES[0]}–${GRADES[GRADES.length - 1]}`}
        title="Apply to join Nexus Club"
        subtitle="Two paths: join as a general member, or apply for a leadership position. No previous experience is needed for general membership."
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="cyanDark">Applications reviewed monthly</Badge>
          <Badge tone="goldDark">Leadership roles open</Badge>
          <Badge tone="slateDark">Parent/guardian consent for media</Badge>
        </div>
      </PageHero>

      <div className="page-shell grid gap-8 py-12 lg:grid-cols-[1.35fr_0.65fr]">
        <div ref={resultRef}>
          {submitted ? (
            <Card className="p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl text-navy-900">Application received</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Thank you, {submitted.fullName}. Your application is with the founders and
                    teacher coordinators.
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-ink">{submitted.email}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Track
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-ink">
                    {submitted.track === 'leadership'
                      ? `Leadership — ${submitted.preferredRole}`
                      : 'General member'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Grade
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-ink">Grade {submitted.grade}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </dt>
                  <dd className="mt-1">
                    <Badge tone="amber">Pending review</Badge>
                  </dd>
                </div>
              </dl>

              <h3 className="mt-7 text-sm font-bold uppercase tracking-wider text-slate-500">
                What happens next
              </h3>
              <ol className="mt-3 space-y-3">
                {[
                  ['Review', 'The founders and teacher coordinators read every application.'],
                  ['Conversation', 'Leadership applicants are invited to a short conversation.'],
                  [
                    'Decision',
                    'You get an email to your school account. Approved members can sign in and register for member events.',
                  ],
                ].map(([title, body], index) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{title}</p>
                      <p className="text-[13px] leading-6 text-slate-600">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink to="/events" variant="primary">
                  Browse events
                </ButtonLink>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmitted(null)
                    setForm({ ...EMPTY_FORM, email: user?.email || '' })
                  }}
                >
                  Submit another application
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl text-navy-900">Membership application</h2>
                <Badge tone="slate">Takes about 4 minutes</Badge>
              </div>

              <Alert tone="dark" className="mt-4" title={`Applying as ${user.email}`}>
                This email is linked to your signed-in school account and cannot be edited here.
              </Alert>

              {existing?.status === 'pending' && (
                <Alert tone="warning" className="mt-4" title="You have a pending application">
                  A review is already open for {existing.email}. Submitting again will not speed it
                  up.
                </Alert>
              )}
              {existing?.status === 'rejected' && (
                <Alert tone="info" className="mt-4" title="Previous application closed">
                  You can apply again if your circumstances have changed.
                </Alert>
              )}
              {serverError && (
                <Alert tone="error" className="mt-4">
                  {serverError}
                </Alert>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="fullName" required error={errors.fullName}>
                    <Input
                      id="fullName"
                      value={form.fullName}
                      onChange={(event) => update('fullName', event.target.value)}
                      placeholder="e.g. Aisha Rahman"
                      autoComplete="name"
                    />
                  </Field>
                  <Field
                    label="School email"
                    htmlFor="email"
                    required
                    error={errors.email}
                    hint={`Linked to your signed-in account${ALLOWED_DOMAINS.length ? ` (@${ALLOWED_DOMAINS[0]})` : ''}.`}
                  >
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      readOnly
                      className="bg-slate-50"
                      autoComplete="email"
                    />
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Grade" htmlFor="grade" required error={errors.grade}>
                    <Select
                      id="grade"
                      value={form.grade}
                      onChange={(event) => update('grade', event.target.value)}
                    >
                      <option value="">Select your grade</option>
                      {GRADES.map((grade) => (
                        <option key={grade} value={grade}>
                          Grade {grade}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Track" htmlFor="track" required>
                    <Select
                      id="track"
                      value={form.track}
                      onChange={(event) => update('track', event.target.value)}
                    >
                      {TRACKS.map((track) => (
                        <option key={track.value} value={track.value}>
                          {track.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                {form.track === 'leadership' && (
                  <Field
                    label="Preferred leadership role"
                    htmlFor="preferredRole"
                    required
                    error={errors.preferredRole}
                    hint="Final roles depend on suitability, commitment and club needs."
                  >
                    <Select
                      id="preferredRole"
                      value={form.preferredRole}
                      onChange={(event) => update('preferredRole', event.target.value)}
                    >
                      <option value="">Select a role</option>
                      {LEADERSHIP_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}

                <Field
                  label="Areas of interest"
                  required
                  error={errors.interests}
                  hint="Choose all that apply. This helps the team place you in the right programme."
                >
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    {INTERESTS.map((interest) => (
                      <Checkbox
                        key={interest}
                        label={interest}
                        checked={form.interests.includes(interest)}
                        onChange={() => toggleInterest(interest)}
                      />
                    ))}
                  </div>
                </Field>

                <Field
                  label="Skills and experience"
                  htmlFor="skills"
                  hint="Optional. Clubs, projects, coding, design, public speaking — anything relevant."
                >
                  <Textarea
                    id="skills"
                    rows={3}
                    value={form.skills}
                    onChange={(event) => update('skills', event.target.value)}
                    placeholder="e.g. Built a line-following robot, comfortable with Python basics, helped run a class recycling campaign."
                  />
                </Field>

                <Field
                  label="Why do you want to join Nexus?"
                  htmlFor="motivation"
                  required
                  error={errors.motivation}
                  hint={`${form.motivation.trim().length} characters. A short paragraph is enough.`}
                >
                  <Textarea
                    id="motivation"
                    rows={5}
                    value={form.motivation}
                    onChange={(event) => update('motivation', event.target.value)}
                    placeholder="Tell us what you want to learn, build or change at school."
                  />
                </Field>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(event) => update('consent', event.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-accent-500"
                  />
                  <span className="text-[13px] leading-6 text-slate-600">
                    I confirm these details are correct. I understand that the founders and teacher
                    coordinators will use them to review this application. My name and photograph
                    will not be published without a separate media consent.
                  </span>
                </label>
                {errors.consent && <p className="text-xs font-medium text-rose-500">{errors.consent}</p>}

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                  <Button type="submit" size="lg" loading={submitting}>
                    Submit application
                  </Button>
                  <p className="text-xs text-slate-500">
                    Your membership status links to this email automatically.
                  </p>
                </div>
              </form>
            </Card>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Clock className="h-4 w-4 text-accent-600" aria-hidden="true" /> Review cycle
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Applications stay open through the year and are reviewed at the end of each month,
              subject to capacity.
            </p>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <GraduationCap className="h-4 w-4 text-accent-600" aria-hidden="true" /> Eligibility
            </p>
            <ul className="mt-2 space-y-1.5 text-sm leading-6 text-slate-600">
              <li>Open to Grades 7–13.</li>
              <li>No STEM or robotics experience required.</li>
              <li>Leadership roles need commitment and teamwork.</li>
            </ul>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <ShieldCheck className="h-4 w-4 text-accent-600" aria-hidden="true" /> Privacy
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Applications are visible only to administrators, advisors and leaders with the
              applications permission. Public pages never show student emails.
            </p>
          </Card>
          <Card className="bg-navy-900 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-accent-400">
              Already applied?
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Sign in with the same school email to see your status.
            </p>
            <Link
              to="/settings"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-300 hover:text-accent-400"
            >
              Open member settings <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Info className="h-4 w-4 text-accent-600" aria-hidden="true" /> Data check
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Signed in as <strong>{user.email}</strong>.{' '}
              {member ? `Member record: ${member.status}.` : 'No member record yet.'}
            </p>
          </Card>
        </aside>
      </div>

      <div className="border-t border-slate-200 bg-white py-10">
        <div className="page-shell flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 text-accent-600" aria-hidden="true" />
            <p className="text-sm leading-6 text-slate-600">
              Questions about the process?{' '}
              <Link to="/contact" className="link-underline font-semibold text-accent-700">
                Send the team a message
              </Link>
              . A teacher coordinator reads every form.
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <CircleDot className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
            No custom passwords. School SSO only.
          </p>
        </div>
      </div>
    </>
  )
}
