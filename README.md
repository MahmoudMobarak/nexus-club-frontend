# Nexus Club — The Westminster School, Dubai

**Think Beyond. Create What's Next.**

A complete, responsive web application for Nexus Club, the student-led innovation club for Grades 7–13. Public pages explain the club and take registrations. Signed-in members get settings and members-only events. Student leaders get a permission-gated workspace. Administrators and teacher advisors get a full admin page.

- React 18 + Vite + Tailwind CSS + Lucide icons
- Firebase Authentication (school Google / Microsoft SSO) + Cloud Firestore (v10 modular SDK)
- Static build, ready for Cloudflare Pages
- No custom passwords anywhere: school SSO only

---

## 1. Quick start

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://127.0.0.1:5173
```

### Demo mode (no Firebase needed)

With an empty `.env`, the app runs in **demo mode**: all data lives in your browser
(`localStorage`, key `nexus:data:v1`). Every page, form and permission check works, so
you can review and train without a Firebase project.

Open **Sign in** and choose one of the seeded accounts:

| Account | Role | What it shows |
| --- | --- | --- |
| `admin@demo.nexusclub` | Administrator | Every admin tool and permission |
| `advisor@demo.nexusclub` | Teacher advisor | Same access, school-oversight view |
| `leader@demo.nexusclub` | Student leader | Events, activities and rosters only |
| `member@demo.nexusclub` | Member | Members-only events and member settings |
| `applicant@demo.nexusclub` | Pending applicant | Can apply and join open events only |

Reset or reseed the demo data in **Member settings → Demo data → Reset sample data**.

A gold strip at the top of the site says **Preview mode** whenever Firebase is not configured.

---

## 2. Directory structure

```
.
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js          # custom navy / cyan / gold theme
├── postcss.config.js
├── firebase.json               # Firestore rules + optional hosting
├── firestore.rules             # production security rules
├── .env.example
├── public/
│   ├── _redirects              # SPA rewrite for Cloudflare Pages
│   └── favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx                 # routes
    ├── index.css               # base styles, cards, fields, hero effects
    ├── context/
    │   ├── AuthContext.jsx     # SSO, member record, role + permission helpers
    │   └── SiteSettingsContext.jsx  # public logo and favicon
    ├── lib/
    │   ├── firebase.js         # Firebase init (or demo fallback)
    │   ├── api.js              # one data layer for Firestore and demo mode
    │   ├── constants.js        # club facts, roles, permissions, options
    │   └── utils.js            # dates, validation, CSV, helpers
    ├── data/
    │   ├── content.js          # long-form copy for Home
    │   ├── aboutDefaults.js    # default text for every About page block
    │   └── seed.js             # sample events, members, awards, leader cards
    ├── hooks/
    │   └── useUpcomingEvents.js  # shared upcoming-events list
    ├── components/
    │   ├── AboutEditor.jsx     # admin editor for the About page text
    │   ├── RobotArt.jsx        # robot artwork, or the built-in drawing
    │   ├── PhotoUpload.jsx     # safeguarded photo upload dialog
    │   ├── PhotosPanel.jsx     # admin photo approval
    │   ├── BrandingPanel.jsx    # admin logo upload / link
    │   ├── ClubLogo.jsx        # uploaded logo or default mark
    │   ├── Layout.jsx          # navbar + footer + skip link
    │   ├── Navbar.jsx          # nav, user menu, settings gear, mobile drawer
    │   ├── Footer.jsx          # safeguarding notice, contacts
    │   ├── SignInModal.jsx     # Google / Microsoft SSO
    │   ├── ProtectedRoute.jsx  # /admin and /leader route guards
    │   ├── ui.jsx              # buttons, cards, fields, modal, tabs, hero
    │   └── panels.jsx          # admin/leader modules (shared)
    └── pages/
        ├── Home.jsx            ├── Leaders.jsx
        ├── About.jsx           ├── HallOfFame.jsx
        ├── Apply.jsx           ├── Contact.jsx
        ├── Events.jsx          ├── Settings.jsx
        ├── Activities.jsx      ├── Leader.jsx
        ├── NotFound.jsx        └── Admin.jsx
```

---

## 3. Design system

Defined in `tailwind.config.js`, so you can change it in one place.

| Token | Hex | Use |
| --- | --- | --- |
| `navy-900` | `#0A192F` | Hero, navbar, footer, dashboards |
| `navy-700` | `#112240` | Dark cards and panels |
| `navy-500` | `#1D3557` | Secondary slate navy |
| `accent-400` | `#38BDF8` | Buttons, active tabs, icons, focus |
| `accent-500` | `#0EA5E9` | Primary buttons, links on light |
| `gold` | `#F59E0B` | Hall of Fame, awards, featured callouts |
| `mist` | `#F8FAFC` | Light page background |
| `ink` | `#0F172A` | Body text on light surfaces |

Typography is **Plus Jakarta Sans** (headings and UI) with **Inter** as a fallback, loaded
from Google Fonts in `index.html`. Light reading surfaces use `#0F172A` text on white or
off-white for WCAG AA contrast. All inputs have visible focus rings, and motion respects
`prefers-reduced-motion`.

### Responsive behaviour

Checked at 320, 360, 768, 1024 and 1440 px wide.

- Navigation links collapse into a menu below 1024 px. The logo, avatar and apply button stay.
- Admin and leader tables become stacked cards on phones and stay tables from 768 px. Low-priority
  columns hide on tablets so nothing scrolls sideways.
- Admin tabs scroll on phones and wrap onto two rows from 640 px.
- Dialogs cap their height at the screen and scroll inside, so the buttons stay reachable.
- Form fields use 16 px text on phones, which stops iOS Safari from zooming the page.
- Long emails and titles truncate or wrap. No page scrolls sideways at any width.

---

## 4. Firebase setup

### 4.1 Create the project

1. Go to <https://console.firebase.google.com> → **Add project**.
2. Add a **Web app** (`</>` icon). Copy the config values into `.env`.
3. **Build → Authentication → Get started**.
4. Enable **Google** and **Microsoft** sign-in providers.
   - Google: add a support email.
   - Microsoft: create an app registration in Microsoft Entra ID (Azure AD), add the
     redirect URI shown in the Firebase console, then paste the client ID and secret.
5. **Build → Firestore Database → Create database** (production mode, region close to Dubai,
   for example `asia-south1` or `europe-west1`).
6. Add your site domains under **Authentication → Settings → Authorized domains**
   (`localhost`, `your-project.pages.dev`, and the school domain if used).

### 4.2 Environment variables

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

# Comma-separated school domains. Empty = no gate (local testing only).
VITE_ALLOWED_SCHOOL_DOMAIN=westminsterschool.ae

VITE_SAFEGUARDING_CONTACT=nexus@westminsterschool.ae
VITE_CLUB_EMAIL=nexus@westminsterschool.ae
```

Restart `npm run dev` after changing `.env`.

> **Important:** change the domain in two places so the browser and the database agree —
> `VITE_ALLOWED_SCHOOL_DOMAIN` and the `isSchoolAccount()` pattern in `firestore.rules`.

### 4.3 Deploy the rules

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # select your project
npm run deploy:rules
```

### 4.4 Create the first administrator

There is deliberately no public "make me admin" path.

1. Sign in to the site once with the school account that will manage the club.
2. In **Firestore → Data**, open the `members` collection.
3. Create a document whose **ID is the full email address** (for example
   `urwah.m@westminsterschool.ae`), with these fields:

```json
{
  "email": "urwah.m@westminsterschool.ae",
  "fullName": "Urwah Miraal",
  "grade": "13",
  "role": "admin",
  "status": "approved",
  "leadershipTitle": "Co-Founder & President",
  "schoolApprovedMedia": true,
  "accessPermissions": {
    "canManageEvents": true,
    "canManageNews": true,
    "canManageActivities": true,
    "canManageHallOfFame": true,
    "canViewRegistrations": true,
    "canReviewApplications": true
  },
  "notifications": { "events": true, "news": true, "programmes": true },
  "displayPreferences": { "showOnLeadersPage": false, "showPhoto": false },
  "createdAt": "2026-12-01T08:00:00.000Z"
}
```

Reload the site. The **Admin page** link appears in the user menu.

Repeat with `"role": "advisor"` for teacher coordinators. They get the same access and an
extra safeguarding view.

### 4.5 Seed the launch content

Sign in as an admin → **Admin → Overview → Load sample content**. This writes the sample
events, activities, Hall of Fame entries and leader cards from `src/data/seed.js` into
Firestore. Member and application sample records are **not** written, to keep real data clean.
Edit or delete every sample record before launch.

---

## 5. Data model

| Collection | Document id | Who can read | Who can write |
| --- | --- | --- | --- |
| `members/{email}` | school email | Self, admins, advisors | Self (name, grade, preferences) · staff (all fields) |
| `applications/{id}` | generated | Applicant, reviewers, staff | Signed-in applicant creates `pending` · reviewers decide |
| `events/{id}` | generated | Public (published only) | Admin, advisor, `canManageEvents` leader |
| `registrations/{eventId}__{email}` | deterministic | Staff, `canViewRegistrations`, the registrant | Public create (published, open event) |
| `news/{id}` | generated | Public when published | Admin, advisor, `canManageNews` |
| `activities/{id}` | generated | Public when published | Admin, advisor, `canManageActivities` |
| `hallOfFame/{id}` | generated | Public when published | Admin, advisor, `canManageHallOfFame` |
| `leaders/{id}` | generated | Public when published | Admin, advisor |
| `settings/branding` | fixed | Public | Admin, advisor |
| `pages/about` | fixed | Public | Admin, advisor |
| `photos/{id}` | generated | Public when `schoolApproved == true` | Approved members upload · staff approve |
| `contact_messages/{id}` | generated | Staff only | Public create · staff update |

Key fields:

```js
// events
{ title, summary, description, type, date, endDate, time, location,
  membersOnly, capacity, registrationCount, allowDuplicate, status }

// members
{ email, fullName, grade, role, status, leadershipTitle, accessPermissions,
  schoolApprovedMedia, notifications, displayPreferences }

// applications
{ fullName, email, grade, track, preferredRole, interests[], skills, motivation, status }
```

### Security highlights

- **No custom passwords.** Only Google and Microsoft OAuth. The app never stores a password.
- **Email domain gate** in the client (`VITE_ALLOWED_SCHOOL_DOMAIN`) and in
  `firestore.rules` (`isSchoolAccount()`).
- **Membership gate.** `members/{email}.status === 'approved'` unlocks members-only events.
  Non-members can still browse, apply and register for open events.
- **Route guards and rules together.** `/admin` checks `role === 'admin' || 'advisor'` in
  `ProtectedRoute`, and the same check runs in `firestore.rules`. `/leader` renders only the
  modules enabled in `accessPermissions`, and rules repeat each permission check.
- **Roster privacy.** Registration documents are readable only by staff, leaders with
  `canViewRegistrations`, or the person who signed up. Student emails are never rendered on
  public pages.
- **Duplicate sign-ups.** The registration document id is `<eventId>__<email>`, so a second
  sign-up for the same email cannot be created. The event counter increments in a transaction,
  and the rules allow only a single +1 increment up to capacity.
- **Media consent.** Public names and photographs are gated behind `schoolApprovedMedia`.
  Withholding the flag shows "Withheld — media consent pending" instead of a student name.
- **Photo approval.** About page uploads always start with `schoolApproved: false` and
  `status: 'pending'`. The client checks JPG/PNG/WebP and a 5 MB input limit, then shrinks the
  photo to a 300 KB JPEG data URL. `firestore.rules` repeats the type and size checks. Only an
  admin or advisor can set `schoolApproved: true`.

---

## 6. Pages

| Route | Access | What it does |
| --- | --- | --- |
| `/` | Public | Navy hero, tagline, mission, targets, pillars, upcoming events, activities, Hall of Fame |
| `/about` | Public | Hero with robot artwork, the "By the School Community" principle, an events scroll strip, done activities, a memories photo wall with upload, FAQ and closing call |
| `/apply` | Public page · form needs school sign-in | Full application form (Grades 7–13, track, leadership role, interests, skills, motivation) → `applications` with `pending`, plus a status guide |
| `/events` | Public | Filterable calendar, dual registration (open vs members-only), capacity, duplicate protection |
| `/activities` | Public | Filterable archive with outcomes and highlights |
| `/leaders` | Public | Presidents, teacher coordinators, heads and open positions, media-gated |
| `/hall-of-fame` | Public | Navy and gold awards, categories, media-gated recipients |
| `/contact` | Public | Three contact routes and a form → `contact_messages` |
| `/settings` | Signed in | Membership status, role, permissions, notifications, display preferences, sign out |
| `/leader` | Approved leader, admin or advisor | Only the enabled modules |
| `/admin` | Admin or advisor only | Overview, applications, members and permissions, events, registrations, content, inbox |
| `*` | Public | 404 page |

### Leader permissions

Each maps to one workspace module and one Firestore rule check:

`canManageEvents` · `canManageNews` · `canManageActivities` · `canManageHallOfFame` ·
`canViewRegistrations` · `canReviewApplications`

### Admin page modules

1. **Overview** — pending applications, approved members, active leaders, upcoming events,
   total registrations, unread messages, sample content loader.
2. **Applications** — filter, search, read the full submission, approve (creates or updates
   `members/{email}` with `status: 'approved'`) or reject.
3. **Members** — status (`approved` / `pending` / `suspended`), role (`member` / `leader` /
   `admin` / `advisor`), leadership title, media consent, and the six permission toggles.
4. **Events** — create, edit, publish/unpublish, set `membersOnly` and capacity, view attendee
   lists and export CSV.
5. **Registrations** — per-event roster and CSV export.
6. **Content** — news, past activities, Hall of Fame entries and public leader cards.
7. **About page** — six tabs: Hero, Hero art, Principle, Memories, FAQ and Closing. Edit every
   heading, paragraph, focus card, photo caption and question. Add, remove and reorder list
   items. The hero art image link accepts `/media/mascot.png`; leave it empty for the built-in
   drawing. Changes go live on save. Reset restores the original text.
8. **Page photos** — approve or reject photos uploaded from the About page. Approving is the only
   way a photo becomes public.
9. **Branding** — upload a logo file (max 150 KB) or paste an image link. The logo appears in the
   navbar, the footer and the browser tab. A reset button restores the default Nexus mark.
10. **Inbox** — contact messages with `new` / `read` / `resolved` states.

---

## 7. Deployment — Cloudflare Pages

### Option A: Git integration (recommended)

1. Push the repository to GitHub or GitLab.
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** 20 or later (set `NODE_VERSION=20` if asked)
4. **Environment variables** (Production *and* Preview): add every `VITE_*` value from `.env`.
5. Deploy, then add the `*.pages.dev` domain to **Firebase → Authentication → Authorized
   domains**.

`public/_redirects` already contains the SPA fallback:

```
/*  /index.html  200
```

### Option B: Direct upload

```bash
npm run build
npx wrangler pages deploy dist --project-name nexus-club
```

### After the first deploy

1. Check the header shows no "Preview mode" strip (it only appears when Firebase is missing).
2. Sign in with the admin school account and confirm `/admin` opens.
3. Sign in with a normal school account and confirm `/admin` is blocked and `/leader` explains
   why.
4. Open `/events` in a private window, register for an open event, then confirm the count went
   up and a second registration with the same email is refused.
5. Send a test message from `/contact` and confirm it appears in **Admin → Inbox**.

---

## 8. Maintenance notes

- **School year copy.** Dates, targets and phase text live in `src/data/content.js` and
  `src/data/seed.js`. Events and awards are edited from the admin page, not in code.
- **School domain.** Update `VITE_ALLOWED_SCHOOL_DOMAIN` and `isSchoolAccount()` in
  `firestore.rules` together, then redeploy the rules.
- **About page text.** Change it in **Admin → About page**. The saved copy lives in
  `pages/about`; if the document is missing, the page uses `src/data/aboutDefaults.js`.
- **Logo.** Change it in **Admin → Branding**. The value is stored in `settings/branding`, so no
  redeploy is needed. Small files are stored in the document as a data URL; larger images should
  be hosted elsewhere and linked. Do not use student photographs in the logo.
- **Contact addresses.** `VITE_CLUB_EMAIL` and `VITE_SAFEGUARDING_CONTACT` feed the footer
  and the contact page.
- **Images.** Leader cards use initials only. About page photos are uploaded with a consent tick,
  start unapproved, and need an admin or advisor to approve them in **Admin → Page photos**. Photos
  are stored as small JPEG data URLs in `photos`, so keep the 300 KB limit. Move to Firebase
  Storage if the club needs large photo sets.
- **Safeguarding.** The footer carries a permanent safeguarding notice and advisor contact.
  Student names and photographs are gated by `schoolApprovedMedia`. Do not remove these gates.
- **Exports.** Attendee CSV files contain personal data. Store them in school systems only and
  delete them after the event.

---

## 9. Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local dev server on `127.0.0.1:5173` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build on `127.0.0.1:4173` |
| `npm run deploy:rules` | Deploy `firestore.rules` with the Firebase CLI |

---

Nexus Club · The Westminster School, Dubai · Academic Year 2026–2027
*By the school community, for the school community.*
