export const ADMIN_ROLES = ['admin', 'super_admin'];
export const ROLES = [...ADMIN_ROLES, 'supervisor', 'cleaner'];
export const roleOf = profile => String(profile?.role || '').toLowerCase();
export function canAccess(profile, roles = ROLES) {
  return Boolean(profile?.id && profile.is_active !== false && roles.includes(roleOf(profile)) &&
    (profile.company_id || roleOf(profile) === 'super_admin'));
}
export function scanDestination(session, profile, areaId) {
  const id = encodeURIComponent(areaId);
  if (!session) return '/public-scan/' + id;
  if (!canAccess(profile)) return '/app';
  if (roleOf(profile) === 'cleaner') return '/cleaner-view/' + id;
  return '/supervisor-view/' + id;
}
export const ADMIN_PAGES = ['dashboard', 'sites', 'staff', 'tasks', 'assignments'];
export function adminPage(pathname) {
  const page = pathname.split('/')[2];
  return ADMIN_PAGES.includes(page) ? page : 'dashboard';
}
