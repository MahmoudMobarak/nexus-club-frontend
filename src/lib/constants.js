export const CLUB = {
  name: 'Nexus Club',
  school: 'The Westminster School, Dubai',
  tagline: "Think Beyond. Create What's Next.",
  principle: 'By the school community, for the school community.',
  grades: 'Grades 7–13',
  phase: 'Phase 1 · 2026–2027',
  academicYear: '2026–2027',
  location: 'Al Qusais, Dubai, United Arab Emirates',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=The+Westminster+School+Dubai+Al+Qusais',
}

export const CLUB_EMAIL = import.meta.env.VITE_CLUB_EMAIL || 'nexus@westminsterschool.ae'
export const SAFEGUARDING_CONTACT =
  import.meta.env.VITE_SAFEGUARDING_CONTACT || 'nexus@westminsterschool.ae'

/** Comma-separated list; empty means "no domain gate" (local testing only). */
export const ALLOWED_DOMAINS = (import.meta.env.VITE_ALLOWED_SCHOOL_DOMAIN || '')
  .split(',')
  .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
  .filter(Boolean)

export const GRADES = ['7', '8', '9', '10', '11', '12', '13']

export const TRACKS = [
  { value: 'general', label: 'General Member' },
  { value: 'leadership', label: 'Leadership Position' },
]

export const LEADERSHIP_ROLES = [
  'Vice President',
  'Moderator',
  'Head of Outreach & Media',
  'Head of Community & Partnerships',
  'Head of Digital & Tech',
  'Head of Events & Planning',
  'Head of Operations & Logistics',
  'Outreach & Media Coordinator',
  'Digital & Tech Specialist',
]

export const INTERESTS = [
  'Robotics',
  'Coding & software',
  'Artificial intelligence',
  'Design thinking',
  'Entrepreneurship',
  'Sustainability',
  'Media & photography',
  'Events & logistics',
  'Partnerships & outreach',
  'Competitions (WIL / FLL)',
]

export const MEMBER_STATUSES = ['approved', 'pending', 'suspended']
export const MEMBER_ROLES = ['member', 'leader', 'admin', 'advisor']

export const ROLE_LABELS = {
  member: 'Member',
  leader: 'Student leader',
  admin: 'Administrator',
  advisor: 'Teacher advisor',
}

export const PERMISSIONS = [
  {
    key: 'canManageEvents',
    label: 'Events',
    hint: 'Create and edit events, set capacity and registration mode.',
  },
  {
    key: 'canManageNews',
    label: 'News & announcements',
    hint: 'Post updates to the home page and the news feed.',
  },
  {
    key: 'canManageActivities',
    label: 'Past activities',
    hint: 'Log completed sessions in the "Things we have done" archive.',
  },
  {
    key: 'canManageHallOfFame',
    label: 'Hall of Fame',
    hint: 'Add awards, placements and featured projects.',
  },
  {
    key: 'canViewRegistrations',
    label: 'Registrations',
    hint: 'View attendee lists and export sign-up CSV files.',
  },
  {
    key: 'canReviewApplications',
    label: 'Applications',
    hint: 'Read, approve or reject membership applications.',
  },
]

export const EMPTY_PERMISSIONS = PERMISSIONS.reduce(
  (acc, p) => ({ ...acc, [p.key]: false }),
  {},
)

export const ALL_PERMISSIONS = PERMISSIONS.reduce(
  (acc, p) => ({ ...acc, [p.key]: true }),
  {},
)

export const EVENT_TYPES = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'programme', label: 'Programme' },
  { value: 'competition', label: 'Competition' },
  { value: 'club', label: 'Club event' },
  { value: 'showcase', label: 'Showcase' },
]

export const EVENT_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open to all' },
  { value: 'members', label: 'Members only' },
  { value: 'workshop', label: 'Workshops' },
  { value: 'competition', label: 'Competitions' },
]

export const PILLARS = [
  { value: 'skills', label: 'Innovation & Skills' },
  { value: 'competitions', label: 'Competitions' },
  { value: 'school', label: 'School Projects' },
  { value: 'milestone', label: 'Club Milestone' },
]

export const AWARD_CATEGORIES = [
  'Most Innovative Idea',
  'Best Problem-Solving Approach',
  'Best Team Collaboration',
  'Most Promising Project',
  'Most Improved Participant',
  'Competition Placement',
  'Notable Contribution',
]

export const CONTACT_TOPICS = [
  'General inquiry',
  'Partnership or guest speaker',
  'Safeguarding or support',
  'Membership and applications',
  'Media and press',
]

export const NAV_LINKS = [
  { to: '/', label: 'About' },
  { to: '/events', label: 'Events' },
  { to: '/activities', label: 'Activities' },
  { to: '/register', label: 'Membership Registration' },
  { to: '/leaders', label: 'Leaders' },
  { to: '/hall-of-fame', label: 'Hall of Fame' },
  { to: '/contact', label: 'Contact' },
]
