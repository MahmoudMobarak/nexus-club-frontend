import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  Cpu,
  GraduationCap,
  Megaphone,
  Rocket,
  Sparkles,
  Target,
  Trophy,
  Users,
} from 'lucide-react'
import { listContent, listEvents } from '../lib/api'
import { CLUB } from '../lib/constants'
import { pillars, targets } from '../data/content'
import { formatDate, isUpcoming, remainingSpots, sortByDateDesc, sortEvents, eventTypeLabel } from '../lib/utils'
import { Badge, ButtonLink, Card, SectionTitle } from '../components/ui'

const pillarIcons = { cpu: Cpu, trophy: Trophy, school: GraduationCap }

export default function Home() {
  const [events, setEvents] = useState([])
  const [activities, setActivities] = useState([])
  const [awards, setAwards] = useState([])
  const [news, setNews] = useState([])

  useEffect(() => {
    let alive = true
    Promise.all([
      listEvents(),
      listContent('activities'),
      listContent('hallOfFame'),
      listContent('news'),
    ])
      .then(([eventRows, activityRows, awardRows, newsRows]) => {
        if (!alive) return
        setEvents(sortEvents(eventRows.filter(isUpcoming)).slice(0, 3))
        setActivities(sortByDateDesc(activityRows).slice(0, 3))
        setAwards(awardRows.slice(0, 3))
        setNews(sortByDateDesc(newsRows).slice(0, 3))
      })
      .catch(() => {
        /* public preview stays usable if a read fails */
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <>
      {/* ---------------------------------------------------------- hero */}
      <section className="relative overflow-hidden bg-navy-900 hero-glow">
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <div className="orb -left-24 top-0 h-64 w-64 bg-accent-500/20" aria-hidden="true" />
        <div className="orb -right-10 bottom-0 h-72 w-72 bg-gold/10" aria-hidden="true" />
        <div className="page-shell relative grid gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
          <div className="animate-fade-up">
            <span className="chip border-accent-400/40 bg-accent-400/10 text-accent-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {CLUB.phase} · {CLUB.grades}
            </span>
            <h1 className="mt-6 font-display text-[32px] leading-[1.08] text-white sm:text-5xl sm:leading-[1.05] lg:text-6xl">
              Think Beyond.
              <br />
              <span className="inline-block max-w-full text-balance bg-gradient-to-r from-accent-300 via-accent-400 to-gold-300 bg-clip-text text-transparent">
                Create What's Next.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300">
              Nexus Club is the student-led innovation community at {CLUB.school}. We build
              robotics skills, enter competitions and solve real problems inside our own school.
            </p>
            <p className="mt-4 border-l-2 border-gold/70 pl-4 font-display text-sm font-semibold uppercase tracking-wide text-gold-300">
              By the school community, for the school community
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/apply" size="lg">
                Apply to join <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/events" variant="outlineDark" size="lg">
                <CalendarDays className="h-4 w-4" aria-hidden="true" /> Explore events
              </ButtonLink>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-4 border-t border-slate-700/60 pt-6 sm:grid-cols-4">
              {[
                ['3', 'Pillars'],
                ['8', 'Robotics sessions'],
                ['4', 'SSD weeks'],
                ['7–13', 'Grades'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-2xl font-bold text-white">{value}</dd>
                  <dd className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-400">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-fade-up lg:pt-6">
            <div className="rounded-2xl border border-slate-700/60 bg-navy-700/70 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                  What is coming
                </p>
                <Badge tone="goldDark">Term 2</Badge>
              </div>
              <ul className="mt-4 space-y-3">
                {[
                  {
                    icon: Cpu,
                    title: 'Robotics programme',
                    body: '8 sessions with Unique World Robotics',
                  },
                  {
                    icon: Rocket,
                    title: 'SSD pilot',
                    body: '4 weeks · build and showcase a project',
                  },
                  {
                    icon: Trophy,
                    title: 'WIL 2027',
                    body: 'Westminster Innovation League',
                  },
                  {
                    icon: Target,
                    title: 'Logo competition',
                    body: 'Design the first Nexus emblem',
                  },
                ].map((item) => (
                  <li key={item.title} className="flex items-start gap-3 rounded-xl bg-navy-900/60 p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-500/15">
                      <item.icon className="h-4 w-4 text-accent-400" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-white">{item.title}</span>
                      <span className="mt-0.5 block text-xs text-slate-400">{item.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                to="/events"
                className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-slate-600/70 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-accent-400/60 hover:text-accent-300"
              >
                Full calendar and registration <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- target band */}
      <section className="border-y border-slate-200 bg-white">
        <div className="page-shell grid grid-cols-2 gap-6 py-8 sm:grid-cols-3 lg:grid-cols-6">
          {targets.map((target) => (
            <div key={target.label}>
              <p className="font-display text-2xl font-bold text-navy-900">{target.value}</p>
              <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {target.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- pillars */}
      <section className="py-16 sm:py-20">
        <div className="page-shell">
          <SectionTitle
            eyebrow="How the club works"
            title="Three pillars, one community"
            subtitle="Skills, competition and real school projects. Students choose where they start and grow from there."
            center
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillarIcons[pillar.icon] || Cpu
              return (
                <Card key={pillar.key} className="group p-6 hover:-translate-y-1 hover:border-accent-300">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900">
                      <Icon className="h-5 w-5 text-accent-400" aria-hidden="true" />
                    </span>
                    <span className="font-display text-sm font-bold text-slate-300">
                      {pillar.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg leading-6 text-navy-900">{pillar.title}</h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">{pillar.summary}</p>
                  <ul className="mt-4 space-y-1.5">
                    {pillar.points.slice(0, 3).map((point) => (
                      <li key={point} className="flex gap-2 text-[13px] text-slate-500">
                        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-accent-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- events */}
      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              eyebrow="Calendar"
              title="Upcoming events"
              subtitle="Workshops, programmes and competitions for the 2026–2027 year."
            />
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 hover:text-accent-600"
            >
              All events <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {events.length === 0 && (
              <p className="text-sm text-slate-500">
                The next calendar is being confirmed. Check back soon.
              </p>
            )}
            {events.map((event) => {
              const spots = remainingSpots(event)
              return (
                <Card key={event.id} className="flex flex-col p-5 hover:border-accent-300">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="cyan">{eventTypeLabel(event.type)}</Badge>
                    <span className="text-xs font-semibold text-slate-500">
                      {event.membersOnly ? 'Members only' : 'Open to all'}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base leading-6 text-navy-900">{event.title}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">
                    {event.summary}
                  </p>
                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5 text-accent-600" />
                      {formatDate(event.date)}
                    </p>
                    {event.capacity ? (
                      <p className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-accent-600" />
                        {spots > 0 ? `${spots} of ${event.capacity} places left` : 'Full'}
                      </p>
                    ) : null}
                  </div>
                </Card>
              )
            })}
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-slate-500">
            <CalendarPlus className="h-4 w-4 text-accent-600" aria-hidden="true" />
            Registration happens on this website. Open events need only your name, email and grade.
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------- announcements */}
      {news.length > 0 && (
        <section className="border-b border-slate-200 bg-white py-12">
          <div className="page-shell">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <SectionTitle eyebrow="Announcements" title="Latest club updates" />
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Megaphone className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
                Posted by the student leadership team
              </p>
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {news.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-accent-600">
                    {formatDate(item.date)}
                  </p>
                  <h3 className="mt-1.5 text-sm leading-6 text-navy-900">{item.title}</h3>
                  <p className="mt-1.5 line-clamp-4 text-[13px] leading-6 text-slate-600">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------- activities */}
      <section className="py-16 sm:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              eyebrow="Things we have done"
              title="The club, in motion"
              subtitle="Launch assembly, recruitment and the first school improvement briefs."
            />
            <Link
              to="/activities"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-700 hover:text-accent-600"
            >
              Full archive <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {activities.length === 0 && (
              <p className="text-sm text-slate-500">Activity records appear here after each session.</p>
            )}
            {activities.map((activity) => (
              <Card key={activity.id} className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-600">
                  {formatDate(activity.date)}
                </p>
                <h3 className="mt-2 text-base leading-6 text-navy-900">{activity.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{activity.summary}</p>
                {activity.highlights && (
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-navy-800">
                    {activity.highlights}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- hall of fame */}
      <section className="bg-navy-900 py-16 sm:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              tone="dark"
              eyebrow="Recognition"
              title="Hall of Fame"
              subtitle="Awards, placements and contributions from our first programmes."
            />
            <Link
              to="/hall-of-fame"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-400"
            >
              Enter the Hall of Fame <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {awards.map((award) => (
              <div
                key={award.id}
                className="rounded-2xl border border-gold/25 bg-navy-700/70 p-5 transition hover:border-gold/50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15">
                  <Trophy className="h-5 w-5 text-gold-300" aria-hidden="true" />
                </span>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-gold-300">
                  {award.award}
                </p>
                <h3 className="mt-1.5 text-base leading-6 text-white">{award.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{award.description}</p>
                <p className="mt-3 border-t border-slate-700/60 pt-3 text-xs font-semibold text-slate-300">
                  {award.schoolApprovedMedia ? award.recipients : 'Recipient withheld (media consent pending)'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- principle */}
      <section className="py-16 sm:py-20">
        <div className="page-shell">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
            <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="bg-navy-900 p-8 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-400">
                  Our guiding principle
                </p>
                <p className="mt-4 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                  “By the school community,
                  <br />
                  for the school community.”
                </p>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  Students find the challenge, research it, test a solution and present it to the
                  right school team. Every change to school facilities or procedures stays subject
                  to school approval.
                </p>
                <ButtonLink to="/about" variant="outlineDark" className="mt-6">
                  Read the full approach <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              </div>
              <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                {[
                  ['Sustainability', 'Waste, energy and resource efficiency'],
                  ['Wellbeing', 'Accessibility and student experience'],
                  ['Technology', 'Digital tools and automation'],
                  ['Learning', 'Better collaboration and facilities'],
                ].map(([title, body]) => (
                  <div key={title} className="p-5">
                    <p className="text-sm font-bold text-navy-900">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- cta */}
      <section className="bg-navy-800 py-14">
        <div className="page-shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl text-white sm:text-3xl">Ready to build something?</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Applications are open to every student in Grades 7–13. No previous experience needed.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/apply" size="lg">
              Apply to join <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink to="/contact" variant="outlineDark" size="lg">
              Ask a question
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
