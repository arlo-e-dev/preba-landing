# EDI CRM Security Fixes Checklist
**Generated:** 2026-02-14  
**Priority:** CRITICAL - Deploy ASAP

## ✅ Quick Action Checklist

### 🚨 EMERGENCY (Do Right Now)

- [ ] **1. Rotate Database Password**
  - Login to Supabase dashboard
  - Change postgres user password
  - Update all environment variables
  - Test database connectivity
  
- [ ] **2. Rotate JWT Secret**
  ```bash
  # Generate new secret
  openssl rand -base64 64
  # Update in Vercel/environment:
  NEXTAUTH_SECRET="<new-secret>"
  ```

- [ ] **3. Fix JWT Secret Fallback**
  ```typescript
  // src/lib/auth.ts - Line 99
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret || secret.length < 32) {
    throw new Error('NEXTAUTH_SECRET must be set')
  }
  // ... use 'secret' instead of fallback
  ```

- [ ] **4. Change Site Password to Env Variable**
  ```typescript
  // src/app/api/site-access/route.ts
  const SITE_PASSWORD_HASH = process.env.SITE_PASSWORD_HASH || ''
  if (!SITE_PASSWORD_HASH) {
    return NextResponse.json({ error: 'Configuration error' }, { status: 500 })
  }
  // Use bcrypt.compare(password, SITE_PASSWORD_HASH)
  ```
  
  ```typescript
  // src/middleware.ts - Same fix
  ```

- [ ] **5. Fix /api/users RBAC Bypass**
  ```typescript
  // src/app/api/users/route.ts - Line 13
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  ```

- [ ] **6. Add Auth to /api/contact**
  ```typescript
  // src/app/api/contact/route.ts - Add rate limiting OR CAPTCHA
  // This is a public endpoint, so add rate limit:
  import { Ratelimit } from "@upstash/ratelimit"
  // Limit to 3 submissions per hour per IP
  ```

- [ ] **7. Add Auth to /api/appointments/calculate-travel**
  ```typescript
  // src/app/api/appointments/calculate-travel/route.ts - Line 19
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  ```

- [ ] **8. Add Auth to Map APIs**
  ```typescript
  // src/app/api/maps/geocode/route.ts
  // src/app/api/maps/travel-time/route.ts
  // Add session check at start of each handler
  ```

---

### ⚠️ URGENT (Today)

- [ ] **9. Remove Sensitive console.log Statements**
  ```bash
  # Find and remove
  grep -r "console.log" src/app/api --include="*.ts"
  # Replace with proper logging:
  # console.error() for errors (no sensitive data)
  ```

- [ ] **10. Add Middleware Protection for API Routes**
  ```typescript
  // src/middleware.ts - Update config
  export const config = {
    matcher: [
      '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
  }
  // Add exemption for public API routes
  ```

- [ ] **11. Verify Test Users**
  ```sql
  -- Check if test users exist in production
  SELECT email FROM "User" WHERE email IN (
    'admin@edi-crm.com',
    'tech@edi-crm.com', 
    'customer@edi-crm.com'
  );
  -- If they exist, change passwords or delete
  ```

- [ ] **12. Remove Plaintext Password Comment**
  ```typescript
  // src/app/api/dev-unlock/route.ts - Line 5
  // Remove comment: // *Vb4h5bvMKJ#pWDZ2nTMS$km
  ```

---

### 📋 HIGH PRIORITY (This Week)

- [ ] **13. Add Security Headers**
  ```javascript
  // next.config.js
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        // Add CSP header
      ],
    }]
  }
  ```

- [ ] **14. Fix Information Disclosure in Errors**
  - Remove `details: error.message` from all API responses
  - Keep internal logging with console.error()
  - Generic error messages to users

- [ ] **15. Add Rate Limiting**
  ```bash
  npm install @upstash/ratelimit @upstash/redis
  ```
  - Add to /api/auth/signin
  - Add to /api/auth/signup
  - Add to /api/contact

- [ ] **16. Implement CSRF Protection**
  ```bash
  npm install csrf
  ```
  - Add CSRF token generation
  - Validate on state-changing operations

- [ ] **17. Enable TypeScript/ESLint**
  ```javascript
  // next.config.js
  typescript: {
    ignoreBuildErrors: false, // Fix async params issues first
  },
  eslint: {
    ignoreDuringBuilds: false,
  }
  ```

- [ ] **18. Purge Credentials from Git History**
  ```bash
  # Use git-filter-repo
  git filter-repo --path .env.production.local --invert-paths
  # Force push to remote (coordinate with team!)
  ```

---

### 📊 MEDIUM PRIORITY (This Sprint)

- [ ] **19. Add Input Validation (Zod)**
  ```bash
  npm install zod
  ```
  - Define schemas for all API inputs
  - Validate email, phone, numeric ranges, string lengths

- [ ] **20. Password Complexity Requirements**
  ```typescript
  const MIN_LENGTH = 12
  const REQUIRES_UPPER = true
  const REQUIRES_LOWER = true
  const REQUIRES_NUMBER = true
  const REQUIRES_SPECIAL = true
  ```

- [ ] **21. Account Lockout Mechanism**
  - Add failed_login_attempts column to User table
  - Add locked_until timestamp
  - Lock after 5 failures for 30 minutes

- [ ] **22. Audit Logging System**
  ```sql
  CREATE TABLE audit_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT,
    resource_id TEXT,
    old_value JSONB,
    new_value JSONB,
    ip_address TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  );
  ```

---

## 🔧 Code Snippets for Quick Fixes

### Authentication Middleware Template
```typescript
// Add to any API route
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET/POST/PUT/DELETE(request: NextRequest) {
  // 1. Check authentication
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Check authorization (if needed)
  if (session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // 3. Your logic here
  // ...
}
```

### Rate Limiting Template
```typescript
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"), // 5 requests per minute
})

export async function POST(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1'
  const { success } = await ratelimit.limit(ip)
  
  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    )
  }
  
  // Your logic here
}
```

### Input Validation Template
```typescript
import { z } from 'zod'

const CreateUserSchema = z.object({
  email: z.string().email().max(255),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  password: z.string().min(12).max(128),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/).optional(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  
  const result = CreateUserSchema.safeParse(body)
  if (!result.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: result.error.format() },
      { status: 400 }
    )
  }
  
  const validData = result.data
  // Use validData (fully validated and typed)
}
```

---

## 📝 Git Cleanup Commands

```bash
# 1. Backup current repo
git clone <repo-url> edi-crm-backup

# 2. Install git-filter-repo
pip install git-filter-repo

# 3. Remove .env files from history
cd edi-crm
git filter-repo --path .env.production.local --invert-paths --force

# 4. Add to gitignore (if not already)
echo ".env*.local" >> .gitignore
git add .gitignore
git commit -m "Add .env*.local to gitignore"

# 5. Force push (WARNING: Coordinate with team!)
git push origin --force --all

# 6. Everyone on team needs to re-clone:
# git clone <repo-url> edi-crm-fresh
```

---

## 🧪 Testing Checklist

After deploying fixes:

- [ ] Verify database connection works with new credentials
- [ ] Test login with all user roles (ADMIN, TECHNICIAN, CUSTOMER)
- [ ] Verify JWT tokens work correctly
- [ ] Test /api/users route returns 403 for non-admin
- [ ] Test /api/contact rate limiting works
- [ ] Test /api/appointments/calculate-travel requires auth
- [ ] Verify map APIs require authentication
- [ ] Check no sensitive data in console logs
- [ ] Verify security headers present in responses
- [ ] Test CSRF protection (if implemented)

---

## 📞 Communication Plan

1. **Notify Team:**
   - "Critical security issues found and fixed"
   - "Database credentials rotated - update your .env files"
   - "Git history cleaned - re-clone repository"

2. **Customer Notification (if breach suspected):**
   - Assess if data was accessed
   - Notify affected customers per GDPR/CCPA requirements
   - Document incident response

3. **Post-Mortem:**
   - How did credentials get committed?
   - Update development processes
   - Security training for team
   - Implement pre-commit hooks

---

## 🛡️ Prevention Measures

- [ ] Add pre-commit hooks to prevent credential commits
  ```bash
  npm install --save-dev @commitlint/cli husky
  # Configure git-secrets or truffleHog
  ```

- [ ] Set up automated security scanning
  - GitHub Dependabot
  - Snyk
  - SonarQube

- [ ] Regular security audits (quarterly)

- [ ] Implement secrets management (Vault, AWS Secrets Manager)

- [ ] Security training for developers

---

## 📊 Progress Tracking

| Task | Status | Owner | Due Date | Completed |
|------|--------|-------|----------|-----------|
| Rotate DB password | 🔴 Not Started | | Today | |
| Rotate JWT secret | 🔴 Not Started | | Today | |
| Fix JWT fallback | 🔴 Not Started | | Today | |
| Change site password | 🔴 Not Started | | Today | |
| Fix /api/users RBAC | 🔴 Not Started | | Today | |
| Add auth to /api/contact | 🔴 Not Started | | Today | |
| Add auth to travel API | 🔴 Not Started | | Today | |
| Add auth to map APIs | 🔴 Not Started | | Today | |

---

**Last Updated:** 2026-02-14  
**Next Review:** After emergency fixes deployed
