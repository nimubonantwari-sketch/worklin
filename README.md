# WORKLIN

**WORK ANYTIME. EARN EVERY HOUR.**

WORKLIN is a bilingual (Kinyarwanda / English) work marketplace, starting in Rwanda and designed to expand across Africa. It connects job seekers with individuals, businesses, companies, and organizations.

## Current project status

This repository contains the current WORKLIN application implementation:
- Responsive bilingual landing page with English / Kinyarwanda switch
- Worker and employer registration, sign-in, sign-out, and session lookup API
- Employer-only job publishing API and public job search page
- Password hashing and signed HTTP-only session cookie
- Worker and employer profile editing (contact, location, skills, experience, availability, and related fields)
- Worker job applications and employer accept/reject review
- Work-session start/end tracking and employer approval/rejection of submitted hours
- Basic worker/employer dashboard with links to profiles, applications, and time records
- Sample opportunity cards and category filters
- Initial Next.js, TypeScript, React, and MongoDB dependencies
- MongoDB connection helper and database health endpoint
- Vercel-compatible Next.js structure

The job cards currently shown on the homepage are **demo content**, not live job listings. Worker/employer accounts and a basic sign-in dashboard are now implemented as an initial stage. Messaging, notifications, complaint reporting, admin moderation, user verification, job moderation, and payment-record tracking are implemented as initial workflows. Actual Mobile Money/bank transfer execution, detailed overtime and break rules, abuse protections, and production testing still need implementation. The current timesheet calculates simple hourly estimates for approved sessions; it does not transfer money.

## Main product requirements

### Workers
- Register and maintain a profile: contact details, country/location, education, skills, qualifications, experience, availability, and preferred job type.
- Find temporary, part-time, full-time, casual, skilled, unskilled, and online work.

### Employers
- Create an employer profile and post opportunities with role, description, required skills, number of workers, location, schedule, pay rate, duration, start date, and requirements.

### Work-time tracking
- Workers start and end shifts.
- Employers review and approve timesheets.
- Calculate earnings from approved hours and agreed rates; support breaks, overtime, daily/weekly/monthly records, and payment history.

### Admin and trust
- Verify users, moderate job posts, review reports and disputes, monitor payments, manage subscriptions and fees, and help prevent fraud.

### Payments
Plan for Mobile Money and bank transfers. Actual payment integration requires selecting supported providers, obtaining merchant/API credentials, and completing provider onboarding. Never store payment credentials in source code.

## Local development

Requirements: Node.js 20 or newer and npm.

1. Clone the repository:
   `git clone https://github.com/nimubonantwari-sketch/worklin.git`
2. Install dependencies:
   `npm install`
3. Copy `.env.example` to `.env.local` and set a valid MongoDB Atlas connection string:
   `MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/worklin?retryWrites=true&w=majority`\n   `AUTH_SECRET=<long-random-secret-at-least-32-characters>`
4. Start the development server:
   `npm run dev`
5. Open `http://localhost:3000`.

Database connectivity can be checked at `/api/health`. Do not expose this endpoint's server configuration or place real credentials in Git.

## Deploying to Vercel

1. Import `nimubonantwari-sketch/worklin` from GitHub into Vercel.
2. Add `MONGODB_URI` and `AUTH_SECRET` under Project Settings → Environment Variables for the environments you use. Generate a unique random `AUTH_SECRET` of at least 32 characters.
3. Deploy the project. Vercel detects Next.js automatically.
4. Confirm the homepage and `/api/health` after deployment.

## Security

- Keep real credentials in local environment files or the hosting provider's secret environment settings.
- Never commit `.env`, MongoDB passwords, payment keys, or access tokens.
- Authentication, role checks, password hashing, input validation, HTTP-only session cookies, same-origin checks on state-changing API routes, and baseline security response headers are implemented. Before production use, add rate limiting, audit logging, stronger abuse controls, and a full security review.

**WORKLIN — WORK ANYTIME. EARN EVERY HOUR.**


## Implemented routes (current increment)

- `/profile` — worker/employer profile editing
- `/applications` — worker application history and employer review
- `/time` — worker shift start/end and employer timesheet review\n- `/messages` — conversations linked to job applications\n- `/notifications` — user notification inbox\n- `/payments` — payment records and employer payment recording\n- `/admin` — admin verification, account suspension, job moderation, reports and payment-record review (admin role required)\n- `/report` — submit a complaint about a job, account or application
- `POST /api/applications`, `GET /api/applications`, `PATCH /api/applications/review`
- `GET /api/profile`, `PUT /api/profile`
- `GET /api/time-entries`, `POST /api/time-entries`, `PATCH /api/time-entries`, `PATCH /api/time-entries/approve`\n- `GET /api/messages`, `POST /api/messages`, `GET /api/notifications`, `PATCH /api/notifications`\n- `POST /api/reports`, `GET /api/payments`, `POST /api/payments`\n- Admin APIs: `GET /api/admin/overview`, `PATCH /api/admin/actions`, `PATCH /api/admin/payments`

## Remaining launch requirements

- Finish independent end-to-end testing of admin, messaging, notifications, reporting and payment-record workflows
- Add audit trails and robust anti-abuse protections, including rate limiting and CSRF/origin protections
- Add detailed earnings rules for breaks, overtime and pay periods
- Select Mobile Money and bank transfer providers, complete merchant onboarding and configure private provider API credentials
- Complete security review and deploy to Vercel with working MongoDB Atlas and AUTH_SECRET environment variables


## Payments limitation

WORKLIN currently records payment intent/status for approved hourly work and lets an administrator mark a transfer as paid or failed after checking it externally. **It does not initiate a real Mobile Money or bank transfer.** Real transfers require selecting a provider (for example, a supported Rwanda Mobile Money aggregator or bank), signing its merchant agreement, and configuring its private API credentials and webhook verification in the hosting environment.
