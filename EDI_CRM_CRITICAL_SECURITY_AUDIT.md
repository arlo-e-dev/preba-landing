# 🚨 EDI CRM CRITICAL SECURITY AUDIT REPORT
**Date:** 2026-02-14  
**Audited By:** Arlo (OpenClaw Security Agent)  
**Severity Breakdown:** 5 CRITICAL | 8 HIGH | 4 MEDIUM | 3 LOW

---

## EXECUTIVE SUMMARY

This security audit has identified **MULTIPLE CRITICAL VULNERABILITIES** that pose an immediate threat to the EDI CRM application and its data. The most severe issues include:

1. **Hardcoded credentials exposed in source code**
2. **Database password committed to git repository**
3. **API authentication bypass vulnerabilities**
4. **Missing authentication on multiple sensitive endpoints**
5. **JWT secret with insecure fallback**

**RECOMMENDATION: IMMEDIATE ACTION REQUIRED**
- Rotate all exposed credentials (database, JWT secrets)
- Deploy authentication fixes to all API routes
- Remove sensitive data from git history

---

## 🔴 CRITICAL VULNERABILITIES (Severity: CRITICAL)

### 1. HARDCODED SITE PASSWORD IN PLAINTEXT
**File:** `src/app/api/site-access/route.ts` (Line 3)  
**Severity:** CRITICAL  
**CVSS Score:** 9.8

**Vulnerability:**
```typescript
const SITE_PASSWORD = '*Vb4h5bvMKJ#pWDZ2nTMS$km'
```

Site-wide password stored as plaintext constant in source code. Anyone with repository access has full site access.

**Impact:**
- Complete bypass of site-wide authentication
- Full access to all customer data, appointments, invoices
- Ability to impersonate any user

**Recommended Fix:**
```typescript
// Use environment variable with bcrypt hashing
const SITE_PASSWORD_HASH = process.env.SITE_PASSWORD_HASH
if (!SITE_PASSWORD_HASH) {
  throw new Error('SITE_PASSWORD_HASH environment variable required')
}
const isValid = await bcrypt.compare(password, SITE_PASSWORD_HASH)
```

---

### 2. DUPLICATE HARDCODED PASSWORD IN MIDDLEWARE
**File:** `src/middleware.ts` (Line 6)  
**Severity:** CRITICAL  
**CVSS Score:** 9.8

**Vulnerability:**
```typescript
const SITE_PASSWORD = '*Vb4h5bvMKJ#pWDZ2nTMS$km'
```

Same password duplicated in middleware. Double exposure risk.

**Impact:** Same as #1

**Recommended Fix:** Same as #1 - use environment variable with hashing

---

### 3. DATABASE CREDENTIALS EXPOSED IN .env FILE
**File:** `.env.production.local` (Lines 2-3)  
**Severity:** CRITICAL  
**CVSS Score:** 10.0

**Vulnerability:**
```
DATABASE_URL="postgresql://postgres:Q2P@c%RcQ%m33&L@..."
DIRECT_URL="postgresql://postgres:Q2P@c%RcQ%m33&L@..."
```

**EXPOSED CREDENTIALS:**
- Database: `postgres`
- Username: `postgres`
- Password: `Q2P@c%RcQ%m33&L`
- Host: `db.jpriyxeimjgckijdmazq.supabase.co`

**Impact:**
- Direct database access
- Full read/write access to all customer data
- Ability to delete or modify any records
- Access to hashed passwords for offline cracking

**Git History Analysis:**
Commit `955b65d` (2026-02-10) shows credentials were previously committed to git and later removed. **Credentials remain in git history.**

**Recommended Fix:**
1. **IMMEDIATE:** Rotate database password in Supabase
2. Generate new connection strings
3. Update `.env.production.local` with new credentials
4. Add `.env*.local` to `.gitignore`
5. Use git-filter-repo to purge credentials from git history
6. Notify all team members with repo access

---

### 4. JWT SECRET WITH INSECURE FALLBACK
**File:** `src/lib/auth.ts` (Line 99)  
**Severity:** CRITICAL  
**CVSS Score:** 9.1

**Vulnerability:**
```typescript
secret: process.env.NEXTAUTH_SECRET || 'super-secret-key-that-is-at-least-32-characters-long-for-nextauth',
```

If `NEXTAUTH_SECRET` is not set, falls back to hardcoded secret visible in source code.

**Impact:**
- Anyone can forge JWT tokens
- Complete authentication bypass
- Ability to impersonate any user (ADMIN, TECHNICIAN, CUSTOMER)
- Session hijacking

**Recommended Fix:**
```typescript
const secret = process.env.NEXTAUTH_SECRET
if (!secret || secret.length < 32) {
  throw new Error('NEXTAUTH_SECRET must be set and at least 32 characters')
}
export const authOptions: NextAuthOptions = {
  // ...
  secret,
}
```

---

### 5. EXPOSED SUPABASE KEYS
**File:** `.env.production.local` (Lines 8-10, 18-22)  
**Severity:** CRITICAL  
**CVSS Score:** 8.6

**Vulnerability:**
Multiple Supabase keys exposed:
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_ANON_KEY`
- JWT tokens in plaintext

**Impact:**
- Direct Supabase API access
- Bypass of row-level security (if misconfigured)
- Potential data exfiltration

**Recommended Fix:**
1. Rotate Supabase keys in dashboard
2. Review row-level security policies
3. Implement proper environment variable management

---

## 🟠 HIGH SEVERITY VULNERABILITIES

### 6. API ROUTES WITHOUT AUTHENTICATION
**Files:** Multiple API routes  
**Severity:** HIGH  
**CVSS Score:** 8.2

**Vulnerable Endpoints (NO AUTH):**
1. `/api/contact` - POST - Creates customer records without authentication
2. `/api/appointments/calculate-travel` - POST - Exposes technician/customer locations
3. `/api/maps/geocode` - GET - Free geocoding service abuse
4. `/api/maps/travel-time` - GET - Travel calculation without auth
5. `/api/auth/forgot-password` - POST - No rate limiting (brute force risk)
6. `/api/auth/signup` - POST - No rate limiting or CAPTCHA

**Impact:**
- Data exposure (locations, customer info)
- Resource exhaustion (API abuse)
- Spam account creation
- Information gathering for attacks

**Recommended Fix:**
Add authentication checks:
```typescript
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // ... rest of handler
}
```

For public endpoints (contact, signup), add rate limiting and CAPTCHA.

---

### 7. MISSING ROLE-BASED ACCESS CONTROL
**File:** `src/app/api/users/route.ts` (Line 8-25)  
**Severity:** HIGH  
**CVSS Score:** 7.5

**Vulnerability:**
```typescript
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // NO ROLE CHECK! Any authenticated user can list all users
  const users = await prisma.user.findMany({ /* ... */ })
}
```

**Impact:**
- CUSTOMER users can list all users in system
- TECHNICIAN users can access admin data
- Email enumeration attack vector
- Privacy violation (GDPR/CCPA)

**Recommended Fix:**
```typescript
if (!session || session.user.role !== 'ADMIN') {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}
```

---

### 8. SENSITIVE DATA LOGGING (console.log)
**File:** `src/app/api/work-order-line-items/route.ts` (Lines 35-50)  
**Severity:** HIGH  
**CVSS Score:** 6.8

**Vulnerability:**
Multiple `console.log` statements logging sensitive data:
- Session information
- Request bodies (may contain PII)
- Device IDs and customer IDs
- Calibration data

**Impact:**
- Logs may contain PII/PHI (HIPAA concern for medical devices)
- Exposure if logs are shipped to third-party services
- Compliance violations

**Example:**
```typescript
console.log('Session role:', session.user?.role);
console.log('Full request body:', body);
console.log('Device found:', { id: device.id, customerId: device.customerId });
```

**Recommended Fix:**
1. Remove all console.log from production code
2. Use proper logging library with log levels
3. Sanitize sensitive data before logging
4. Implement log scrubbing for PII

---

### 9. TEST CREDENTIALS IN SOURCE CODE
**File:** `src/app/dev/page.tsx` (Lines 12-14)  
**Severity:** HIGH  
**CVSS Score:** 7.3

**Vulnerability:**
```typescript
{ email: 'admin@edi-crm.com', password: 'test123', role: 'Admin' },
{ email: 'tech@edi-crm.com', password: 'test123', role: 'Technician' },
{ email: 'customer@edi-crm.com', password: 'test123', role: 'Customer' }
```

Test credentials documented in source code. If these users exist in production with these passwords, system is compromised.

**Impact:**
- Direct login as ADMIN user
- Full system access
- Data breach

**Recommended Fix:**
1. Verify these users don't exist in production with these passwords
2. If dev page is needed, gate behind dev mode unlock
3. Remove hardcoded credentials

---

### 10. DEV PASSWORD HASH WITH PLAINTEXT COMMENT
**File:** `src/app/api/dev-unlock/route.ts` (Line 5)  
**Severity:** HIGH  
**CVSS Score:** 7.1

**Vulnerability:**
```typescript
const DEV_PASSWORD_HASH = '$2a$10$.5ZLeX/NeBXNN7wmuuQx.esw0RLHU.BMGFgZ3GdL5IMSMgRanWlsi'; 
// *Vb4h5bvMKJ#pWDZ2nTMS$km
```

Bcrypt hash with plaintext password in comment. Anyone can unlock dev mode.

**Impact:**
- Dev mode bypass
- Access to test data seeding
- Potential admin functionality in dev mode

**Recommended Fix:**
Remove plaintext comment. Use environment variable for dev password hash.

---

### 11. MIDDLEWARE DOESN'T PROTECT API ROUTES
**File:** `src/middleware.ts` (Lines 87-94)  
**Severity:** HIGH  
**CVSS Score:** 7.8

**Vulnerability:**
```typescript
export const config = {
  matcher: [
    '/',
    '/admin/:path*',
    '/technician/:path*',
    '/customer/:path*',
    '/dashboard/:path*',
    '/auth/:path*',
  ],
}
```

Middleware only protects page routes, **NOT API routes** (`/api/*` not in matcher).

**Impact:**
- API routes rely solely on per-route authentication
- No centralized security enforcement
- Easy to miss authentication on new routes
- No rate limiting at middleware level

**Recommended Fix:**
```typescript
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
```
Then add exemptions for public API routes explicitly.

---

### 12. INFORMATION DISCLOSURE IN ERROR MESSAGES
**Files:** Multiple API routes  
**Severity:** HIGH  
**CVSS Score:** 6.5

**Vulnerability:**
Error messages expose internal details:
```typescript
// src/app/api/appointments/calculate-travel/route.ts:239
return NextResponse.json(
  { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
  { status: 500 }
);
```

**Impact:**
- Stack traces leak implementation details
- Database errors reveal schema information
- Helps attackers craft exploits

**Recommended Fix:**
```typescript
console.error('Calculate travel error:', error) // Log internally
return NextResponse.json(
  { error: 'Internal server error' },
  { status: 500 }
)
```

---

### 13. NO CSRF PROTECTION
**Severity:** HIGH  
**CVSS Score:** 6.8

**Vulnerability:**
No CSRF tokens on state-changing API routes. Next.js doesn't include CSRF protection by default for API routes.

**Impact:**
- Attacker can trigger actions on behalf of authenticated users
- Create work orders, appointments, invoices
- Delete data
- Modify user settings

**Recommended Fix:**
Implement CSRF protection:
1. Use SameSite cookies (already set in some routes)
2. Add CSRF token validation for state-changing operations
3. Use double-submit cookie pattern
4. Or use library like `csrf` npm package

---

## 🟡 MEDIUM SEVERITY VULNERABILITIES

### 14. MISSING RATE LIMITING ON CRITICAL ENDPOINTS
**Files:** `/api/auth/signin`, `/api/auth/signup`, `/api/contact`  
**Severity:** MEDIUM  
**CVSS Score:** 5.3

**Vulnerability:**
No rate limiting on authentication and public form endpoints.

**Impact:**
- Brute force password attacks
- Credential stuffing
- Spam/DoS via contact form
- Account enumeration

**Recommended Fix:**
Implement rate limiting:
```typescript
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 m"),
})
```

---

### 15. MISSING INPUT VALIDATION
**Files:** Multiple API routes  
**Severity:** MEDIUM  
**CVSS Score:** 5.8

**Vulnerability:**
Insufficient input validation on user-supplied data.

**Examples:**
- Email validation uses simple regex (can be bypassed)
- No validation on numeric ranges (negative quantities, etc.)
- String length not validated (potential DoS via large inputs)

**Recommended Fix:**
Use validation library like Zod:
```typescript
import { z } from 'zod'

const schema = z.object({
  email: z.string().email().max(255),
  quantity: z.number().int().positive().max(10000),
  description: z.string().max(5000),
})
```

---

### 16. NO SECURITY HEADERS
**File:** `next.config.js`  
**Severity:** MEDIUM  
**CVSS Score:** 5.0

**Vulnerability:**
Missing security headers in Next.js config:
- No Content-Security-Policy (CSP)
- No X-Frame-Options
- No X-Content-Type-Options
- No Referrer-Policy

**Impact:**
- XSS attacks easier
- Clickjacking possible
- MIME-sniffing attacks

**Recommended Fix:**
```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';",
          },
        ],
      },
    ]
  },
}
```

---

### 17. TYPESCRIPT AND ESLINT CHECKS DISABLED
**File:** `next.config.js` (Lines 2-10)  
**Severity:** MEDIUM  
**CVSS Score:** 4.5

**Vulnerability:**
```javascript
typescript: {
  ignoreBuildErrors: true,
},
eslint: {
  ignoreDuringBuilds: true,
},
```

**Impact:**
- Type safety violations not caught
- Potential runtime errors in production
- Security issues from linting not detected

**Recommended Fix:**
Fix the async params issues and re-enable checks.

---

## 🟢 LOW SEVERITY VULNERABILITIES

### 18. NO PASSWORD COMPLEXITY REQUIREMENTS
**File:** `src/app/api/auth/signup/route.ts`  
**Severity:** LOW  
**CVSS Score:** 3.5

**Vulnerability:**
No password strength validation. Users can set weak passwords.

**Recommended Fix:**
```typescript
const MIN_PASSWORD_LENGTH = 12
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/

if (password.length < MIN_PASSWORD_LENGTH || !PASSWORD_REGEX.test(password)) {
  return NextResponse.json({ error: 'Password must be at least 12 characters...' }, { status: 400 })
}
```

---

### 19. MISSING ACCOUNT LOCKOUT
**Severity:** LOW  
**CVSS Score:** 3.2

**Vulnerability:**
No account lockout after failed login attempts.

**Recommended Fix:**
Track failed attempts in database, lock account after 5 failures for 30 minutes.

---

### 20. NO AUDIT LOGGING
**Severity:** LOW  
**CVSS Score:** 2.8

**Vulnerability:**
No audit trail for sensitive operations (delete user, modify invoice, etc.).

**Recommended Fix:**
Create audit log table, log all admin actions with timestamp, user, action, and affected records.

---

## SUMMARY OF FINDINGS

| Severity | Count | Critical Issues |
|----------|-------|----------------|
| CRITICAL | 5 | Database password exposed, hardcoded credentials, JWT secret fallback |
| HIGH | 8 | Missing auth on APIs, no RBAC, sensitive logging, no CSRF |
| MEDIUM | 4 | Rate limiting, input validation, security headers, build checks disabled |
| LOW | 3 | Password complexity, account lockout, audit logging |

---

## IMMEDIATE ACTION ITEMS (Priority Order)

### 🚨 EMERGENCY (Do Now)
1. **Rotate database password** in Supabase dashboard
2. **Rotate NEXTAUTH_SECRET** in all environments
3. **Remove `.env.production.local`** from workspace (already tracked in git history)
4. **Deploy authentication fix** to `/api/users/route.ts` (RBAC bypass)
5. **Add auth to `/api/contact`** and `/api/appointments/calculate-travel`
6. **Change site password** and move to environment variable

### ⚠️ URGENT (Today)
7. Add authentication to all map API routes
8. Remove all `console.log` statements with sensitive data
9. Add middleware protection for `/api/*` routes
10. Verify test users don't exist in production with test credentials

### 📋 HIGH PRIORITY (This Week)
11. Purge credentials from git history (git-filter-repo)
12. Implement rate limiting on auth endpoints
13. Add CSRF protection
14. Add security headers to next.config.js
15. Enable TypeScript and ESLint checks

### 📊 MEDIUM PRIORITY (This Sprint)
16. Implement comprehensive input validation (Zod)
17. Add password complexity requirements
18. Implement account lockout mechanism
19. Create audit logging system
20. Security training for development team

---

## COMPLIANCE CONCERNS

### HIPAA (Medical Device Calibration)
- Insufficient audit logging
- Missing encryption requirements documentation
- Access controls need strengthening

### GDPR/CCPA
- User enumeration possible
- No data retention policies visible
- Insufficient access logging

---

## PENETRATION TEST RECOMMENDATIONS

After fixing the above issues, recommend:
1. External penetration test
2. Code security audit by third party
3. Automated security scanning (Snyk, SonarQube)
4. OWASP ZAP scan

---

## TOOLS USED IN AUDIT
- Manual code review
- Git history analysis
- Pattern matching for credentials
- Authentication flow analysis
- OWASP Top 10 checklist

---

## CONCLUSION

The EDI CRM application has **multiple critical security vulnerabilities** that require immediate attention. The most severe issue is the exposure of database credentials in the repository, which provides direct database access to anyone with repository access.

**Eddie likely found:** The hardcoded site password (`*Vb4h5bvMKJ#pWDZ2nTMS$km`) or the database credentials in `.env.production.local`. Both provide complete system access with zero authentication.

**Risk Level:** 🔴 **CRITICAL** - Immediate action required  
**Exploitation Difficulty:** 🟢 **TRIVIAL** - No special tools needed  
**Recommended Actions:** Follow emergency action items above

---

**Report Generated:** 2026-02-14 16:45 PST  
**Next Review:** After critical fixes deployed (within 48 hours)
