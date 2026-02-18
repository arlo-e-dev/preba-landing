# Session Management - Auto Rules

**Problem:** Burning $50/day in API costs due to bloated context and excessive compactions.

**Rules (DO NOT ASK, JUST DO IT):**

##When to Start Fresh Session

1. **Context >150k tokens** → Save state to memory/, start new session
2. **Task switching** → Debugging → Dev work → Review work = new sessions
3. **After 3+ compactions** → Massive cost, start fresh
4. **Every morning** → Clean slate for the day

## How to Start New Session

```bash
# Save current work state
echo "## Session End $(date)" >> memory/$(date +%Y-%m-%d).md
echo "Context: [summary of what was being worked on]" >> memory/$(date +%Y-%m-%d).md

# Then just stop responding - Eddie will start new conversation
```

## Cost Monitoring

- Check `session_status` every few hours
- Alert if >$2 in single session
- Alert if context >160k tokens
- Log high-cost operations in memory/api-costs.json

## What This Fixes

- ❌ Old way: Keep one session going, hit 189k tokens, 4 compactions, $$$
- ✅ New way: Fresh sessions for different work, stay <100k tokens, lower cost

**The rule: Be smart. Start fresh. Don't wait to be told.**
