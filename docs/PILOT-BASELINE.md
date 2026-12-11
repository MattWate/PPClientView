# PPClientView pilot baseline
Starting commit: 21e6b8bd52cde312246d3d07bde97493f0a35341. Scope: client operations portal only.

## Release gate (not yet executed)
- Clean npm install, npm test, npm run build. Capture actual output and deployed commit.
- Supabase: export schema, RLS policies, grants, storage policies, scheduled jobs, invite-staff and get_compliance_snapshot definitions. Review with test tenants; never share service-role credentials.
- Confirm auth redirect allowlist and invite/reset email delivery, including HashRouter links.
- Test admin onboarding: create site, zone, area, area type, templates, schedules; invite supervisor/cleaner; accept invites; deactivate/reactivate; assign zone and refresh.
- Test supervisor: assigned zones only, generate daily tasks, run scheduled job, assign pending work, create ad hoc task, complete by proxy and verify. Check site IDs, inactive staff, concurrent updates, carry-over tasks, cron idempotency.
- Test cleaner: login on Android/iOS, scan existing QR and direct link, only own tasks, complete with/without photo, failed upload retry, repeat submission, reload and network interruption.
- Test public: valid/invalid QR, anonymous issue, empty/oversized input, abuse controls, no access to private task data.
- Test reports: reconcile staff/site totals with seeded task history and date boundaries.
- Test isolation using two tenants and each role against direct API calls; UI route guards are not database security.
- Confirm private photo access/retention, backups, restore plan, support process and deployment rollback.
- Do not onboard real staff until release blockers are cleared.

## Deferred backend changes
Atomic zone assignment replacement, automated task generation/idempotency, protected public reporting, photo privacy, server-side role/tenant enforcement and inactive account enforcement require inspection of deployed backend before migration.
