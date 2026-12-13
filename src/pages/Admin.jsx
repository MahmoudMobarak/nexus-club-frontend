import { useState } from 'react'
import {
  CalendarDays,
  Camera,
  ClipboardList,
  FileText,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  Palette,
  ShieldCheck,
  Trophy,
  UserCog,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../lib/constants'
import { Badge, Tabs } from '../components/ui'
import AboutEditor from '../components/AboutEditor'
import RequestsPanel from '../components/RequestsPanel'
import BrandingPanel from '../components/BrandingPanel'
import PhotosPanel from '../components/PhotosPanel'
import {
  ApplicationsPanel,
  ContentManager,
  EventsPanel,
  InboxPanel,
  MembersPanel,
  OverviewPanel,
  RegistrationsPanel,
} from '../components/panels'

const TABS = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'applications', label: 'Applications', icon: Inbox },
  { value: 'requests', label: 'Registration forms', icon: ClipboardList },
  { value: 'members', label: 'Members', icon: UserCog },
  { value: 'events', label: 'Events', icon: CalendarDays },
  { value: 'registrations', label: 'Registrations', icon: Users },
  { value: 'content', label: 'Content', icon: Megaphone },
  { value: 'about', label: 'About page', icon: FileText },
  { value: 'photos', label: 'Page photos', icon: Camera },
  { value: 'branding', label: 'Branding', icon: Palette },
  { value: 'inbox', label: 'Inbox', icon: Inbox },
]

const CONTENT_TABS = [
  { value: 'news', label: 'News', icon: Megaphone },
  { value: 'activities', label: 'Activities', icon: ListChecks },
  { value: 'hallOfFame', label: 'Hall of Fame', icon: Trophy },
  { value: 'leaders', label: 'Leader cards', icon: Users },
]

export default function Admin() {
  const { member, user, isAdmin } = useAuth()
  const [tab, setTab] = useState('overview')
  const [contentKind, setContentKind] = useState('news')

  return (
    <>
      <section className="border-b border-slate-700/60 bg-navy-900">
        <div className="page-shell py-9">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-accent-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Admin page
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl text-white">Nexus Club control room</h1>
            <Badge tone="goldDark">{ROLE_LABELS[member?.role] || 'Staff'}</Badge>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Applications, members, permissions, calendar, content and the contact inbox. Signed in
            as {user?.email}. Route guards and Firestore rules both enforce this access.
          </p>
          {!isAdmin && (
            <p className="mt-3 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              Your account does not have the admin or advisor role.
            </p>
          )}
        </div>
      </section>

      <div className="page-shell py-8">
        <div className="rounded-xl border border-slate-200 bg-white p-2">
          <Tabs tone="light" items={TABS} value={tab} onChange={setTab} />
        </div>

        <div className="mt-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ['Applications', 'Approve, reject and read every submission.'],
                  ['Members', 'Set role, title, media consent and leader permissions.'],
                  ['Content', 'Publish news, archive entries, awards and leader cards.'],
                  ['About page', 'Edit every heading, paragraph and list on /about.'],
                  ['Branding', 'Upload or link the club logo used across the site.'],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-sm font-bold text-navy-900">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{body}</p>
                  </div>
                ))}
              </div>
              <OverviewPanel onOpenTab={setTab} />
            </div>
          )}

            { tab === 'applications' && <ApplicationsPanel />}
          {tab === 'requests' && <RequestsPanel />}
          {tab === 'members' && <MembersPanel />}
          {tab === 'events' && <EventsPanel canManage />}
          {tab === 'registrations' && <RegistrationsPanel />}

          {tab === 'content' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {CONTENT_TABS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setContentKind(item.value)}
                    className={
                      contentKind === item.value
                        ? 'inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white'
                        : 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-accent-300'
                    }
                  >
                    <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.label}
                  </button>
                ))}
              </div>
              <ContentManager kind={contentKind} />
            </div>
          )}

          {tab === 'about' && <AboutEditor />}

          {tab === 'photos' && <PhotosPanel />}

          {tab === 'branding' && <BrandingPanel />}

          {tab === 'inbox' && <InboxPanel />}
        </div>
      </div>
    </>
  )
}
