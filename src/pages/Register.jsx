import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  FileUp,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserRound,
} from 'lucide-react'
import { createMembershipRequest, errorMessage } from '../lib/api'
import { GRADES, INTERESTS, LEADERSHIP_ROLES } from '../lib/constants'
import { PHOTO_LIMITS, photoFileProblem, readPhotoFile, schoolEmailProblem } from '../lib/utils'
import {
  Alert,
  Badge,
  Button,
  ButtonLink,
  Checkbox,
  Field,
  Input,
  PageHero,
  Select,
  Textarea,
} from '../components/ui'

const HOURS = ['2–3 hours', '4–5 hours', '6–8 hours', 'More than 8 hours']

const MEMBER_RULES = [
  'Come to sessions on time. Tell a leader before a session if you cannot come.',
  'Use the tools and the room safely. A teacher is in the room at every session.',
  'Be kind to every member. No bullying and no leaving people out.',
  'Follow the school rules at all times, in school and online.',
  'Never post a photo of another student without that student and a teacher saying yes.',
  'Only school-approved photos go on the club website.',
  'Your phone number stays private. The team uses it only for club safety.',
  'Do your part in your team and finish the work you agree to do.',
  'If you broke a rule, the team can pause your membership and tell the teacher advisor.',
]

const LEADER_RULES = [
  'Give the hours you promised each week, and tell the team early if you cannot.',
  'Write a short plan for your area and share it with the team.',
  'Answer messages from the team within two school days.',
  'Run every session safely, with a teacher present.',
  'Teach one younger member your job, so the work continues after you.',
  'Keep club money and materials honest and recorded.',
  'Keep student data private. Never share names, emails or phone numbers.',
  'Step down if you cannot do the job. The team will find a new leader.',
]

function Guidelines({ title, items, open, onToggle, id }) {
  return (
    <div className="rounded-xl border border-accent-400/25 bg-accent-400/5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="text-[13px] font-semibold text-white">{title}</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-accent-300">
          {open ? 'Hide' : 'Read the rules'}
          <ChevronDown
            className={open ? 'h-4 w-4 rotate-180 transition' : 'h-4 w-4 transition'}
            aria-hidden="true"
          />
        </span>
      </button>
      {open && (
        <ol id={id} className="space-y-2 border-t border-white/10 px-4 py-3 text-[13px] leading-6 text-slate-300">
          {items.map((item, index) => (
            <li key={item} className="flex gap-2.5">
              <span className="mt-0.5 text-xs font-bold text-accent-300">{index + 1}.</span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

const EMPTY_FORM = {
  fullName: '',
  className: '',
  compId: '',
  email: '',
  parentPhone: '',
  personalPhone: '',
  grade: '',
  interests: [],
  whyJoin: '',
  schoolProblem: '',
  proofLinks: '',
  proofNote: '',
  proofImage: '',
  leaderWanted: '',
  leaderPosition: '',
  leaderVision: '',
  leaderExperience: '',
  leaderHours: '',
  leaderProof: '',
  leaderReference: '',
  memberTerms: false,
  leaderTerms: false,
  consent: false,
}

function phoneProblem(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  if (!/^[+()\d\s-]{7,20}$/.test(raw)) return 'Use numbers only, with an optional + and spaces.'
  const digits = raw.replace(/\D/g, '')
  if (digits.length < 7) return 'This number looks too short.'
  if (digits.length > 15) return 'This number looks too long.'
  return ''
}

export default function Register() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null)
  const [proofBusy, setProofBusy] = useState(false)
  const [proofNote, setProofNote] = useState('')
  const [openRules, setOpenRules] = useState({ member: true, leader: false })
  const toggleRules = (key) =>
    setOpenRules((current) => ({ ...current, [key]: !current[key] }))
  const fileRef = useRef(null)
  const topRef = useRef(null)

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const toggleInterest = (item) => {
    setForm((current) => ({
      ...current,
      interests: current.interests.includes(item)
        ? current.interests.filter((entry) => entry !== item)
        : [...current.interests, item],
    }))
    setErrors((current) => ({ ...current, interests: '' }))
  }

  const pickProof = async (file) => {
    const problem = photoFileProblem(file)
    if (problem) {
      setProofNote(problem)
      return
    }
    setProofBusy(true)
    setProofNote('')
    try {
      const result = await readPhotoFile(file)
      setForm((current) => ({ ...current, proofImage: result.dataUrl }))
      setProofNote(`Image added (${Math.round(result.bytes / 1024)} KB).`)
    } catch (error) {
      setProofNote(error.message)
    } finally {
      setProofBusy(false)
    }
  }

  const validate = () => {
    const next = {}
    if (form.fullName.trim().length < 3) next.fullName = 'Enter your full name.'
    if (!form.className.trim()) next.className = 'Enter your current class, for example 10B.'
    if (!form.compId.trim()) next.compId = 'Enter your Comp ID.'
    const emailIssue = schoolEmailProblem(form.email)
    if (emailIssue) next.email = emailIssue
    if (!form.grade) next.grade = 'Select your grade.'
    const parentIssue = phoneProblem(form.parentPhone)
    if (parentIssue) next.parentPhone = parentIssue
    const ownIssue = phoneProblem(form.personalPhone)
    if (ownIssue) next.personalPhone = ownIssue
    if (form.interests.length === 0) next.interests = 'Choose at least one area.'
    if (form.whyJoin.trim().length < 40) next.whyJoin = 'Write at least 40 characters.'
    if (form.schoolProblem.trim().length < 20) next.schoolProblem = 'Write at least 20 characters.'
    if (!form.memberTerms) next.memberTerms = 'Agree to the club rules before you send the form.'
    if (form.leaderWanted === '') next.leaderWanted = 'Choose yes or no.'
    if (form.leaderWanted === 'yes') {
      if (!form.leaderPosition) next.leaderPosition = 'Choose the position you want.'
      if (form.leaderVision.trim().length < 40) next.leaderVision = 'Write at least 40 characters.'
      if (!form.leaderHours) next.leaderHours = 'Choose how much time you can give.'
      if (!form.leaderProof.trim()) next.leaderProof = 'Add proof for the leadership claim.'
      if (!form.leaderTerms) next.leaderTerms = 'Agree to the leader rules before you send the form.'
    }
    if (!form.consent) next.consent = 'Please confirm that your details are correct.'
    setErrors(next)
    if (Object.keys(next).length) {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return false
    }
    return true
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setServerError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const result = await createMembershipRequest({
        ...form,
        proofNote: [form.proofNote, proofNote].filter(Boolean).join(' '),
      })
      setSubmitted(result)
      setForm(EMPTY_FORM)
      setProofNote('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setServerError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  /* ------------------------------------------------------------- thank you */
  if (submitted) {
    return (
      <div className="about-glass-bg relative isolate min-h-[70vh] overflow-hidden text-slate-200">
        <div className="page-shell py-16">
          <div className="glass-liquid mx-auto max-w-2xl p-6 sm:p-9">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/15">
              <CheckCircle2 className="h-6 w-6 text-emerald-300" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl text-white sm:text-3xl">Thank you, {submitted.fullName}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Your membership registration is with the founders and teacher coordinators. They read
              every form and reply to your school email.
            </p>

            <dl className="mt-6 grid gap-3 rounded-xl border border-white/10 bg-white/5 p-4 sm:grid-cols-2">
              {[
                ['Class', submitted.className],
                ['Comp ID', submitted.compId],
                ['School email', submitted.email],
                ['Grade', `Grade ${submitted.grade}`],
                [
                  'Leadership',
                  submitted.leaderWanted
                    ? `Yes — ${submitted.leaderPosition}`
                    : 'No — member only',
                ],
                ['Status', 'Pending review'],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-white">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/events">
                Browse events <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <Button variant="outlineDark" onClick={() => setSubmitted(null)}>
                Send another form
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="about-glass-bg relative isolate overflow-hidden text-slate-200">
      <PageHero
        eyebrow={`Registration open · ${GRADES[0]}–${GRADES[GRADES.length - 1]}`}
        title="Membership registration"
        subtitle="Join Nexus Club as a member. One short form, a few questions and proof of your interest. You can also ask for a leadership position at the end."
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="cyanDark">No experience needed</Badge>
          <Badge tone="goldDark">Leadership posts open</Badge>
          <Badge tone="slateDark">Parent consent for media</Badge>
        </div>
      </PageHero>

      <div ref={topRef} className="page-shell grid gap-6 py-12 lg:grid-cols-[1.45fr_0.55fr]">
        <form onSubmit={handleSubmit} noValidate className="glass-liquid p-5 sm:p-7">
          {serverError && (
            <Alert tone="error" className="mb-5">
              {serverError}
            </Alert>
          )}

          {/* ------------------------------------------------------- guidelines */}
          <h2 className="flex items-center gap-2 text-lg text-white">
            <ShieldCheck className="h-4 w-4 text-accent-300" aria-hidden="true" /> Club rules
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            Read the rules first. You must agree to them before you send this form.
          </p>
          <div className="mt-3 space-y-3">
            <Guidelines
              id="member-rules"
              title="Member rules"
              items={MEMBER_RULES}
              open={openRules.member}
              onToggle={() => toggleRules('member')}
            />
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5">
              <input
                type="checkbox"
                checked={form.memberTerms}
                onChange={(event) => update('memberTerms', event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-accent-500"
              />
              <span className="text-[13px] leading-6 text-slate-300">
                I have read the member rules and I agree to follow them.
              </span>
            </label>
            {errors.memberTerms && (
              <p className="text-xs font-medium text-rose-400">{errors.memberTerms}</p>
            )}
          </div>

          {/* -------------------------------------------------------- details */}
          <h2 className="mt-8 flex items-center gap-2 text-lg text-white">
            <UserRound className="h-4 w-4 text-accent-300" aria-hidden="true" /> 1. Your details
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            Use your real school details. The email must be your school account.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="fullName" required error={errors.fullName} tone="dark">
              <Input
                id="fullName"
                tone="dark"
                value={form.fullName}
                onChange={(event) => update('fullName', event.target.value)}
                autoComplete="name"
              />
            </Field>
            <Field
              label="Current class"
              htmlFor="className"
              required
              error={errors.className}
              hint="Write your class and your section."
              tone="dark"
            >
              <Input
                id="className"
                tone="dark"
                value={form.className}
                onChange={(event) => update('className', event.target.value)}
              />
            </Field>
            <Field
              label="Comp ID"
              htmlFor="compId"
              required
              error={errors.compId}
              hint="The computer ID the school gives you."
              tone="dark"
            >
              <Input
                id="compId"
                tone="dark"
                value={form.compId}
                onChange={(event) => update('compId', event.target.value)}
              />
            </Field>
            <Field label="Grade" htmlFor="grade" required error={errors.grade} tone="dark">
              <Select
                id="grade"
                tone="dark"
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
            <Field
              label="School email"
              htmlFor="email"
              required
              error={errors.email}
              hint="@westminsterschool.ae"
              tone="dark"
            >
              <Input
                id="email"
                tone="dark"
                type="email"
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                placeholder="name@westminsterschool.ae"
                autoComplete="email"
              />
            </Field>
            <Field
              label="Parent phone number"
              htmlFor="parentPhone"
              error={errors.parentPhone}
              hint="Optional."
              tone="dark"
            >
              <Input
                id="parentPhone"
                tone="dark"
                type="tel"
                value={form.parentPhone}
                onChange={(event) => update('parentPhone', event.target.value)}
                placeholder="+971 50 000 0000"
                autoComplete="tel"
              />
            </Field>
            <Field
              label="Your phone number"
              htmlFor="personalPhone"
              error={errors.personalPhone}
              hint="Optional. Use a number your family allows."
              tone="dark"
            >
              <Input
                id="personalPhone"
                tone="dark"
                type="tel"
                value={form.personalPhone}
                onChange={(event) => update('personalPhone', event.target.value)}
                placeholder="+971 55 000 0000"
              />
            </Field>
          </div>

          {/* ------------------------------------------------------- questions */}
          <h2 className="mt-8 flex items-center gap-2 text-lg text-white">
            <Sparkles className="h-4 w-4 text-accent-300" aria-hidden="true" /> 2. A few questions
          </h2>

          <div className="mt-4 space-y-4">
            <Field label="Areas you like" required error={errors.interests} tone="dark">
              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                {INTERESTS.map((item) => (
                  <Checkbox
                    key={item}
                    tone="dark"
                    label={item}
                    checked={form.interests.includes(item)}
                    onChange={() => toggleInterest(item)}
                  />
                ))}
              </div>
            </Field>

            <Field
              label="Why do you want to join Nexus Club?"
              htmlFor="whyJoin"
              required
              error={errors.whyJoin}
              hint={`${form.whyJoin.trim().length} characters. A short paragraph is enough.`}
              tone="dark"
            >
              <Textarea
                id="whyJoin"
                tone="dark"
                rows={4}
                value={form.whyJoin}
                onChange={(event) => update('whyJoin', event.target.value)}
                placeholder="Tell us what you want to learn or build."
              />
            </Field>

            <Field
              label="What school problem do you want to solve?"
              htmlFor="schoolProblem"
              required
              error={errors.schoolProblem}
              tone="dark"
            >
              <Textarea
                id="schoolProblem"
                tone="dark"
                rows={3}
                value={form.schoolProblem}
                onChange={(event) => update('schoolProblem', event.target.value)}
                placeholder="For example: wasted paper in the printing room."
              />
            </Field>
          </div>

          {/* ----------------------------------------------------------- proof */}
          <h2 className="mt-8 flex items-center gap-2 text-lg text-white">
            <FileUp className="h-4 w-4 text-accent-300" aria-hidden="true" /> 3. Proof of interest
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              optional
            </span>
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            This part is optional. It helps the team see what you like to build, but it is not
            required to join.
          </p>

          <div className="mt-4 space-y-4">
            <Field
              label="Links to your work"
              htmlFor="proofLinks"
              hint="GitHub, a video, a school project page, a photo folder. One link on each line."
              tone="dark"
            >
              <Textarea
                id="proofLinks"
                tone="dark"
                rows={3}
                value={form.proofLinks}
                onChange={(event) => update('proofLinks', event.target.value)}
                placeholder={'https://github.com/your-name\nhttps://drive.google.com/...'}
              />
            </Field>

            <Field
              label="Short note about the proof"
              htmlFor="proofNote"
              hint="What did you make, when, and what did it do?"
              tone="dark"
            >
              <Textarea
                id="proofNote"
                tone="dark"
                rows={3}
                value={form.proofNote}
                onChange={(event) => update('proofNote', event.target.value)}
                placeholder="I built a small robot that follows a line. I tested it at the science fair in term 1."
              />
            </Field>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-[13px] font-semibold text-white">One photo or screenshot</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                Optional. {PHOTO_LIMITS.typeLabel}, up to 5 MB. The file is shrunk and stored with
                your form. No student faces without permission.
              </p>
              {form.proofImage ? (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={form.proofImage}
                    alt="Proof you added"
                    className="h-16 w-16 rounded-lg border border-white/15 object-cover"
                  />
                  <Button
                    size="sm"
                    variant="outlineDark"
                    onClick={() => {
                      setForm((current) => ({ ...current, proofImage: '' }))
                      setProofNote('')
                      if (fileRef.current) fileRef.current.value = ''
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                  </Button>
                </div>
              ) : (
                <input
                  ref={fileRef}
                  type="file"
                  accept={PHOTO_LIMITS.types.join(',')}
                  disabled={proofBusy}
                  onChange={(event) => pickProof(event.target.files?.[0])}
                  className="mt-3 block w-full cursor-pointer rounded-lg border border-slate-600/70 bg-navy-900/60 p-2 text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-accent-500 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-navy-950"
                />
              )}
              {proofNote && <p className="mt-2 text-xs text-slate-400">{proofNote}</p>}
            </div>
          </div>

          {/* ------------------------------------------------------- leadership */}
          <h2 className="mt-8 flex items-center gap-2 text-lg text-white">
            <Star className="h-4 w-4 text-gold-300" aria-hidden="true" /> 4. Do you want to be a
            leader?
          </h2>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {[
              ['no', 'No — member only', 'Join as a member. You can ask for a leader post later.'],
              ['yes', 'Yes — apply for a position', 'Fill the extra questions and add proof.'],
            ].map(([value, title, body]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  form.leaderWanted === value
                    ? 'border-accent-400/60 bg-accent-400/10'
                    : 'border-white/10 bg-white/5 hover:border-accent-400/40'
                }`}
              >
                <input
                  type="radio"
                  name="leaderWanted"
                  value={value}
                  checked={form.leaderWanted === value}
                  onChange={() => update('leaderWanted', value)}
                  className="mt-0.5 h-4 w-4 accent-accent-500"
                />
                <span>
                  <span className="block text-sm font-semibold text-white">{title}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-400">{body}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.leaderWanted && (
            <p className="mt-1.5 text-xs font-medium text-rose-400">{errors.leaderWanted}</p>
          )}

          {form.leaderWanted === 'yes' && (
            <div className="mt-5 space-y-4 rounded-xl border border-gold/30 bg-gold/5 p-4">
              <div className="space-y-3">
                <Guidelines
                  id="leader-rules"
                  title="Leader rules"
                  items={LEADER_RULES}
                  open={openRules.leader}
                  onToggle={() => toggleRules('leader')}
                />
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <input
                    type="checkbox"
                    checked={form.leaderTerms}
                    onChange={(event) => update('leaderTerms', event.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-accent-500"
                  />
                  <span className="text-[13px] leading-6 text-slate-300">
                    I have read the leader rules and I agree to follow them if I get the position.
                  </span>
                </label>
                {errors.leaderTerms && (
                  <p className="text-xs font-medium text-rose-400">{errors.leaderTerms}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Position you want"
                  htmlFor="leaderPosition"
                  required
                  error={errors.leaderPosition}
                  tone="dark"
                >
                  <Select
                    id="leaderPosition"
                    tone="dark"
                    value={form.leaderPosition}
                    onChange={(event) => update('leaderPosition', event.target.value)}
                  >
                    <option value="">Select a position</option>
                    {LEADERSHIP_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label="Time you can give"
                  htmlFor="leaderHours"
                  required
                  error={errors.leaderHours}
                  tone="dark"
                >
                  <Select
                    id="leaderHours"
                    tone="dark"
                    value={form.leaderHours}
                    onChange={(event) => update('leaderHours', event.target.value)}
                  >
                    <option value="">Hours per week</option>
                    {HOURS.map((hours) => (
                      <option key={hours} value={hours}>
                        {hours}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field
                label="What will you do in this position?"
                htmlFor="leaderVision"
                required
                error={errors.leaderVision}
                hint={`${form.leaderVision.trim().length} characters.`}
                tone="dark"
              >
                <Textarea
                  id="leaderVision"
                  tone="dark"
                  rows={4}
                  value={form.leaderVision}
                  onChange={(event) => update('leaderVision', event.target.value)}
                  placeholder="Three things you will start in your first month."
                />
              </Field>

              <Field
                label="What have you led or organised before?"
                htmlFor="leaderExperience"
                hint="Optional. A class project, a team, a club event."
                tone="dark"
              >
                <Textarea
                  id="leaderExperience"
                  tone="dark"
                  rows={3}
                  value={form.leaderExperience}
                  onChange={(event) => update('leaderExperience', event.target.value)}
                />
              </Field>

              <Field
                label="Proof for the leadership claim"
                htmlFor="leaderProof"
                required
                error={errors.leaderProof}
                hint="Links to certificates, results, a team photo folder or a short video. One on each line."
                tone="dark"
              >
                <Textarea
                  id="leaderProof"
                  tone="dark"
                  rows={3}
                  value={form.leaderProof}
                  onChange={(event) => update('leaderProof', event.target.value)}
                />
              </Field>

              <Field
                label="Teacher or advisor who can speak for you"
                htmlFor="leaderReference"
                hint="Optional. Name and role only. No contact details needed."
                tone="dark"
              >
                <Input
                  id="leaderReference"
                  tone="dark"
                  value={form.leaderReference}
                  onChange={(event) => update('leaderReference', event.target.value)}
                  placeholder="e.g. Ms. Fatima, science teacher"
                />
              </Field>
            </div>
          )}

          {/* ---------------------------------------------------------- consent */}
          <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(event) => update('consent', event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-accent-500"
            />
            <span className="text-[13px] leading-6 text-slate-300">
              I confirm these details are correct and that my parent or guardian knows I am
              registering. The team may use these details to review this form. My name and photo
              are never published without separate media consent.
            </span>
          </label>
          {errors.consent && (
            <p className="mt-1.5 text-xs font-medium text-rose-400">{errors.consent}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            <Button type="submit" size="lg" loading={submitting}>
              Send registration <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="text-xs text-slate-400">You get a reply on your school email.</p>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="glass-liquid p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <Info className="h-4 w-4 text-accent-300" aria-hidden="true" /> What happens next
            </p>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
              <li>1. The founders and a teacher coordinator read the form.</li>
              <li>2. Leader applicants have a short talk with the team.</li>
              <li>3. You get an answer on your school email.</li>
            </ol>
          </div>

          <div className="glass-liquid p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Safeguarding
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              A teacher supervises every session. Phone numbers stay private and are used only for
              club safety. Public pages never show student contact details.
            </p>
          </div>

          <div className="glass-liquid p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <Lock className="h-4 w-4 text-accent-300" aria-hidden="true" /> Privacy
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Only admins, advisors and reviewers can open a registration. Other members cannot.
            </p>
          </div>

          <div className="glass-liquid p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <BadgeCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" /> Already a
              member?
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              You do not need this form again. Sign in from the top menu to check your status.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
