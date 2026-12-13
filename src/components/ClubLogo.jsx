import { useSiteSettings } from '../context/SiteSettingsContext'
import { cn } from '../lib/utils'

/** Default Nexus emblem, used until an admin uploads a logo. */
export function NexusMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#112240" />
      <path d="M32 10 51 21v22L32 54 13 43V21z" fill="none" stroke="#38BDF8" strokeWidth="3" />
      <path
        d="M24 42V22l16 20V22"
        fill="none"
        stroke="#F8FAFC"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="16" r="3.5" fill="#F59E0B" />
    </svg>
  )
}

/** Site logo: the uploaded image when one exists, otherwise the default mark. */
export default function ClubLogo({ className }) {
  const { logoUrl } = useSiteSettings()

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="Nexus Club logo"
        decoding="async"
        className={cn('rounded-xl bg-navy-800 object-contain p-0.5', className)}
      />
    )
  }

  return <NexusMark className={className} />
}
