# Nexus Club — The Westminster School, Dubai

**Think Beyond. Create What's Next.**

Nexus Club is the student-led innovation community at The Westminster School, Dubai, for
Grades 7–13. This repository holds the club website: a public site, a membership
registration form, an event sign-up system, a leader workspace and an admin page.

- Live site: <https://mahmoudmobarak.github.io/nexus-club-frontend/>
- Repository: <https://github.com/MahmoudMobarak/nexus-club-frontend>

---

## 1. What the site does

| Area | What it does |
| --- | --- |
| Public pages | Explain the club, show events, activities, leaders, awards and contact details |
| Membership registration | A long form that saves a request for review |
| Event sign-up | Open events take name, school email, Comp ID and grade; members-only events need an approved member |
| Sign-in | Microsoft sign-in for school accounts, username and password for other accounts |
| Leader workspace | Tools that student leaders can open only with permission |
| Admin page | Full control: requests, members, events, rosters, content, About page text, photos, logo, inbox |

The site starts with **no sample events, activities, photos or awards**. Each empty section
shows a short "not added yet" message until the team adds real content.

---

## 2. Technology

| Piece | Version | Why |
| --- | --- | --- |
| React | 18 | User interface |
| Vite | 5 | Dev server and build |
| Tailwind CSS | 3 | Styling and the design tokens |
| React Router | 6 | Page routes |
| Firebase | 10 | Sign-in (Authentication) and database (Firestore) |
| Lucide React | 0.454 | Icons |

There is no backend server. The browser talks to Firebase directly, and `firestore.rules`
decides who may read or write each collection.

---

## 3. Quick start

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://127.0.0.1:5173
```

You do not need Firebase to look at the site. With an empty `.env`, the app runs in
**preview mode** (also called demo mode). All data then lives in your browser.

### Preview mode

- Data is kept in `localStorage` under the key `nexus:data:v2`.
- A gold strip at the top says "Preview mode · sample data · connect Firebase to go live".
- Press **Sign in** on any page, then use the small link **"Sign in using a username and
  password"**. Type one of the usernames below and any password of 4 characters or more.

| Username | Role | What you can see |
| --- | --- | --- |
| `admin` | Administrator | Every admin tool |
| `advisor` | Teacher advisor | Same access, with school oversight |
| `leader` | Student leader | Events, activities, rosters, content (per permissions) |
| `member` | Member | Members-only events |
| `applicant` | Pending applicant | Open events only |

The full email also works, for example `admin@demo.nexusclub`.

---

## 4. Design

The whole site uses one theme: **deep navy blue with liquid glass panels**.

| Token | Hex | Use |
| --- | --- | --- |
| `navy-950` | `#071122` | Page top |
| `navy-900` | `#0A192F` | Main navy, navbar, footer |
| `navy-800` | `#112240` | Dark cards |
| `navy-500` | `#1D3557` | Secondary navy |
| `accent-400` | `#38BDF8` | Cyan: buttons, links, focus rings |
| `accent-500` | `#0EA5E9` | Cyan, darker |
| `gold` | `#F59E0B` | Awards and featured callouts |

- The page background is a navy gradient with soft cyan glows. It is set once in
  `src/index.css` on the `.app-glass` class, which wraps every page in `Layout.jsx`.
- Light cards, tables and form fields turn into glass automatically: blurred, see-through
  panels with a soft light edge. Text switches to white and light grey. You do not need to
  restyle a new page by hand.
- Headings use **Plus Jakarta Sans**. Body text uses **Inter**.
- Colours meet WCAG AA contrast. All inputs show a focus ring. Motion respects
  `prefers-reduced-motion`.

---

## 5. Pages and routes

| Route | Who can open it | What is there |
| --- | --- | --- |
| `/` | Everyone | About page (the main page) |
| `/about` | Everyone | The same About page |
| `/register` | Everyone | Membership registration form |
| `/apply` | Everyone | Sends you to `/register` |
| `/events` | Everyone | Event list, filters, search, sign-up |
| `/activities` | Everyone | Archive of past activities |
| `/leaders` | Everyone | Club leaders and open positions |
| `/hall-of-fame` | Everyone | Awards and competition results |
| `/contact` | Everyone | Contact details and message form |
| `/leader` | Approved leader, admin or advisor | Leader workspace |
| `/admin` | Admin or advisor only | Admin page |
| `/settings` | Nobody | Sends you to `/` (the page is closed) |
| anything else | Everyone | "Page not found" page |

The top menu is: About · Events · Activities · Membership Registration · Leaders ·
Hall of Fame · Contact.

**Member settings** in the user menu does not open a page. It shows a small pop-up that
says "You need to be a member", with **Register** and **Sign in** buttons. Members-only
events show the same kind of message.

---

## 6. Sign-in and accounts

Press **Sign in**. The pop-up has two ways in:

1. **Sign in with Microsoft** — for school accounts. This needs Firebase.
2. **Sign in using a username and password** — small link under the Microsoft button.

How the app chooses:

- If the input looks like a school email, the app tells you to use Microsoft instead.
- In preview mode, the username must be one of the five demo accounts. The password can be
  any 4 or more characters. No real password is checked.
- With Firebase connected, a non-school email uses Firebase email and password sign-in if
  that account exists.

### Roles

| Role | Meaning |
| --- | --- |
| `member` | Approved club member |
| `leader` | Student leader with selected permissions |
| `admin` | Full access |
| `advisor` | Teacher advisor, full access with school oversight |

### Permissions for leaders

Each permission opens one leader workspace module and one database rule:

`canManageEvents` · `canManageNews` · `canManageActivities` · `canManageHallOfFame` ·
`canViewRegistrations` · `canReviewApplications`

An admin or advisor already has every permission.

---

## 7. The forms

### 7.1 Membership registration (`/register`)

A long form in this order:

1. **Club rules** — read them first. The member rules and the leader rules open in small
   panels.
2. **Your details** — full name, current class, **Comp ID**, grade, **school email**,
   parent phone number, your phone number.
3. **About you** — the areas you like, why you want to join, a school problem you want to
   solve.
4. **Proof of interest** (optional) — links to your work, a short note, or one image.
5. **Leadership** — a yes/no question. If you answer yes, the form asks for the position,
   your plan, your experience, the hours you can give, proof and a reference, and you must
   agree to the leader rules.
6. **Agreement** — you must tick the member rules box. The form will not send without it.

The form saves to the `membershipRequests` collection with `status: 'pending'`. An admin or
advisor reads it in **Admin → Registration forms** and marks it reviewed.

Validation: the school email must end in the allowed school domain, and every required
field is checked before sending. A 5 MB photo limit applies, and the photo is shrunk in the
browser.

### 7.2 Event sign-up (`/events`)

Press **Register** on an event. The form asks for:

- Full name
- School email (checked against the school domain)
- **Comp ID** (required)
- Grade
- Notes for the organisers (optional)

Each sign-up is saved as one `registrations` document. Its id is
`<eventId>__<email>`, so the database itself refuses a second sign-up with the same email.
The event counter goes up by one inside a transaction and stops at the capacity.

If the event is **members only** and you are not an approved member, the form shows
"You need to be a member" with **Register** and **Sign in** buttons.

The admin roster and the CSV export both include the Comp ID column.

### 7.3 Contact form (`/contact`)

Name, email, topic and message. It saves to `contact_messages` with `status: 'new'` and
appears in **Admin → Inbox**.

### 7.4 Photos on the About page

An approved member can add a photo to an empty photo slot. The browser checks the file type
(JPG, PNG or WebP) and the size, then makes a small JPEG. Every upload starts with
`schoolApproved: false` and `status: 'pending'`. Only an admin or advisor can approve it in
**Admin → Page photos**. Nothing is public before that.

---

## 8. Data in Firebase (Firestore)

| Collection or document | What it holds | Who can read | Who can write |
| --- | --- | --- | --- |
| `members/{email}` | Name, grade, role, status, permissions, notification choices | The member, staff | The member (some fields), staff (all) |
| `membershipRequests/{id}` | The registration form above | Staff and reviewers | Public create only, as `pending` |
| `applications/{id}` | Old application records | Applicant, reviewers | Reviewer |
| `events/{id}` | Title, date, place, capacity, members-only flag, counter | Everyone when published | Staff and permitted leaders |
| `registrations/{eventId}__{email}` | Name, email, Comp ID, grade, notes | Staff, the person who signed up | Public create for an open event |
| `news/{id}` | Announcements | Everyone when published | Staff and permitted leaders |
| `activities/{id}` | Past activities | Everyone when published | Staff and permitted leaders |
| `hallOfFame/{id}` | Awards and results | Everyone when published | Staff and permitted leaders |
| `leaders/{id}` | Public leader cards (no emails) | Everyone when published | Admin |
| `photos/{id}` | Approved and pending photos | Public only when approved | Approved members upload, staff review |
| `settings/branding` | The club logo | Everyone | Admin |
| `pages/about` | The About page text | Everyone | Admin |
| `contact_messages/{id}` | Messages from the contact form | Staff | Public create, staff update |

### What the rules protect

- **No passwords are stored by the app.** School accounts use Microsoft sign-in.
- **School domain gate.** The client checks `VITE_ALLOWED_SCHOOL_DOMAIN`. The rules check
  the same domain in `isSchoolAccount()`. Change both together.
- **Membership gate.** Only `status == 'approved'` unlocks members-only events.
- **Roster privacy.** Student emails are readable only by staff, or by the student who
  signed up. They never appear on public pages.
- **Media consent.** A student name or photo shows only with `schoolApprovedMedia`.
- **Photo approval.** The rules repeat the file type and size checks. A photo needs staff
  approval before it is public.
- **Default deny.** Anything not listed above is closed.

---

## 9. Admin page

Open `/admin` as an admin or advisor. Tabs:

| Tab | What it does |
| --- | --- |
| Overview | Counts: pending requests, members, leaders, upcoming events, sign-ups, unread messages |
| Applications | Old application records: read, approve or reject |
| Registration forms | The new membership form: read each answer, mark reviewed |
| Members | Change role, status, leadership title, media consent and the six permissions |
| Events | Create, edit, publish, set capacity and members-only, see attendees |
| Registrations | Roster for one event, with CSV export (includes Comp ID) |
| Content | News, Activities, Hall of Fame and public leader cards |
| About page | Edit every heading, paragraph, card, FAQ answer and the closing text |
| Page photos | Approve or reject photos sent from the About page |
| Branding | Upload a logo (max 150 KB) or paste a link. The logo shows in the menu, footer and browser tab |
| Inbox | Contact messages: new, read, resolved |

Sample content is not loaded by default. If you want the old sample events and awards for a
test, the Overview tab has a loader; do not use it on the live site.

---

## 10. Leader workspace (`/leader`)

A student leader sees only the modules their permissions allow:

Overview · Events · Registrations · News · Activities · Hall of Fame · Applications

There is no admin access from this page, and the database rules repeat each check.

---

## 11. Environment variables

Copy `.env.example` to `.env`. Only names that start with `VITE_` reach the browser.

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_ALLOWED_SCHOOL_DOMAIN=westminsterschool.ae
VITE_SAFEGUARDING_CONTACT=nexus@westminsterschool.ae
VITE_CLUB_EMAIL=nexus@westminsterschool.ae
```

Restart `npm run dev` after you change `.env`. Never commit `.env`.

---

## 12. Connect Firebase

1. Go to <https://console.firebase.google.com> and create a project.
2. Add a **Web app** (`</>`). Copy the values into `.env`.
3. **Build → Authentication → Get started** and enable **Microsoft**.
   - Make an app registration in Microsoft Entra ID (Azure AD).
   - Add the redirect address that the Firebase console shows.
   - Paste the client ID and secret into Firebase.
4. **Build → Firestore Database → Create database**. Pick production mode and a region
   near Dubai, for example `europe-west1`.
5. Add your site domains in **Authentication → Settings → Authorized domains**:
   `localhost` and `mahmoudmobarak.github.io`.
6. Deploy the rules:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
npm run deploy:rules
```

7. Create the first admin by hand. Sign in once, then in **Firestore → Data → members**
   create a document whose **id is the full school email**, for example
   `urwah.m@westminsterschool.ae`:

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

Reload the site. The **Admin page** link appears in the user menu. Use `"role": "advisor"`
for a teacher coordinator.

---

## 13. Deploy

### GitHub Pages (current setup)

`.github/workflows/deploy.yml` builds the site and publishes `dist` on every push to `main`.
The workflow also copies `index.html` to `404.html`, so a deep link such as `/events` still
loads the app.

Because the site is a project site under `mahmoudmobarak.github.io`, the app is served from
`/nexus-club-frontend/`. Two places hold that path:

- `vite.config.js` → `base: '/nexus-club-frontend/'`
- `src/App.jsx` → `basename={import.meta.env.BASE_URL}`

If you rename the repository, change the `base` value and push again. Image paths follow the
same base, so the robot and the favicon keep working.

### Other hosts

- **Netlify or Cloudflare Pages:** build command `npm run build`, output folder `dist`.
  `public/_redirects` already sends every path to `index.html`.
- **Firebase Hosting:** `firebase.json` is ready. Set `"public": "dist"` and run
  `firebase deploy --only hosting`.

---

## 14. Project structure

```
.
├── index.html
├── package.json
├── vite.config.js              # base path for GitHub Pages
├── tailwind.config.js          # navy / cyan / gold tokens
├── firebase.json               # Firestore rules + hosting
├── firestore.rules             # all security rules
├── .env.example
├── .github/workflows/deploy.yml
├── public/
│   ├── favicon.svg
│   ├── _redirects
│   └── media/mascot.png        # the club robot
└── src/
    ├── main.jsx                # app start
    ├── App.jsx                 # routes
    ├── index.css               # theme, glass panels, base styles
    ├── context/
    │   ├── AuthContext.jsx     # sign-in, member record, role helpers
    │   └── SiteSettingsContext.jsx
    ├── lib/
    │   ├── firebase.js         # Firebase start, or preview mode
    │   ├── api.js              # one data layer for Firestore and preview
    │   ├── constants.js        # club facts, roles, permissions, options
    │   └── utils.js            # dates, validation, photo tools, CSV
    ├── data/
    │   ├── aboutDefaults.js    # default About page text
    │   ├── content.js          # longer copy
    │   └── seed.js             # empty content lists + demo accounts
    ├── hooks/useUpcomingEvents.js
    ├── components/
    │   ├── Layout.jsx          # the glass page shell
    │   ├── Navbar.jsx          # menu, user menu, mobile drawer
    │   ├── Footer.jsx
    │   ├── MemberGate.jsx      # "You need to be a member" pop-up
    │   ├── SignInModal.jsx
    │   ├── ProtectedRoute.jsx
    │   ├── ClubLogo.jsx
    │   ├── RobotArt.jsx        # robot image or built-in drawing
    │   ├── PhotoUpload.jsx
    │   ├── AboutEditor.jsx
    │   ├── BrandingPanel.jsx
    │   ├── PhotosPanel.jsx
    │   ├── RequestsPanel.jsx   # admin: registration forms
    │   ├── panels.jsx          # admin and leader modules
    │   └── ui.jsx              # buttons, cards, fields, modal, tabs
    └── pages/
        ├── About.jsx           ├── Leaders.jsx
        ├── Register.jsx        ├── HallOfFame.jsx
        ├── Events.jsx          ├── Contact.jsx
        ├── Activities.jsx      ├── Leader.jsx
        ├── Admin.jsx           ├── NotFound.jsx
        ├── Apply.jsx           # not routed any more
        └── Settings.jsx        # not routed any more
```

---

## 15. Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local site on `127.0.0.1:5173` |
| `npm run build` | Make the production build in `dist/` |
| `npm run preview` | Look at the production build on `127.0.0.1:4173` |
| `npm run deploy:rules` | Send `firestore.rules` to Firebase |

There is no automated test suite.

---

## 16. Things to know

- **Firebase is not connected yet.** The live site runs in preview mode, so sign-in and the
  database are simulated in your browser. Add the `.env` values to make it real.
- **Preview data is per browser.** Another device starts fresh. To clear it, remove the
  `nexus:data:v2` key in the browser storage, or use the demo-data reset in the app.
- **The old pages `Apply.jsx` and `Settings.jsx` are not linked.** `/apply` goes to
  `/register`, and `/settings` goes to `/`. The files stay for reference.
- **Do not remove the consent and approval checks.** They protect students.
- **CSV files hold personal data.** Keep attendee lists in school systems, and delete them
  after the event.
- **School domain.** If the school domain changes, update `VITE_ALLOWED_SCHOOL_DOMAIN` and
  `isSchoolAccount()` in `firestore.rules`, then deploy the rules again.

---

Nexus Club · The Westminster School, Dubai · Academic Year 2026–2027
*By the school community, for the school community.*
