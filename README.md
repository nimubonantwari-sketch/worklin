# WORKLIN

**WORK ANYTIME. EARN EVERY HOUR.**

WORKLIN is a bilingual (Kinyarwanda / English) job marketplace starting in Rwanda and designed to expand across Africa. It connects workers with individuals, businesses, companies and organizations.

## Implemented in this repository

- Responsive landing page with English / Kinyarwanda switch.
- Worker and employer registration, sign-in, sign-out and session lookup.
- Password hashing, signed HTTP-only sessions, role checks and suspended-account checks.
- Worker profiles: contact details, age, gender, education, skills, qualifications, experience, preferred job types, availability, accommodation and payout preferences.
- Employer profiles: organization name/type, website, registration number, contact details and location.
- Job publishing with category, description, skills/qualifications, job type, openings, location, rate, pay period, start date, working days, daily hours and duration.
- Public job search, applications, employer accept/reject workflow and application-linked conversations.
- Notifications for applications, messages, timesheet reviews and payment status.
- Worker shift start/end records; only workers with accepted applications can start shifts.
- Employer timesheet approval/rejection and simple hourly earnings calculation.
- Complaint/report submission and admin moderation.
- Admin account verification/suspension, job status moderation, featured job ads, report handling and payment-record review.
- Payment records for approved hourly timesheets.

Homepage sample opportunity cards are **demo content**, not live vacancies. Live job listings come from employer posts in MongoDB.

## Routes

- `/` — landing page
- `/register`, `/login` — account access
- `/dashboard` — worker, employer or administrator dashboard
- `/profile` — profile editing
- `/jobs`, `/jobs/new` — browse and publish jobs
- `/applications` — application history and employer decisions
- `/messages` — conversations for applications
- `/notifications` — notification inbox
- `/time` — shift recording and timesheet review
- `/payments` — payment record history and employer payment records
- `/report` — submit a complaint
- `/admin` — admin console (admin role only)

## API overview

- Authentication: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`
- Jobs: `GET/POST /api/jobs`
- Profiles: `GET/PUT /api/profile`
- Applications: `GET/POST /api/applications`, `PATCH /api/applications/review`
- Messaging: `GET/POST /api/messages`
- Notifications: `GET/PATCH /api/notifications`
- Timesheets: `GET/POST/PATCH /api/time-entries`, `PATCH /api/time-entries/approve`
- Reports: `POST /api/reports`
- Payments: `GET/POST /api/payments`
- Admin: `GET /api/admin/overview`, `PATCH /api/admin/actions`, `PATCH /api/admin/payments`
- Health: `GET /api/health`

## Local development

Requirements: Node.js 20+ and npm.

1. Clone the repository:
   `git clone https://github.com/nimubonantwari-sketch/worklin.git`
2. Install packages:
   `npm install`
3. Copy `.env.example` to `.env.local`.
4. Set these private environment variables in `.env.local`:
   - `MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/worklin?retryWrites=true&w=majority`
   - `AUTH_SECRET=<unique-random-secret-at-least-32-characters>`
5. Start the app with `npm run dev` and open `http://localhost:3000`.

Never commit `.env.local`, database passwords, payment API keys or access tokens.

## Administrator account

Public registration does not allow creating administrator accounts. Register a normal account first. Then, using a trusted MongoDB Atlas admin session, promote only the chosen account:

`db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })`

Replace the example email with the exact email used to register the administrator. Sign out and sign in again after the role change. Keep database credentials private.

## Deploying to Vercel

1. Import `nimubonantwari-sketch/worklin` from GitHub into Vercel.
2. Add `MONGODB_URI` and `AUTH_SECRET` under Vercel Project Settings → Environment Variables.
3. Deploy and verify the home page and `/api/health`.

A Vercel connection is needed to deploy from the connected hosting account. No production deployment has been confirmed yet.

## Payments — important limitation

WORKLIN currently records an employer's payment action for approved hourly work. It does **not** automatically move money. The administrator may mark a payment record as paid only after checking the transfer outside WORKLIN.

MTN Rwanda's MoMo developer platform documents both collections and disbursement/transfer APIs, including a go-live onboarding process. Real integration requires a merchant account, product subscription, API credentials, callback setup and production approval. Bank transfers likewise require an agreed bank/provider API and credentials. Keep all credentials in Vercel environment variables, never in GitHub.

## Remaining before public launch

- Connect the Vercel account and configure production environment variables.
- Complete successful CI/build and end-to-end tests. GitHub Actions checks have been queued; a successful run has not yet been confirmed.
- Choose and onboard the Mobile Money and bank-transfer providers, then implement and test real transfers and signed webhooks.
- Add detailed break/overtime and non-hourly pay rules.
- Add rate limiting, audit logs, stronger anti-abuse measures and a full security review.
- Add premium employer subscriptions and paid listing billing if those revenue options are required at launch.

## Security baseline

The app uses password hashing, signed HTTP-only cookies, role checks, input validation, same-origin checks on state-changing API routes and baseline security response headers. These are an initial baseline, not a substitute for a production security review.

**WORKLIN — WORK ANYTIME. EARN EVERY HOUR.**
