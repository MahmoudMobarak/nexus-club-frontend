import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PERMISSIONS, ROLE_LABELS } from '../lib/constants'
import { Badge, Tabs } from '../components/ui'
import {
  ApplicationsPanel,
  ContentManager,
  EventsPanel,
  OverviewPanel,
  RegistrationsPanel,
} from '../components/panels'

const MODULES = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, permission: null },
  { key: 'events', label: 'Events', icon: CalendarDays, permission: 'canManageEvents' },
  { key: 'registrations', label: 'Registrations', icon: Users, permission: 'canViewRegistrations' },
  { key: 'news', label: 'News', icon: Megaphone, permission: 'canManageNews' },
  { key: 'activities', label: 'Activities', icon: ListChecks, permission: 'canManageActivities' },
  { key: 'hallOfFame', label: 'Hall of Fame', icon: Trophy, permission: 'canManageHallOfFame' },
  { key: 'applications', label: 'Applications', icon: Inbox, permission: 'canReviewApplications' },
]

export default function Leader() {
  const { member, isAdmin, can, permissions } = useAuth()
  const allowed = useMemo(
    () => MODULES.filter((module) => !module.permission || can(module.permission)),
    [can],
  )
  const [tab, setTab] = useState('overview')
  const active = allowed.some((module) => module.key === tab) ? tab : 'overview'

  return (
    <>
      <section className="border-b border-slate-700/60 bg-navy-900">
        <div className="page-shell py-9">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-accent-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Leader workspace
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl text-white">
              {member?.leadershipTitle || ROLE_LABELS[member?.role] || 'Student leader'}
            </h1>
            <Badge tone="cyanDark">{member?.fullName}</Badge>
            {isAdmin && <Badge tone="goldDark">Admin view</Badge>}
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            This workspace shows only the tools a teacher coordinator or administrator enabled for
            your account. Data access is also checked by Firestore security rules.
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {PERMISSIONS.map((permission) => (
              <span
                key={permission.key}
                className={
                  isAdmin || permissions[permission.key]
                    ? 'chip border-accent-400/30 bg-accent-400/10 text-accent-300'
                    : 'chip border-slate-700/60 bg-white/5 text-slate-500 line-through'
                }
              >
                {permission.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="page-shell py-8">
        <div className="rounded-xl border border-slate-200 bg-white p-2">
          <Tabs
            tone="light"
            items={allowed.map((module) => ({ ...module, value: module.key }))}
            value={active}
            onChange={setTab}
          />
        </div>

        <div className="mt-6">
          {active === 'overview' && (
            <div className="space-y-6">
              <OverviewPanel
                onOpenTab={setTab}
                sections={allowed.map((module) => module.key)}
              />
              {!isAdmin && allowed.length === 1 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  No content tools are enabled for your account. Ask a teacher coordinator to add a
                  permission such as events or news.
                </div>
              )}
            </div>
          )}
          {active === 'events' && <EventsPanel canManage />}
          {active === 'registrations' && <RegistrationsPanel />}
          {active === 'news' && <ContentManager kind="news" />}
          {active === 'activities' && <ContentManager kind="activities" />}
          {active === 'hallOfFame' && <ContentManager kind="hallOfFame" />}
          {active === 'applications' && (
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600">
                Approving an application creates an approved member record. Rejecting keeps the
                application for the record but closes it.
              </div>
              <ApplicationsPanel />
            </div>
          )}
        </div>

        {!isAdmin && (
          <div className="mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
            <Sparkles className="h-4 w-4 text-accent-600" aria-hidden="true" />
            Need another tool? Ask a teacher coordinator or{' '}
            <Link to="/contact" className="font-semibold text-accent-700 hover:text-accent-600">
              message the admin team
            </Link>
            .
          </div>
        )}
      </div>
    </>
  )
}
