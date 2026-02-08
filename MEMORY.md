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
- **Eddie's email:** Eddie@eddiejorden.tech (for testing)
- **Eddie's GitHub:** EddieJorden

## Projects

### Kanban Board (2026-02-04)
- **Live:** https://kanban-server.fly.dev/ (full-stack on Fly.io)
- **GitHub:** https://github.com/arlo-e-dev/eddie-kanban
- Source: `/home/arlo/.openclaw/workspace/kanban-server/` (includes frontend in `public/`)
- Hosting: Fly.io with persistent volume (1 machine, sjc region)
- Redeploy: `cd kanban-server && flyctl deploy`
- Features: drag-drop, status tracking, blocked/stuck markers, timestamps, assignees

### EDI CRM (2026-02-04)
- **GitHub:** https://github.com/EddieJorden/edi-crm (private, Eddie's repo)
- **Description:** EDI Audiology CRM System - Complete CRM for audiology calibration business
- **My access:** Collaborator with write permissions (accepted invite 2026-02-04)
- **Security status:** No branch protection or CI/CD set up yet - recommended Eddie add branch protection requiring PR approvals

## Notes

- Keep scripts in workspace for reference
- Browser extension needs setup for mail access
- Slack file sending works (files:write scope active)
