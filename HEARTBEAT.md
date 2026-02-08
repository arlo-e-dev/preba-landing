# HEARTBEAT.md

## 🚨 Cost Monitoring (CRITICAL)
- Check API usage every 2 hours
- **Alert immediately if:**
  - Session shows >$2 total cost
  - Daily estimate trending >$10/day
  - Any single response costs >$0.50
  - Context approaching 100k tokens (triggers expensive cache writes)
- Update memory/api-costs.json with current totals
- **Log high-cost operations** so Eddie knows what burned credits

## Quick checks (rotate, don't do all every time)
- [ ] API cost check (use session_status, update tracking)
- [ ] Review active sessions (sessions_list)
- [ ] Kanban sync: `curl -s https://kanban-server.fly.dev/api/board | jq '.tasks | to_entries[] | select(.value.status=="active") | .value.title'`
  - Move completed work to done
  - Update blockedReason on stuck tasks
  - Flag tasks sitting in-progress >24h
