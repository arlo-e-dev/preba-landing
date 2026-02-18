# Deployment Workflow - EDI CRM

## The Problem
I keep saying "it will be live in 1-2 minutes" without actually verifying deployment happened.

## Root Cause
- Vercel auto-deploy from GitHub webhooks is unreliable
- Just pushing to `develop` doesn't guarantee deployment triggers
- I was assuming deployment happened without checking

## Correct Workflow

### 1. Make Changes & Commit
```bash
cd /home/arlo/.openclaw/workspace/edi-crm
# Make changes
git add -A
git commit -m "fix: Description"
```

### 2. Push to develop
```bash
git push origin develop
```

### 3. **WAIT** - Check if auto-deploy triggered
```bash
vercel ls | head -10
```
- Look at "Age" column
- If newest is still "Xh" old (not "Xs" or "Xm"), auto-deploy FAILED

### 4. Manual Deploy (if auto-deploy failed)
```bash
vercel --prod --yes
```
- This ALWAYS works
- Wait for "Aliased: https://edi-crm.com" message
- Takes ~30-50 seconds

### 5. **VERIFY** - Don't assume it's live
```bash
# Check deployment timestamp
vercel ls | head -5
```

### 6. Tell Eddie it's live (with proof)
- Include deployment URL
- Include timestamp
- DON'T say "should be live in 1-2 minutes"
- Say "Just deployed successfully - live now at https://edi-crm.com"

## Why Auto-Deploy Fails
- GitHub webhook issues
- Vercel free tier rate limits
- Unknown integration glitches

## Solution
**Always use `vercel --prod --yes` for production deploys**
- Skip the unreliable auto-deploy
- Direct deployment is faster and guaranteed
- Takes same time as waiting to see if auto-deploy triggers

## Template Response
```
✅ Deployed to production!
- Changes: [list what changed]
- Deployment: https://edi-crm.com
- Verified: Just now (vercel ls shows 0m age)
```

## Never Say
- ❌ "Should be live in 1-2 minutes"
- ❌ "Vercel is deploying now"
- ❌ "Pushed to develop → will deploy automatically"

## Always Do
- ✅ Run `vercel --prod --yes`
- ✅ Wait for completion
- ✅ Verify with `vercel ls`
- ✅ Then tell Eddie it's live
