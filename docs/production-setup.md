# Production setup and security rotation

## Required Vercel environment variables

Configure these in Vercel for Production, Preview, and Development as appropriate. Never commit real values.

### CMS authentication
- `ADMIN_PASSWORD`: a newly generated, unique administrator password. Do not reuse the password previously embedded in frontend source.
- `ADMIN_SESSION_SECRET`: at least 32 random bytes encoded as hex or base64. Used to sign an eight-hour HTTP-only admin session cookie.
- `GITHUB_TOKEN`: a fine-grained token restricted to this repository with Contents read/write permission.

Generate a session secret with:
```sh
openssl rand -base64 48
```

The previous client-side password was committed to repository history. Treat it as compromised and rotate it immediately. Removing it from the current source does not remove it from old commits or existing deployment bundles.

### Contact form email delivery (Resend)
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`: a sender address verified in Resend.
- `IERF_CONTACT_EMAIL`: the IERF inbox that receives contact submissions.

### Newsletter (Resend)
- `RESEND_AUDIENCE_ID`: the Resend audience that stores newsletter subscribers.
- Reuse `RESEND_API_KEY`.

## Deployment steps
1. Set and save all required variables in Vercel.
2. Redeploy the Production environment so server functions receive the new variables.
3. Verify that `/admin` rejects unauthenticated access to CMS actions.
4. Verify contact delivery to the configured IERF inbox using a controlled test message.
5. Verify newsletter subscription in the configured Resend audience using a controlled test address.
6. Rotate any GitHub token that may have been used by old deployments and confirm it is repository-scoped.

## Operational limitations to close before declaring full production readiness
- The current rate limiter is process-local. Use a shared store (for example Upstash Redis or Vercel KV) for globally enforced limits across serverless instances.
- Contact submissions are delivered by email but are not yet stored in a central CRM/database. The existing admin inquiry view still reads browser-local data and must not be treated as a shared inbox.
- Newsletter confirmation/double-opt-in and unsubscribe workflows should be configured according to the organization's consent policy.
- Article HTML is sanitized in the browser before rendering. For stronger defense-in-depth and server-rendered sanitized markup, add a vetted server-side HTML sanitizer and enforce the same allowlist at the CMS write boundary.
- The GitHub-backed CMS still commits to the main branch. A future hardening step is to publish through a protected content branch and reviewed merge workflow.
