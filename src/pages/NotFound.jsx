import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { buttonStyles } from '../components/ui'

export default function NotFound() {
  return (
    <div className="page-shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900">
        <Compass className="h-7 w-7 text-accent-400" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-accent-600">Error 404</p>
      <h1 className="mt-2 text-3xl text-navy-900">This page does not exist</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
        The link may be old, or the page may have moved. Try the home page or the events calendar.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonStyles('primary')}>
          Back to home
        </Link>
        <Link to="/events" className={buttonStyles('outline')}>
          Events
        </Link>
      </div>
    </div>
  )
}
