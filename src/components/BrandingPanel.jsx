import { useEffect, useRef, useState } from 'react'
import { Image as ImageIcon, RotateCcw, Save, Upload } from 'lucide-react'
import { errorMessage, saveSiteSettings } from '../lib/api'
import { useSiteSettings } from '../context/SiteSettingsContext'
import { NexusMark } from './ClubLogo'
import { Alert, Button, Card, Field, Input } from './ui'

const MAX_BYTES = 150 * 1024 // 150 KB keeps the Firestore document small

export default function BrandingPanel() {
  const { logoUrl, updatedAt, refresh } = useSiteSettings()
  const [value, setValue] = useState(logoUrl)
  const [preview, setPreview] = useState(logoUrl)
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    setValue(logoUrl)
    setPreview(logoUrl)
  }, [logoUrl])

  const onFile = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setNotice('')
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file: PNG, JPG, WebP or SVG.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError(
        `This file is ${Math.round(file.size / 1024)} KB. Use an image under 150 KB, or host the image and paste its link.`,
      )
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const data = String(reader.result || '')
      setValue(data)
      setPreview(data)
      setFileName(file.name)
    }
    reader.onerror = () => setError('The file could not be read. Try another image.')
    reader.readAsDataURL(file)
  }

  const save = async (nextUrl) => {
    setError('')
    setNotice('')
    if (nextUrl && !nextUrl.startsWith('data:image/') && !/^https:\/\//i.test(nextUrl)) {
      setError('Paste an https image link, or upload a file from this device.')
      return
    }
    if (nextUrl.length > 300000) {
      setError('This image is too large for the database. Use a smaller file.')
      return
    }
    setBusy(true)
    try {
      await saveSiteSettings({ logoUrl: nextUrl })
      await refresh()
      setNotice(nextUrl ? 'Logo saved. It now shows in the navbar and footer.' : 'Logo removed. The default mark is back.')
      if (!nextUrl) {
        setFileName('')
        if (fileRef.current) fileRef.current.value = ''
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const useUrl = () => save(value.trim())

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900">
            <ImageIcon className="h-4 w-4 text-accent-400" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base text-navy-900">Site logo</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              The logo appears in the top navigation, the footer and the browser tab. A square image
              works best: at least 128 × 128 pixels, PNG or SVG with a transparent background.
            </p>
          </div>
        </div>

        {error && (
          <Alert tone="error" className="mt-4">
            {error}
          </Alert>
        )}
        {notice && (
          <Alert tone="success" className="mt-4">
            {notice}
          </Alert>
        )}

        <div className="mt-5 space-y-5">
          <div>
            <p className="label">Upload from this device</p>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 transition hover:border-accent-400 hover:bg-accent-50/40">
              <span className="flex items-center gap-2.5 text-sm text-slate-600">
                <Upload className="h-4 w-4 text-accent-600" aria-hidden="true" />
                {fileName || 'Choose a PNG, JPG, WebP or SVG file'}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Max 150 KB</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="sr-only"
                onChange={onFile}
              />
            </label>
            {fileName && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => save(value)} loading={busy}>
                  <Save className="h-3.5 w-3.5" /> Save uploaded logo
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setFileName('')
                    setValue(logoUrl)
                    setPreview(logoUrl)
                    if (fileRef.current) fileRef.current.value = ''
                  }}
                >
                  Discard
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
          </div>

          <Field
            label="Image link"
            htmlFor="logo-url"
            hint="Paste a public https link to an image. This keeps the school website fast."
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="logo-url"
                value={value.startsWith('data:') ? '' : value}
                onChange={(event) => {
                  setValue(event.target.value)
                  setPreview(event.target.value)
                  setFileName('')
                }}
                placeholder="https://example.com/nexus-logo.png"
                inputMode="url"
              />
              <Button onClick={useUrl} loading={busy} className="shrink-0">
                <Save className="h-4 w-4" /> Save
              </Button>
            </div>
          </Field>

          <div className="border-t border-slate-100 pt-4">
            <Button variant="outline" size="sm" onClick={() => save('')} disabled={!logoUrl || busy}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset to the default Nexus mark
            </Button>
            {updatedAt && (
              <p className="mt-2 text-[11px] text-slate-500">
                Last changed {new Date(updatedAt).toLocaleString('en-GB')}.
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="overflow-hidden p-0">
          <div className="bg-navy-900 p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Preview · navigation
            </p>
            <div className="mt-3 flex items-center gap-2.5">
              {preview ? (
                <img
                  src={preview}
                  alt="Logo preview"
                  className="h-9 w-9 rounded-xl bg-navy-800 object-contain p-0.5"
                />
              ) : (
                <NexusMark className="h-9 w-9" />
              )}
              <span className="leading-none">
                <span className="block font-display text-[17px] font-extrabold tracking-tight text-white">
                  NEXUS<span className="text-accent-400">.</span>
                </span>
                <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Westminster Dubai
                </span>
              </span>
            </div>
          </div>
          <div className="bg-white p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Preview · footer
            </p>
            <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-navy-900 p-3">
              {preview ? (
                <img src={preview} alt="" className="h-9 w-9 rounded-lg object-contain" />
              ) : (
                <NexusMark className="h-9 w-9" />
              )}
              <span className="font-display text-sm font-extrabold text-white">NEXUS CLUB</span>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs leading-6 text-slate-600">
            Students’ faces are not allowed in the club logo. Use artwork, not photographs of
            people, and make sure the designer gives permission.
          </p>
        </Card>
      </div>
    </div>
  )
}
