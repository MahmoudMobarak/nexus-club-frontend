import { useState } from 'react'
import {
  CheckCircle2,
  Handshake,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { createContactMessage, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { CLUB_EMAIL, CONTACT_TOPICS, SAFEGUARDING_CONTACT } from '../lib/constants'
import {
  Alert,
  Badge,
  Button,
  Card,
  Field,
  Input,
  PageHero,
  Select,
  Textarea,
} from '../components/ui'

export default function Contact() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: user?.email || '',
    topic: CONTACT_TOPICS[0],
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [serverError, setServerError] = useState('')

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: '' }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setServerError('')
    const next = {}
    if (!form.name.trim()) next.name = 'Enter your name.'
    if (!form.email.trim()) next.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (form.message.trim().length < 20) next.message = 'Write at least 20 characters so we can help.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    try {
      await createContactMessage(form)
      setSent(true)
      setForm({ name: '', email: '', topic: CONTACT_TOPICS[0], message: '' })
    } catch (error) {
      setServerError(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to the Nexus Club team"
        subtitle="General questions, partnership ideas, guest speaker offers or safeguarding concerns. A teacher coordinator reads every message."
      />

      <div className="page-shell grid gap-8 py-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          {[
            {
              icon: MessageSquare,
              title: 'General inquiries',
              body: 'Membership, events, programmes or how the club works.',
              email: CLUB_EMAIL,
            },
            {
              icon: Handshake,
              title: 'Partnerships & guest speakers',
              body: 'Organisations, universities and professionals who want to work with students.',
              email: CLUB_EMAIL,
            },
            {
              icon: ShieldCheck,
              title: 'Safeguarding & support',
              body: 'A concern about safety, wellbeing, photographs or a club session.',
              email: SAFEGUARDING_CONTACT,
            },
          ].map((option) => (
            <Card key={option.title} className="flex gap-4 p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900">
                <option.icon className="h-4 w-4 text-accent-400" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-navy-900">{option.title}</h2>
                <p className="mt-1 text-[13px] leading-6 text-slate-600">{option.body}</p>
                <a
                  href={`mailto:${option.email}`}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent-700 hover:text-accent-600"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {option.email}
                </a>
              </div>
            </Card>
          ))}

          <Card className="bg-navy-900 p-5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> Safeguarding notice
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              All club sessions are supervised by teacher coordinators. Contact from external
              organisations must go through the school. Students do not share personal contact
              details with partners.
            </p>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Badge tone="slate">Response within 3 school days</Badge>
            <Badge tone="slate">Messages visible to staff only</Badge>
          </div>
        </div>

        <Card className="p-6 sm:p-7">
          {sent ? (
            <div className="py-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl text-navy-900">Message sent</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Thank you. Your message is now in the club inbox. A teacher coordinator or an
                administrator will reply to the email you gave.
              </p>
              <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-xl text-navy-900">Send a message</h2>
              <p className="mt-1 text-sm text-slate-600">
                Fields marked with * are required. Student emails are never shown publicly.
              </p>

              {serverError && (
                <Alert tone="error" className="mt-4">
                  {serverError}
                </Alert>
              )}

              <form onSubmit={submit} noValidate className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Your name" htmlFor="contact-name" required error={errors.name}>
                    <Input
                      id="contact-name"
                      value={form.name}
                      onChange={(event) => update('name', event.target.value)}
                      autoComplete="name"
                    />
                  </Field>
                  <Field
                    label="Email"
                    htmlFor="contact-email"
                    required
                    error={errors.email}
                    hint="We reply to this address. Use your school email if you are a student."
                  >
                    <Input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(event) => update('email', event.target.value)}
                      autoComplete="email"
                    />
                  </Field>
                </div>

                <Field label="Topic" htmlFor="contact-topic" required>
                  <Select
                    id="contact-topic"
                    value={form.topic}
                    onChange={(event) => update('topic', event.target.value)}
                  >
                    {CONTACT_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field
                  label="Message"
                  htmlFor="contact-message"
                  required
                  error={errors.message}
                  hint={`${form.message.trim().length}/4000 characters`}
                >
                  <Textarea
                    id="contact-message"
                    rows={6}
                    maxLength={4000}
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    placeholder="How can the team help?"
                  />
                </Field>

                <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
                  <Send className="h-4 w-4" aria-hidden="true" /> Send message
                </Button>
                <p className="text-[11px] leading-5 text-slate-500">
                  Do not include another student’s personal data in this form. For urgent
                  safeguarding concerns, contact a teacher coordinator directly.
                </p>
              </form>
            </>
          )}
        </Card>
      </div>
    </>
  )
}
