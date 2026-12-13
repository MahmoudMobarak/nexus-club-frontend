import { useEffect, useState } from 'react'
import { Camera, ImagePlus, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { errorMessage, submitPhoto } from '../lib/api'
import { PHOTO_LIMITS, photoFileProblem, readPhotoFile } from '../lib/utils'
import { Alert, Button, Modal } from './ui'
import SignInModal from './SignInModal'

/** Small control used on a photo slot. */
export function PhotoSlotButton({ label = 'Add photo', onClick, tone = 'light', className = '' }) {
  const styles =
    tone === 'dark'
      ? 'border-white/20 bg-navy-950/70 text-slate-200 hover:border-accent-400 hover:text-accent-300'
      : 'border-slate-300 bg-white/90 text-slate-600 hover:border-accent-500 hover:text-accent-700'
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur transition ${styles} ${className}`}
    >
      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  )
}

/**
 * Safeguarded photo upload.
 * Checks: sign-in, school approval, file type, file size and an explicit consent
 * tick. Every record is saved with schoolApproved: false until an admin or
 * advisor approves it on the admin page.
 */
export default function PhotoUpload({ open, slot, slotLabel, onClose, onUploaded }) {
  const { user, member, isApproved } = useAuth()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [signInOpen, setSignInOpen] = useState(false)

  useEffect(() => {
    if (!open) {
      setFile(null)
      setPreview('')
      setCaption('')
      setConsent(false)
      setBusy(false)
      setError('')
      setNotice('')
    }
  }, [open])

  const pickFile = (event) => {
    const chosen = event.target.files?.[0]
    setError('')
    setNotice('')
    if (!chosen) return
    const problem = photoFileProblem(chosen)
    if (problem) {
      setError(problem)
      setFile(null)
      setPreview('')
      return
    }
    setFile(chosen)
    const reader = new FileReader()
    reader.onload = () => setPreview(String(reader.result || ''))
    reader.readAsDataURL(chosen)
  }

  const send = async () => {
    setError('')
    if (!isApproved) {
      setError('Sign in with your school account to send a photo.')
      return
    }
    if (!file) {
      setError('Choose a photo file first.')
      return
    }
    if (!consent) {
      setError('Tick the school approval box before you upload.')
      return
    }
    setBusy(true)
    try {
      const resized = await readPhotoFile(file)
      await submitPhoto({
        slot,
        slotLabel,
        caption,
        image: resized.dataUrl,
        fileName: file.name,
        fileType: 'image/jpeg',
        size: resized.bytes,
        uploaderEmail: user?.email || '',
        uploaderName: member?.fullName || user?.displayName || '',
      })
      setNotice('Photo sent. It stays hidden until an admin or advisor approves it.')
      onUploaded?.()
      setFile(null)
      setPreview('')
      setCaption('')
      setConsent(false)
    } catch (err) {
      setError(errorMessage(err, 'The photo could not be sent. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Add a club photo"
        description={slotLabel ? `Photo spot: ${slotLabel}` : 'School-approved photos only.'}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={onClose} disabled={busy}>
              Close
            </Button>
            <Button onClick={send} loading={busy} disabled={!isApproved}>
              <ImagePlus className="h-4 w-4" /> Send for approval
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {!isApproved && (
            <Alert tone="warning" title="Sign in first">
              <p>
                Photos can only come from an approved school account. Sign in to continue.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => setSignInOpen(true)}
              >
                Sign in
              </Button>
            </Alert>
          )}
          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Safeguarding rules
            </p>
            <ul className="mt-2 space-y-1 text-xs leading-5 text-slate-600">
              <li>Use a photo the school approved for this website.</li>
              <li>Never add a student phone number, email or home address.</li>
              <li>Add a short caption that names no personal contact details.</li>
              <li>New photos stay private until an admin or advisor approves them.</li>
            </ul>
          </div>

          <div>
            <label
              htmlFor="photo-file"
              className="label"
            >
              Photo file
            </label>
            <input
              id="photo-file"
              type="file"
              accept={PHOTO_LIMITS.types.join(',')}
              onChange={pickFile}
              className="block w-full rounded-lg border border-slate-300 bg-white p-2 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              {PHOTO_LIMITS.typeLabel} · file under 5 MB. We shrink the photo and keep the copy
              under 300 KB.
            </p>
          </div>

          {preview && (
            <img
              src={preview}
              alt="Photo preview"
              className="h-40 w-full rounded-xl border border-slate-200 object-cover"
            />
          )}

          <div>
            <label htmlFor="photo-caption" className="label">
              Caption (optional)
            </label>
            <input
              id="photo-caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={200}
              placeholder="For example: Circuit work from the first build session."
              className="field"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-white p-3">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 accent-accent-500"
            />
            <span className="text-xs leading-5 text-slate-600">
              I confirm the school approved this photo and the people in it, and that it holds no
              personal contact details.
            </span>
          </label>
        </div>
      </Modal>

      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </>
  )
}
