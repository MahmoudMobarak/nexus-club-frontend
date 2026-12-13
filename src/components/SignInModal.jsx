import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { Alert, Button, Field, Input, Modal } from './ui'
import { useAuth } from '../context/AuthContext'
import { ALLOWED_DOMAINS } from '../lib/constants'
import { errorMessage } from '../lib/api'

export default function SignInModal({ open, onClose, reason }) {
  const { signInWithMicrosoft, signInWithPassword, isDemoMode, authError, setAuthError } = useAuth()
  const [step, setStep] = useState('microsoft')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const reset = () => {
    setError('')
    setAuthError('')
    setPassword('')
  }

  const closeAll = () => {
    reset()
    onClose()
  }

  const goMicrosoft = async () => {
    reset()
    setBusy('microsoft')
    try {
      await signInWithMicrosoft()
      closeAll()
    } catch (err) {
      setError(errorMessage(err, 'Sign-in did not complete. Please try again.'))
    } finally {
      setBusy('')
    }
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    reset()
    setBusy('password')
    try {
      await signInWithPassword(identifier, password)
      setIdentifier('')
      closeAll()
    } catch (err) {
      const message = errorMessage(err, 'Sign-in did not complete. Please try again.')
      // A school account always belongs to Microsoft sign-in.
      if (/school account/i.test(message)) setStep('microsoft')
      setError(message)
    } finally {
      setBusy('')
    }
  }

  return (
    <Modal
      open={open}
      onClose={closeAll}
      title="Sign in to Nexus Club"
      description={
        reason ||
        'School accounts sign in with Microsoft. Everyone else uses a username and password.'
      }
      size="sm"
    >
      {(error || authError) && (
        <Alert tone="error" className="mb-3">
          {error || authError}
        </Alert>
      )}

      {step === 'microsoft' ? (
        <div className="space-y-3">
          <Button
            variant="outline"
            size="lg"
            className="w-full justify-center"
            onClick={goMicrosoft}
            loading={busy === 'microsoft'}
          >
            <MicrosoftMark /> Sign in with Microsoft
          </Button>
          <p className="text-xs leading-5 text-slate-500">
            Pick your school account in the Microsoft window. We check your member status as soon as
            you are signed in.
            {ALLOWED_DOMAINS.length > 0 && (
              <>
                {' '}
                Use the account that ends in <strong>@{ALLOWED_DOMAINS[0]}</strong>.
              </>
            )}
          </p>

          {isDemoMode && (
            <Alert tone="warning" title="Preview mode">
              Microsoft sign-in works after Firebase is connected. For now use the username and
              password option at the bottom.
            </Alert>
          )}
        </div>
      ) : (
        <form onSubmit={submitPassword} className="space-y-3">
          <Field label="Email or username" htmlFor="signin-name">
            <Input
              id="signin-name"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              autoFocus
            />
          </Field>
          <Field label="Password" htmlFor="signin-password">
            <Input
              id="signin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </Field>
          <Button type="submit" className="w-full justify-center" loading={busy === 'password'}>
            Sign in
          </Button>
          <p className="text-xs leading-5 text-slate-500">
            Type a school email here and we send you to Microsoft automatically. Other accounts use
            their email and password.
          </p>
          {isDemoMode && (
            <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs leading-5 text-slate-600">
              Preview accounts: <strong>admin</strong>, <strong>advisor</strong>,{' '}
              <strong>leader</strong>, <strong>member</strong>, <strong>applicant</strong>. Any
              password with 4 or more characters works.
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              reset()
              setStep('microsoft')
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Microsoft sign-in
          </button>
        </form>
      )}

      <div className="mt-5 flex gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
        <p>
          Student details stay private. Public pages show names and photographs only when a media
          consent is recorded. Questions go to your teacher coordinator.
        </p>
      </div>

      {step === 'microsoft' ? (
        <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs text-slate-500">
          <div className="flex items-center justify-between gap-3">
            <span>New to Nexus?</span>
            <button
              type="button"
              className="font-semibold text-accent-700 hover:text-accent-600"
              onClick={() => {
                closeAll()
                navigate('/register')
              }}
            >
              Apply to join →
            </button>
          </div>
          <button
            type="button"
            className="text-[11px] font-medium text-slate-400 underline decoration-slate-300 underline-offset-2 hover:text-slate-600"
            onClick={() => {
              reset()
              setStep('password')
            }}
          >
            Sign in using username and password
          </button>
        </div>
      ) : null}
    </Modal>
  )
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#F25022" d="M3 3h8.5v8.5H3z" />
      <path fill="#7FBA00" d="M12.5 3H21v8.5h-8.5z" />
      <path fill="#00A4EF" d="M3 12.5h8.5V21H3z" />
      <path fill="#FFB900" d="M12.5 12.5H21V21h-8.5z" />
    </svg>
  )
}
