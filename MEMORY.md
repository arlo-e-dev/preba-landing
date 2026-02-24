# MEMORY.md - Long-Term Memory

_Curated knowledge worth keeping. Updated periodically from daily notes._

## Eddie

- Born 1982
- Building an audiology calibration/repairs/sales business (field service, plans to expand)
- Prefers direct communication, no formalities
- Timezone: America/Los_Angeles

## Setup History

### 2026-02-04: Fresh Start
- Reinstalled OpenClaw to fix browser extension issues
- Had sessions via Slack (#arlo-e) testing browser and email
- Email at Arlo.E.Dev@gmail.com — app password exists for SMTP
- Browser extension wasn't properly connecting for Gmail (couldn't see Sent/Drafts)
- Backups exist at `~/openclaw-backup-20260204-*`

## Accounts & Credentials

- **Email:** Arlo.E.Dev@gmail.com
  - **Gmail App Password:** `gttsasfmhoegupoy` (no spaces: gtts asfm hoeg upoy)
  - **SMTP Setup:** ✅ Working via Python script (`workspace/send_test_email.py`)
  - **Config:** himalaya config created at `~/.config/himalaya/config.toml`
- **GitHub:** arlo-e-dev (password: ArloDevSecure2026!)
  - **Auth method:** `gh` CLI with device auth token (keyring), scopes: gist, read:org, repo
  - **Git push works** via `gh auth setup-git` HTTPS credential helper
  - **SSH key:** `~/.ssh/id_ed25519` (not added to GitHub yet, not needed since gh works)
  - **Workspace Backup Repo:** https://github.com/arlo-e-dev/arlo-workspace (private)
    - Eddie added as collaborator
    - Auto-backups: 10 AM & 6 PM PST daily via cron
    - Script: `/home/arlo/.openclaw/workspace/backup.sh`
- **Eddie's email:** Eddie@eddiejorden.tech (for testing)
- **Eddie's GitHub:** EddieJorden

## Projects

### LoopBox Landing Page ⚠️ DO NOT CONFUSE WITH OTHER PROJECTS
- **Live URL:** https://arlo-e-dev.github.io/swingby-landing/ ← THIS IS THE ONE WE WORK ON
- **GitHub repo:** https://github.com/arlo-e-dev/swingby-landing
- **Hosting:** GitHub Pages (deployed via `npm run deploy` → `gh-pages -d dist`)
- **Local source:** `/home/arlo/.openclaw/workspace/swingby-landing/`
- **Stack:** React + Vite, static site
- **Deploy command:** `cd /home/arlo/.openclaw/workspace/swingby-landing && npm run build && npm run deploy`
- **Note:** Repo folder is named `swingby-landing` (old name) but the product is **LoopBox**. Do not confuse with hauly-landing or other projects.

### Kanban Board (2026-02-04)
- **Live:** https://kanban-server.fly.dev/ (full-stack on Fly.io)
- **GitHub:** https://github.com/arlo-e-dev/eddie-kanban
- Source: `/home/arlo/.openclaw/workspace/kanban-server/` (includes frontend in `public/`)
- Hosting: Fly.io with persistent volume (1 machine, sjc region)
- Redeploy: `cd kanban-server && flyctl deploy`
- Features: drag-drop, status tracking, blocked/stuck markers, timestamps, assignees

### EDI CRM
- **Production:** https://edi-crm.com (LIVE ✅)
- **GitHub:** https://github.com/EddieJorden/edi-crm (private, Eddie's repo)
- **Description:** EDI Audiology CRM System - Complete CRM for audiology calibration business
- **My access:** Collaborator with write permissions
- **Database:** Supabase (project: jpriyxeimjgckijdmazq)
  - **Connection:** Session Pooler (port 5432) works for Vercel
  - **Important:** Transaction Pooler (port 6543) does NOT work despite Supabase docs suggesting it's for serverless
  - **Format:** `postgresql://postgres.jpriyxeimjgckijdmazq:[PASSWORD]@aws-1-us-east-1.pooler.supabase.com:5432/postgres?pgbouncer=true`
- **Deployment:** Vercel (automatic from **`develop`** branch, NOT `main`!)
  - **CRITICAL:** Always merge/push to `develop` for production deploys
  - Workflow: Make changes → commit to `main` → merge `main` into `develop` → push `develop`
- **Auth fixed:** 2026-02-07 after 3.5 hours debugging wrong pooler type
- **Site password:** `*Vb4h5bvMKJ#pWDZ2nTMS$km` (dev/testing gate)
- **Redirect loop fix:** 2026-02-18 - changed router.push to window.location.href for cookie race condition
- **Latest commit:** `0456c9a` (2026-02-20) — Fix: appointment detail "Invalid Date" (scheduledDate → startTime)
- **Build phases complete:** 6 (Activity Drawer), 7 (PWA Push — files exist, VAPID keys still needed), 8 (Mobile CSS), 9 (Change Orders), 10 (Group Messaging)
- **VAPID keys TODO:** Eddie must add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_EMAIL` to Vercel — generate with `npx web-push generate-vapid-keys`

## Technical Lessons

### Supabase + Vercel Connection (2026-02-07)
- **Session Pooler works for Vercel** - use port 5432, not Transaction Pooler (6543)
- Supabase UI says "Transaction pooler for serverless" but it doesn't work (possibly free tier limitation)
- Always test database connections locally before deploying to production
- Password resets in Supabase require clicking "Save" button - just generating doesn't apply it
- Both poolers are IPv4 compatible, so that's not the deciding factor
- Connection string needs `?pgbouncer=true` parameter for Prisma compatibility

### Debugging Strategy
- When stuck on authentication, verify credentials work locally first
- Test all variations systematically (don't assume documentation is complete)
- Check both obvious issues (password, username) AND less obvious ones (pooler type, settings)
- Use diagnostic endpoints in production to expose detailed errors
- Document failures as thoroughly as successes - they teach more

### EddieJorden/my-portfolio (eddiemoger.com) Deployment (CRITICAL) ⚠️
- **Hosted on GitHub Pages, NOT Vercel!**
- **Domain:** eddiemoger.com → GitHub Pages IPs (185.199.x.x)
- **Deploy command:** `cd /tmp/my-portfolio && npm run deploy` (runs `gh-pages -d build`)
- Git push to `main` does NOT deploy — must run `npm run deploy` manually
- Wait for "Published" confirmation before telling Eddie it's live
- Vercel project also exists but is NOT connected to eddiemoger.com (ignore it)

### EDI CRM Deployment Workflow (CRITICAL) ⚠️
- **NEVER say "it will be live in 1-2 minutes" without verifying!**
- EDI CRM: Vercel watches `develop`, not `main`
- Workflow: 
  1. Make changes on any branch → commit
  2. Push to `develop` 
  3. **ALWAYS run `vercel --prod --yes`** (don't rely on auto-deploy)
  4. Wait for "Aliased: https://edi-crm.com" message (~30-50s)
  5. Verify with `vercel ls | head -5` (should show "Xs" or "Xm" age, not "Xh")
  6. THEN tell Eddie it's live with proof
- **Why:** GitHub → Vercel webhooks are unreliable; manual deploy always works
- See: `/home/arlo/.openclaw/workspace/memory/deployment-workflow.md` for full details

## Notes

- Keep scripts in workspace for reference
- Browser extension needs setup for mail access
- Slack file sending works (files:write scope active)
