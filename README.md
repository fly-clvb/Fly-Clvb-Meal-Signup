# Meal Sign-Up

A small web app that replaces the weekly meal sign-up spreadsheet.

## Ownership & handoff

This project is meant to outlive any one member. Current setup:

- **Code**: owned by the `fly-clvb` GitHub Organization (not a personal account) —
  https://github.com/fly-clvb/Fly-Clvb-Meal-Signup. The repo is **public** (required for free
  auto-deploy from an org — see below); there are no secrets in it, `.env` is gitignored.
- **Hosting**: deployed on Vercel's free Hobby plan, currently under one person's personal Vercel
  account (Vercel's free tier doesn't support shared team access — that requires a paid Pro plan).
- **Database**: a free Prisma Postgres instance, tied to that same Vercel account.

**When leadership changes:**

1. Add the next person to the `fly-clvb` GitHub organization (org Settings → People → Invite member)
   so they can edit the code.
2. For hosting: either (a) pay for Vercel Pro to get a real shared team, or (b) have the next person
   import `fly-clvb/Fly-Clvb-Meal-Signup` into their own free Vercel account and copy over the
   environment variables listed below (the site's URL will change unless you're on a custom domain).
3. Make sure the next person knows the current `STAFF_CODE` (shared staff passcode) and has an
   `isAdmin` member account of their own.

- Staff (or an admin member) create a username for each member. Members log in with that username
  and a shared temporary password, then immediately set their own password.
- Each meal has a signup deadline (default 8:30am the day of the meal, overridable per meal).
- Before the deadline, anyone can sign up or cancel freely.
- After the deadline, signups lock. A member who can't make it anymore can **release** their spot,
  which becomes claimable by anyone who missed the original signup window.
- Staff log in with a shared staff code to post the week's meals (title, menu description, date/time,
  deadline) and see the roster for ordering.
- Once a meal has happened, any member can rate it (0-5 stars), say whether they'd want it again
  (yes/indifferent/no), and leave an optional comment. Staff see the aggregated ratings and every
  comment per meal.

## Running locally

```bash
npm install
npx prisma db push   # creates/updates the local SQLite database
npm run dev
```

Open http://localhost:3000. Staff access is at `/staff`.

Configuration lives in `.env`:

- `DATABASE_URL` — defaults to a local SQLite file (`file:./dev.db`).
- `STAFF_CODE` — the shared passcode staff enter at `/staff` to manage meals and members. **Change this from the default before real use.**
- `SESSION_SECRET` — random string used to sign the staff session cookie. **Change this too.**
- `DEFAULT_PASSWORD` — the temporary password assigned to every new or reset member account. Members
  are required to change it on first login. **Change this from the default before real use.**
- `APP_URL` — the public base URL used to build links in emails (e.g. password reset links).
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `FROM_EMAIL` — optional. If any are unset,
  emails are logged to the server console instead of sent, so "forgot password" still works for local
  testing. Set all of them to actually send email (e.g. Gmail SMTP with an
  [app password](https://support.google.com/accounts/answer/185833), or any other SMTP provider).
- `CRON_SECRET` — shared secret the weekly reminder endpoint checks for. Required for that endpoint
  to do anything; see below.
- `GROUPME_BOT_ID` — optional. If unset, the open-spot GroupMe post is logged to the server console
  instead of sent. See "Open-spot notifications" below.

## Deploying

This is a standard Next.js app, so it deploys for free on [Vercel](https://vercel.com):

1. Push this project to a GitHub repo.
2. Import the repo on Vercel.
3. SQLite doesn't work on Vercel's serverless filesystem, so add a free Postgres database —
   easiest is Vercel's own Storage tab (Neon-backed Postgres) — and copy the connection string.
4. In `prisma/schema.prisma`, change the datasource provider from `sqlite` to `postgresql`.
5. Set the `DATABASE_URL`, `STAFF_CODE`, `SESSION_SECRET`, `DEFAULT_PASSWORD`, `APP_URL` (your real
   domain), and the `SMTP_*`/`FROM_EMAIL` variables in the Vercel project settings (use a long random
   value for `SESSION_SECRET`, e.g. `openssl rand -hex 32`). Without the SMTP variables set, "forgot
   password" emails will only show up in Vercel's function logs, not in anyone's inbox.
6. Run `npx prisma db push` once (locally, pointed at the production `DATABASE_URL`) to create the
   tables, then deploy.

## Data model

- **Member** — name, unique username, unique email, bcrypt password hash, `isAdmin` flag,
  `mustResetPassword` flag, `dietaryRestrictions` (list of tags, e.g. vegan/vegetarian/gluten-free).
- **PasswordResetToken** — a one-time, hashed, 1-hour-expiring token tied to a Member, created on a
  "forgot password" request and consumed by the reset-password page.
- **Meal** — title, description, serve time, signup deadline, optional list of **MealOption**s
  (e.g. "Meat" / "Fish").
- **MealOption** — a named choice belonging to a Meal.
- **Signup** — links a Member to a Meal, and optionally to a MealOption if the meal has any. `ACTIVE`
  means they're going. `OPEN` means a member released the spot after the deadline and it's available
  for anyone else to claim (for a meal with options, it's only claimable by someone picking the same
  option).
- **Review** — one per Member per Meal (editable). `rating` (0-5), `wouldSeeAgain`
  (`YES`/`INDIFFERENT`/`NO`), and an optional `comment`. Can only be submitted once the meal's
  `servedAt` has passed.

## Dietary restrictions

Each member can have one or more dietary restriction tags (vegan, vegetarian, pescatarian,
gluten-free, dairy-free, nut allergy, other).

- Set when a member is added, or edited any time via "Edit diet" next to their name in the
  "Members" section of `/staff` or `/admin/members`.
- Shown as small badges next to a member's name **only to staff / admin members** — in the "Add a
  member" form, the members list, and next to each signed-up member on the staff dashboard roster,
  so kitchen staff preparing/ordering food can see restrictions at a glance. Not shown to other
  regular members (the public `/api/meals` roster only includes a member's name unless the request
  is staff-authenticated).

## Meal options

Staff can give a meal multiple options (e.g. Wednesday Lunch's "Meat" / "Fish" choice) by entering a
comma-separated list when creating it. This is general-purpose and works on any meal, not just
Wednesdays — leave it blank for a normal meal with no choice.

- If a meal has options, members must pick one when signing up ("Sign up — Meat" / "Sign up — Fish"),
  and can only have one active signup per meal (picking an option doesn't let you double up).
- The staff dashboard shows a per-option count above the roster (e.g. `Meat: 2 · Fish: 1`), and each
  signed-up member's option appears next to their name.
- When someone releases their spot after the deadline, the released slot remembers which option it
  was for, so the open-spot listing (and the "Claim" button members see) is option-specific — e.g.
  "Claim Fish spot (1 available)" — rather than a generic open spot that could be claimed for the
  wrong option.

## Reviews

- Members rate past meals at `/history` ("Rate meals" in the header) — one review per meal,
  editable any time.
- Any member can review any past meal; it's not limited to people who signed up for it.
- Staff see the aggregate rating and every individual comment (with the reviewer's name) in the
  "Past meals & reviews" section of `/staff`. Review access is tied to the staff passcode, not the
  `isAdmin` member flag — account management and meal/review management are separate permissions.

## Member accounts

There's no public signup. Only staff (shared passcode at `/staff`) and members flagged `isAdmin`
can create accounts — a name, a username (3-30 characters, letters/numbers/`.`/`_`/`-`), and an email
(required, unique — used for account recovery). New accounts start with the shared
`DEFAULT_PASSWORD` and `mustResetPassword: true`, so the new member is forced to set their own
password the first time they log in.

- **Staff** manage members from the "Members" section of the `/staff` dashboard.
- **Admin members** (flagged by staff) get a "Members" link in the header pointing to
  `/admin/members` — the same management UI, reachable with their own login instead of the staff
  passcode.
- Either can promote/demote a member's admin flag, or reset a member's password back to
  `DEFAULT_PASSWORD` (sets `mustResetPassword: true` again) if they forget it.
- Any logged-in member can change their own password any time from the "change password" link in
  the header (`/account`).

## Forgot username / password

From the log-in page, "Forgot username?" and "Forgot password?" both just ask for the account's
email, and always show the same generic confirmation message — whether or not that email matches an
account — so the page can't be used to check who has an account.

- **Forgot username** emails the username straight away, if the email matches an account.
- **Forgot password** emails a one-time link (`/reset-password?token=...`) that expires in 1 hour or
  after first use, whichever comes first. Submitting a new password there logs the member in
  immediately and clears `mustResetPassword` — it counts as the member actively choosing their own
  password, same as the forced first-login flow.
- Without `SMTP_*` configured, the email body (including the reset link) is printed to the server
  console instead of sent — useful for local testing, not for real members.

## Weekly reminder email

Every Sunday at 12:00pm America/New_York, `/api/cron/weekly-reminder` emails every member a short
"sign up for this week's meals" prompt with a link to the site — but only if staff have actually
posted at least one meal for the next 7 days. During summer or other breaks with no meals posted,
it silently does nothing, so members aren't nagged for a week with no meals.

- Scheduled via Vercel's **Schedules** feature (`vercel.json`), not the older "Cron Jobs" — Schedules
  support real IANA timezones (so this correctly follows daylight saving), work on the free Hobby
  plan, and fire within about 15 minutes of the scheduled time on Hobby (exact-minute timing needs
  Pro).
- The endpoint only runs if the request's `Authorization: Bearer <CRON_SECRET>` header matches the
  `CRON_SECRET` environment variable — otherwise it returns 401. This stops randos on the internet
  from hitting the endpoint and spamming every member; only Vercel's scheduler (or someone who knows
  the secret) can trigger it.
- To test it manually: `curl https://<your-domain>/api/cron/weekly-reminder -H "Authorization: Bearer <CRON_SECRET>"`.
- To change the day/time, edit the `schedule` (cron expression) or `timezone` in `vercel.json` and
  redeploy.

## Open-spot notifications

When a member releases their spot after the deadline (see "Signups" above), every other member is
notified right away that a spot opened up, so someone can grab it before the meal.

- **Email**: every member except the one who released the spot gets an email naming the meal, its
  time, which option it was for (if the meal has options, e.g. "a Fish spot"), and a link to claim
  it. Uses the same `SMTP_*` configuration as the rest of the app — logged to the console instead of
  sent if unconfigured.
- **GroupMe**: the same message is also posted to a GroupMe group via a
  [GroupMe bot](https://dev.groupme.com/bots) — create a bot for your group on GroupMe's developer
  site, then set `GROUPME_BOT_ID` to its bot ID. If unset, the message is just logged to the console
  instead (same console-log-fallback pattern as email and the weekly reminder).
- Both channels are independent and optional — set up email only, GroupMe only, both, or neither.
- This fires only on an actual **release** (post-deadline). Canceling before the deadline just
  removes the sign-up silently, with no notification — there's no "spot" to announce yet since
  sign-ups are still open to everyone at that point.
