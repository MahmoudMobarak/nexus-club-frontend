import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Flag,
  Footprints,
  Handshake,
  HeartPulse,
  ImagePlus,
  Leaf,
  Lock,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react'
import { aboutDefaults } from '../data/aboutDefaults'
import { getPageContent, listContent, listPhotos } from '../lib/api'
import { CLUB } from '../lib/constants'
import { cn, eventTypeLabel, formatDate, sortByDateDesc } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import useUpcomingEvents from '../hooks/useUpcomingEvents'
import { Badge, Button, ButtonLink, SectionTitle } from '../components/ui'
import RobotArt from '../components/RobotArt'
import SignInModal from '../components/SignInModal'
import PhotoUpload, { PhotoSlotButton } from '../components/PhotoUpload'

const focusIcons = [Leaf, HeartPulse, Cpu, Building2, Footprints]
const extraIcons = [Trophy, Handshake, Briefcase, Flag]

/* ------------------------------------------------------------------ parts */

function HeroArt({ art }) {
  return (
    <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
      <div
        className="orb left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 bg-accent-500/25"
        aria-hidden="true"
      />
      <div className="orb left-1/3 top-1/4 h-40 w-40 bg-gold/10" aria-hidden="true" />
      <RobotArt
        src={art?.image}
        alt={art?.alt}
        className="float-slow relative w-full max-w-sm drop-shadow-[0_30px_60px_rgba(14,165,233,0.35)]"
      />
    </div>
  )
}

function PhotoTile({
  photo,
  caption,
  date,
  slot,
  slotLabel,
  onUpload,
  className = '',
  emptyLabel = 'Not added yet',
}) {
  const src = photo?.image || photo?.src
  return (
    <figure className={cn('group glass-liquid relative', className)}>
      {src ? (
        <img
          src={src}
          alt={photo?.caption || caption || ''}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div           className="flex h-full w-full flex-col items-center justify-center gap-2 p-5 text-center"
        >
          <ImagePlus className="h-6 w-6 text-accent-400/70" aria-hidden="true" />
          <p className="text-xs font-semibold text-slate-300">{emptyLabel}</p>
          <p className="text-[11px] text-slate-500">No photo yet</p>
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent"
        aria-hidden="true"
      />

      <div className="absolute right-2 top-2">
        <PhotoSlotButton
          tone="dark"
          label={src ? 'Replace' : 'Add photo'}
          onClick={() => onUpload(slot, slotLabel)}
        />
      </div>

      {(date || caption || photo?.caption) && (
        <figcaption className="absolute inset-x-0 bottom-0 p-3">
          {date && <span className="mono-label text-accent-300">{formatDate(date)}</span>}
          <p className="mt-1 text-xs leading-5 text-slate-200">{photo?.caption || caption}</p>
        </figcaption>
      )}
    </figure>
  )
}

/* ------------------------------------------------------------------- page */

export default function About() {
  const { isApproved } = useAuth()
  const [content, setContent] = useState(aboutDefaults)
  const [activities, setActivities] = useState([])
  const [photos, setPhotos] = useState([])
  const [upload, setUpload] = useState(null)
  const [signInOpen, setSignInOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const stripRef = useRef(null)
  const { events, loading: eventsLoading } = useUpcomingEvents({ limit: 8 })

  useEffect(() => {
    let alive = true
    getPageContent('about')
      .then((saved) => {
        if (!alive || !saved) return
        setContent({ ...aboutDefaults, ...saved })
      })
      .catch(() => {
        /* keep the default text if the read fails */
      })
    return () => {
      alive = false
    }
  }, [])

  const refreshPhotos = useCallback(() => {
    listPhotos()
      .then(setPhotos)
      .catch(() => {})
  }, [])

  useEffect(() => {
    let alive = true
    listContent('activities')
      .then((rows) => alive && setActivities(sortByDateDesc(rows).slice(0, 3)))
      .catch(() => {})
    refreshPhotos()
    return () => {
      alive = false
    }
  }, [refreshPhotos])

  const { hero, art, community, memories, faq, cta } = content

  // The newest approved photo wins if a slot was replaced.
  const photoMap = useMemo(() => {
    const map = {}
    ;[...photos]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .forEach((photo) => {
        if (photo.slot && !map[photo.slot]) map[photo.slot] = photo
      })
    return map
  }, [photos])

  const scrollStrip = (direction) => {
    stripRef.current?.scrollBy({ left: direction * 320, behavior: 'smooth' })
  }

  const [titleFirst, ...titleRest] = String(hero.title || '').split('. ')
  const titleSecond = titleRest.join('. ')

  return (
    <div className="about-glass-bg relative isolate overflow-hidden text-slate-200">
      {/* ---------------------------------------------------------- 1. hero */}
      <section className="relative overflow-hidden hero-glow">
        <div className="absolute inset-0 hero-grid" aria-hidden="true" />
        <div className="orb -left-24 top-0 h-64 w-64 bg-accent-500/25" aria-hidden="true" />
        <div className="orb -right-10 bottom-0 h-72 w-72 bg-gold/10" aria-hidden="true" />

        <div className="page-shell relative grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div className="animate-fade-up">
            <span className="chip border-accent-400/40 bg-accent-400/10 text-accent-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {hero.eyebrow} · {CLUB.grades}
            </span>

            <h1 className="mt-5 font-display text-[32px] leading-[1.08] text-white sm:text-5xl sm:leading-[1.05] lg:text-[54px]">
              {titleFirst}
              {titleSecond && (
                <>
                  .{' '}
                  <span className="inline-block max-w-full text-balance bg-gradient-to-r from-accent-300 via-accent-400 to-gold-300 bg-clip-text text-transparent">
                    {titleSecond}
                  </span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">{hero.subtitle}</p>
            <p className="mt-4 border-l-2 border-gold/70 pl-4 text-sm leading-6 text-slate-300">
              {hero.mission}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to="/apply" size="lg">
                Apply <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <Button variant="outlineDark" size="lg" onClick={() => setSignInOpen(true)}>
                Sign in
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Badge tone="cyanDark">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-400" /> {CLUB.phase}
              </Badge>
              <Badge tone="goldDark">{CLUB.academicYear}</Badge>
              <Badge tone="slateDark">School supervised</Badge>
            </div>
          </div>

          <HeroArt art={art} />
        </div>
      </section>

      {/* ------------------------------------------------------ 2. principle */}
      <section
        id="community"
        className="relative scroll-mt-20 overflow-hidden py-16 text-white sm:py-20"
      >
        <div className="page-shell glass-liquid relative p-6 sm:p-10">
          <p className="mono-label text-accent-400">01 / Our principle</p>
          <h2 className="mt-3 max-w-3xl text-2xl leading-tight text-white sm:text-[34px]">
            {community.title}
          </h2>
          <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-300">{community.lead}</p>
          {community.platform && (
            <p className="mt-3 max-w-3xl text-[15px] leading-7 text-slate-300">
              {community.platform}
            </p>
          )}

          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {community.focus.map((item, index) => {
              const Icon = focusIcons[index] || Sparkles
              return (
                <article
                  key={`${item.title}-${index}`}
                  className="glass-liquid glass-liquid-soft p-4 transition hover:border-accent-400/40"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/15">
                    <Icon className="h-4 w-4 text-accent-300" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm leading-5 text-white">{item.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-400">{item.body}</p>
                </article>
              )
            })}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {community.extras.map((item, index) => {
              const Icon = extraIcons[index] || Sparkles
              return (
                <div
                  key={`${item.title}-${index}`}
                  className="glass-liquid glass-liquid-soft flex items-start gap-3 p-3.5"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />
                  <div>
                    <p className="text-[13px] font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-400">{item.body}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- 3. events */}
      <section id="events" className="scroll-mt-20 py-16 sm:py-20">
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              tone="dark"
              eyebrow="02 / Calendar"
              title="Upcoming events"
              subtitle="Workshops, programmes and competitions for the 2026–2027 year. Swipe or use the arrows."
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll events left"
                className="rounded-full border border-white/15 bg-white/5 p-2 text-slate-200 backdrop-blur-md transition hover:border-accent-400 hover:text-accent-300"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll events right"
                className="rounded-full border border-white/15 bg-white/5 p-2 text-slate-200 backdrop-blur-md transition hover:border-accent-400 hover:text-accent-300"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/events"
                className="ml-1 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-300 hover:text-accent-200"
              >
                All events <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            ref={stripRef}
            className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0"
          >
            {eventsLoading && (
              <p className="py-6 text-sm text-slate-400">Loading the calendar…</p>
            )}
            {!eventsLoading && events.length === 0 && (
              <div className="glass-liquid glass-liquid-soft w-full p-6 text-center">
                <p className="text-sm font-semibold text-white">No events yet</p>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  The calendar is still being prepared. Upcoming events will be added here.
                </p>
              </div>
            )}
            {events.map((event) => (
              <article
                key={event.id}
                className="glass-liquid flex w-[78vw] max-w-[320px] shrink-0 snap-start flex-col p-5 transition hover:-translate-y-0.5 hover:border-accent-400/40"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="cyanDark">{eventTypeLabel(event.type)}</Badge>
                  <Badge tone={event.membersOnly ? 'goldDark' : 'slateDark'}>
                    {event.membersOnly ? (
                      <>
                        <Lock className="h-3 w-3" aria-hidden="true" /> Members only
                      </>
                    ) : (
                      'Open to all'
                    )}
                  </Badge>
                </div>
                <h3 className="mt-3 text-base leading-6 text-white">{event.title}</h3>
                <p className="mt-2 flex-1 line-clamp-2 text-sm leading-6 text-slate-300">
                  {event.summary}
                </p>
                <div className="mt-4 space-y-1 border-t border-white/10 pt-3 text-xs text-slate-400">
                  <p className="flex items-center gap-1.5 font-medium text-slate-200">
                    <CalendarDays className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
                    {formatDate(event.date)}
                  </p>
                  {event.location && <p>{event.location}</p>}
                </div>
                <Link
                  to="/events"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent-300 hover:text-accent-200"
                >
                  Details and sign-up
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>

          <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <CalendarDays className="h-4 w-4 text-accent-400" aria-hidden="true" />
            Registration happens on this website. Open events need your name, school email, Comp ID
            and grade.
          </p>
        </div>
      </section>

      {/* ----------------------------------------------------- 4. activities */}
      <section
        id="activities"
        className="scroll-mt-20 border-y border-white/5 py-16 sm:py-20"
      >
        <div className="page-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              tone="dark"
              eyebrow="03 / What we have done"
              title="Activities we have done"
              subtitle="Completed sessions, briefs and milestones. Each card shows the date, the work and the outcome."
            />
            <Link
              to="/activities"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-300 hover:text-accent-200"
            >
              Full archive <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="glass-liquid glass-liquid-soft mt-8 p-6 text-center">
              <p className="text-sm font-semibold text-white">No activities yet</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">
                This section is still to be filled. Each session will be added here when it is
                done.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {activities.map((activity) => {
                const slot = `activity-${activity.id}`
                const photo = photoMap[slot]
                return (
                  <article
                    key={activity.id}
                    className="glass-liquid group flex flex-col"
                  >
                    <div className="relative h-44 overflow-hidden bg-navy-950/60">
                      {photo ? (
                        <img
                          src={photo.image}
                          alt={photo.caption || activity.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_30%,rgba(56,189,248,0.18),transparent_70%)]">
                          <ImagePlus className="h-6 w-6 text-accent-400/70" aria-hidden="true" />
                          <p className="text-xs font-semibold text-slate-300">Photo spot open</p>
                          <p className="text-[11px] text-slate-500">School-approved photos only</p>
                        </div>
                      )}
                      <div className="absolute right-2 top-2">
                        <PhotoSlotButton
                          tone="dark"
                          label={photo ? 'Replace' : 'Add photo'}
                          onClick={() =>
                            setUpload({ slot, label: activity.title })
                          }
                        />
                      </div>
                      <span className="absolute left-3 top-3">
                        <Badge tone="cyanDark">
                          {formatDate(activity.date)}
                        </Badge>
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-base leading-6 text-white">{activity.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-slate-300">
                        {activity.summary}
                      </p>
                      {(activity.highlights || activity.outcomes?.[0]) && (
                        <p className="mt-3 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-xs leading-5 text-gold-300">
                          <Trophy
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-300"
                            aria-hidden="true"
                          />
                          {activity.highlights || activity.outcomes[0]}
                        </p>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}

        </div>
      </section>

      {/* ------------------------------------------------------ 5. memories */}
      <section
        id="memories"
        className="relative scroll-mt-20 overflow-hidden py-16 text-white sm:py-20"
      >
        <div className="absolute inset-0 hero-grid opacity-40" aria-hidden="true" />
        <div className="orb -right-20 top-10 h-64 w-64 bg-accent-500/20" aria-hidden="true" />

        <div className="page-shell relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle
              tone="dark"
              eyebrow="04 / Memories"
              title="Photos and moments"
              subtitle="Build sessions, showcases and small wins. Add a photo to an open spot, and the team reviews it before it appears."
            />
            <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-300">
              <Users className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
              Members and staff can add photos
            </span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...memories, { src: '', caption: '', date: '' }, { src: '', caption: '', date: '' }, { src: '', caption: '', date: '' }]
              .slice(0, 6)
              .map((memory, index) => {
                const slot = `memory-${index}`
                return (
                  <PhotoTile
                    key={slot}
                    photo={photoMap[slot] || memory}
                    caption={memory.caption}
                    date={memory.date}
                    slot={slot}
                    slotLabel="Memories"
                    onUpload={(nextSlot, label) => setUpload({ slot: nextSlot, label })}
                    className="aspect-[4/3]"
                    emptyLabel="Photo not added yet"
                  />
                )
              })}
          </div>

          {!isApproved && (
            <div className="mt-6 flex">
              <Button variant="outlineDark" size="sm" onClick={() => setSignInOpen(true)}>
                Sign in to upload
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- 6. FAQ */}
      <section id="faq" className="scroll-mt-20 py-16 sm:py-20">
        <div className="page-shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionTitle
              tone="dark"
              eyebrow="05 / Questions"
              title="Frequently asked questions"
              subtitle="Short answers for students, parents and staff. Ask us anything that is missing."
            />
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/contact">
                Contact us <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/apply" variant="outlineDark">
                Apply to join
              </ButtonLink>
              <a
                href="#faq-list"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-accent-300 underline decoration-accent-400/60 decoration-2 underline-offset-4 hover:text-accent-200"
              >
                Jump to the FAQ
              </a>
            </div>
          </div>

          <div id="faq-list" className="glass-liquid scroll-mt-24 divide-y divide-white/10">
            {faq.map((item, index) => {
              const open = openFaq === index
              return (
                <div key={`${item.question}-${index}`}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? -1 : index)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-white/5"
                    >
                      <span className="text-sm font-semibold text-white">{item.question}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-accent-400 transition',
                          open && 'rotate-180',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {open && (
                    <p className="px-4 pb-4 text-sm leading-6 text-slate-300">{item.answer}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- 6b. closing CTA */}
      <section className="relative overflow-hidden py-14 text-white sm:py-16">
        <div className="absolute inset-0 hero-grid opacity-50" aria-hidden="true" />
        <div className="orb left-1/2 top-0 h-64 w-64 -translate-x-1/2 bg-accent-500/25" aria-hidden="true" />
        <div className="page-shell glass-liquid relative flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-2xl text-white sm:text-3xl">{cta.title}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">{cta.body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/apply" size="lg">
              Apply <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/contact" variant="outlineDark" size="lg">
              Contact us
            </ButtonLink>
          </div>
        </div>
      </section>

      <PhotoUpload
        open={Boolean(upload)}
        slot={upload?.slot}
        slotLabel={upload?.label}
        onClose={() => setUpload(null)}
        onUploaded={refreshPhotos}
      />
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
    </div>
  )
}
