# HEARTBEAT.md

## ⏰ Quiet Hours (NO HEARTBEATS)
- **23:00 - 08:00 PST** → Reply `HEARTBEAT_OK` immediately
- Exception: If urgent system alert (crashed service, disk full, etc.)

## 🚨 Cost Monitoring (REDUCED)
- Check API usage **once per day** (not every 2 hours)
- **Alert immediately if:**
  - Daily estimate trending >$10/day
  - Any single response costs >$1.00
- Update memory/api-costs.json daily
- **No proactive checks** - only respond to issues

## Quick checks (ONE per heartbeat, rotate through)
- [ ] Nothing (most heartbeats should be HEARTBEAT_OK)
- [ ] Sessions check (if >5 active sessions, alert Eddie)
- [ ] Kanban check (only if you haven't checked in 8+ hours)
