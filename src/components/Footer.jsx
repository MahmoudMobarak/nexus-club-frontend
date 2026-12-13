import { Link } from 'react-router-dom'
import { ExternalLink, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { CLUB, CLUB_EMAIL, SAFEGUARDING_CONTACT } from '../lib/constants'
import ClubLogo from './ClubLogo'

const ABOUT_LINKS = [
  ['/about#community', 'Our principle'],
  ['/about#activities', 'Things we have done'],
  ['/about#memories', 'Memories'],
  ['/about#faq', 'FAQ'],
]

const QUICK_LINKS = [
  ['/about', 'About Nexus'],
  ['/events', 'Events'],
  ['/apply', 'Apply'],
  ['/contact', 'Contact us'],
]

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-navy-900 text-slate-300">
      <div className="page-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_0.85fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <ClubLogo className="h-10 w-10 border border-accent-400/40" />
            <span>
              <span className="block font-display text-base font-extrabold text-white">
                NEXUS CLUB
              </span>
              <span className="block text-[11px] uppercase tracking-[0.14em] text-slate-400">
                {CLUB.school}
              </span>
            </span>
          </div>
          <p className="mt-4 font-display text-lg font-bold text-accent-400">{CLUB.tagline}</p>
          <p className="mt-3 text-sm leading-6 text-slate-400">
            A student-led innovation club for {CLUB.grades}. Robotics, competitions and real
            projects for our school.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300">
            Academic year {CLUB.academicYear}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            School &amp; location
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" aria-hidden="true" />
              <span>
                <span className="block font-semibold text-white">{CLUB.school}</span>
                <span className="block text-slate-400">{CLUB.location}</span>
              </span>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" aria-hidden="true" />
              <a href={`mailto:${CLUB_EMAIL}`} className="hover:text-accent-400">
                {CLUB_EMAIL}
              </a>
            </li>
          </ul>

          <a
            href={CLUB.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-400 hover:text-accent-300"
          >
            Open map and directions
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <div className="mt-5 rounded-xl border border-slate-800 bg-navy-950/60 p-3.5">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-gold-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Safeguarding
            </p>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              A teacher coordinator supervises every session, and the school approves every
              activity. Student names and photographs appear on public pages only with recorded
              media consent.
            </p>
            <a
              href={`mailto:${SAFEGUARDING_CONTACT}`}
              className="mt-2 inline-block text-xs font-semibold text-accent-400 hover:text-accent-300"
            >
              Raising a concern? Contact the club advisor →
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            Quick links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {QUICK_LINKS.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="text-slate-300 transition hover:text-accent-400">
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            On the About page
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {ABOUT_LINKS.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="text-slate-300 transition hover:text-accent-400">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="page-shell flex flex-col gap-2 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {CLUB.name}, {CLUB.school}. Student project.
          </p>
          <p>School approval required for all activities · Built by the Digital &amp; Tech team</p>
        </div>
      </div>
    </footer>
  )
}
