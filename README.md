# DevOps Ascend 2.0

[![Academy checks](https://github.com/Mokshit0909/devops-ascend/actions/workflows/ci.yml/badge.svg)](https://github.com/Mokshit0909/devops-ascend/actions/workflows/ci.yml)

Learn DevOps by building a reliability project over 90 days. Each morning pairs a hands-on lab with Python practice, a project task and an interview question.

![Daily learning dashboard](academy.png)

## Try the academy

Open **Today** to start a focus session. Check off each task, save a note and see what to prepare for tomorrow. Use **Learning path** to revisit a lab or jump ahead.


## Engineering overview

- **Next.js and TypeScript** serve a guest experience with local progress and backup export.
- **Supabase Auth and PostgreSQL** support synced accounts, opt-in rankings, weekly leagues and moderated project submissions.
- **GitHub Actions** runs curriculum checks, database permission tests, a production build and Chromium smoke tests on pushes and pull requests.

## Run locally

Use Node.js 24 and npm. In the project root run:

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000. Without Supabase configuration the app runs in guest mode. Local progress stays in the current browser. Profile lets you export it and import a backup into an account. Guest focus time does not transfer into ranked totals. Legacy 84-day exports can migrate checklist progress and daily notes. Older journal entries, answers and scores are not migrated. Keep the original backup.

## Enable accounts and shared features

1. Create a fresh project at https://supabase.com/dashboard on the free plan if available. In SQL Editor run supabase/setup.sql once. Keep the academy schema private. The public RPC exposes approved projects, opt-in rankings and instructor tips. It derives the user ID from the session. The SQL script assumes standard Supabase roles.
2. Enable email/password registration with email confirmation. Set the Site URL to your actual app URL and configure allowed redirects for local development if required. Check email delivery limits before inviting a class.
3. Copy .env.example to .env.local. Fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY from the project's Connect dialog. Use only the publishable key. Never put a secret or service-role key into client variables. Restart the dev server.
4. Register your own account, verify email and sign in. In Authentication > Users copy your own verified UUID. In SQL Editor replace the placeholder and execute:
```sql
insert into academy.admins(id) values ('YOUR-VERIFIED-USER-UUID');
```
5. Reload to reveal Admin. Publish lesson guidance, review repository submissions and hide public activity. To revoke access, remove the corresponding row from academy.admins. The UI never grants roles.
6. Verify with a second learner account. Confirm that notes remain private, only opted-in handles rank, and projects require approval. Recheck access after any database changes.

## Deploy to Vercel

Import the GitHub repo at https://vercel.com/new. Select Next.js, leave root at the repository root, and use Node 24. Keep the default build/output settings. Add both public environment variables to the target environment before building. Deploy, then set the actual URL in Supabase Auth. A deployment without these values starts in guest mode and needs a rebuild after configuring them. Verify public access in a signed-out browser. Use separate database projects for untrusted previews. Do not commit .env.local.

For a personal learning project use free tiers where eligible. Check current usage, registration email limits and hosting terms before inviting the public. No paid service is required to run the local guest version.

## How it works

- 90 structured lessons in app/course.json, including 12 weekly reviews and a six-day final release sprint. Edit the curriculum in Git and use Admin for live notes.
- Learners mark 7 tasks per day. Each task awards 20 XP and each complete day adds 60 XP. Project progress counts checked project tasks. Interview ratings are self-assessed.
- Focus is manually started. It pauses when the tab is hidden or idle for two minutes. Server-side time uses short heartbeat intervals. Missed heartbeats, network errors, closing a page or very short sessions can lose time. The weekly table resets Monday UTC and assigns time-based tiers. Rankings are informal and can be gamed. They do not certify skill or attendance.
- Registered progress syncs on edits and loads on login or refresh. Conflicting versions are rejected. Export a backup before switching devices. Public profile handles are display aliases, not verified identities. Project submissions disclose the alias, URL and summary after approval independently of leaderboard consent.
- The showcase and leaderboard are designed for small groups. Add pagination, abuse controls and appropriate monitoring before scaling. Admin moderation controls public visibility and does not suspend sign-in.

## Verification

npm test runs curriculum checks and an embedded Postgres integration test with mock auth roles. npm run build creates the Next production build. For the browser smoke test install Chromium with npx playwright install chromium, run npm start -- -H 127.0.0.1 -p 3146 and run node tests/browser.js in another terminal with a guest-mode build. The GitHub Actions workflow runs these checks on pushes and pull requests.
