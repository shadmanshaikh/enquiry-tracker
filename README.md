# Enquiry tracker

A public enquiry form, a login-protected admin page, and an AI step that tags each enquiry and drafts a reply.

**Live link:** https://enquiry-tracker-neon.vercel.app/ (admin at `/login`; login sent separately).

 On Vercel, set the variables from `.env.example`; `vercel-build` applies migrations.

## Run locally

Needs Node 22+, a [Neon](https://neon.tech) database and an [OpenRouter](https://openrouter.ai) API key.

    cp .env.example .env    # fill in the values
    npm install
    npm run db:migrate      # creates the table
    npm run dev             # form at /, admin at /admin
    npm test                # validation, AI output parsing, login and session

## Architecture and data model

Next.js 16 (App Router), Neon Postgres through Prisma, OpenRouter for the model.

1. `app/form.tsx` posts to the server action in `app/actions.ts`, which validates with Zod (`lib/enquiry.ts`) and saves the row.
2. After the response is sent, `after()` calls the model (`lib/ai.ts`) and adds the tag and draft.
3. `/login` sets a signed, HTTP-only session cookie (8 hours, `lib/auth.ts`). `proxy.ts` guards `/admin`.
4. `app/admin/page.tsx` lists enquiries, newest first, 5 per page, with tag tabs, live search and sort, all held in the URL.
5. Clicking a row opens the draft in an editable box. "Generate with AI" writes a new one through `app/admin/actions.ts`, which checks the session itself. Sending opens your own mail or SMS app.

`Hit` rows back the rate limits (20 enquiries per 10 minutes and 10 login attempts per 15 minutes, per IP). The main table, `Enquiry`: `id`, `name`, `contact`, `message`, `intent` (pricing, booking, complaint, other, or null), `draftReply` (or null), `createdAt`.

## Decisions and trade-offs

- **Save first, AI second.** A failed, slow or malformed AI response cannot lose an enquiry. The cost: a new row is untagged for a few seconds.
- **`after()` instead of a queue.** No extra service, but no retry. A failed row stays "not tagged" until someone generates a reply.
- **One account, signed cookie.** No users or sessions table. A single session cannot be revoked.
- **Plain `fetch` to OpenRouter.** One request does not justify an SDK. Model output is validated before it is stored.
- **The draft shows when a row is opened**, which keeps the list to one line per enquiry.
- **Nothing is sent by the app**, so there is no email or SMS service. Edits to a draft are not saved.
- **Search, filter, sort and paging run in the app server**, over all rows. Fine for hundreds, not for thousands.

## With more time

- Spam protection beyond the per-IP limit, such as a CAPTCHA and a spending cap on AI calls.
- A full Content-Security-Policy for scripts.
- Retry failed AI steps, and show "pending" and "failed" separately.
- Move search, filter, sort and paging into the database query.
- Save edited drafts.
- Real user accounts.

## Where the AI tools got it wrong

- The install pulled Prisma CLI 8 next to Prisma Client 7. Fixed by pinning the CLI to 7.
- The first admin page failed `next build`: the Next 16 template blocks per-request data outside `<Suspense>`. Fixed with `export const instant = false`.
- The form used `required`, so browser popups blocked the Zod messages for empty fields. Fixed with `noValidate`.
- The first rate limiter counted blocked attempts, so retrying extended the block. Fixed by deleting the blocked attempt's row.
- The draft box copied the saved draft into state once, so a draft that arrived later stayed hidden until a reload. Fixed by storing only the admin's edits in state.
- A rate limiter error stopped the enquiry being saved. Fixed by logging the error and saving anyway.
- Long multi-line messages were rejected, because forms send each newline as two characters. Fixed by normalising newlines before the length check.
- The first login used HTTP Basic auth, which has no real logout. Replaced with a login page and session cookie.

## Time spent

About 1 hour 15 minutes, building with Claude Code.
