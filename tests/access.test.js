import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canAccess, scanDestination, adminPage, ADMIN_ROLES } from '../src/utils/access.js';
const profile = role => ({ id: 'user', role, company_id: 'company', is_active: true });
test('role gates reject missing, inactive and unknown profiles', () => {
  assert.equal(canAccess(null), false);
  assert.equal(canAccess({...profile('admin'), is_active: false}), false);
  assert.equal(canAccess(profile('other')), false);
  assert.equal(canAccess({...profile('cleaner'), company_id: null}), false);
});
test('reports restricted to administrators', () => {
  assert.equal(canAccess(profile('admin'), ADMIN_ROLES), true);
  assert.equal(canAccess(profile('cleaner'), ADMIN_ROLES), false);
  assert.equal(canAccess(profile('supervisor'), ADMIN_ROLES), false);
});
test('QR destinations are deterministic and fail closed', () => {
  assert.equal(scanDestination(null, null, 'a'), '/public-scan/a');
  assert.equal(scanDestination({}, null, 'a'), '/app');
  assert.equal(scanDestination({}, profile('cleaner'), 'a'), '/cleaner-view/a');
  assert.equal(scanDestination({}, profile('supervisor'), 'a'), '/supervisor-view/a');
  assert.equal(scanDestination({}, profile('super_admin'), 'a'), '/supervisor-view/a');
});
test('admin navigation preserves the application route', () => {
  for (const page of ['dashboard','staff','sites','tasks','assignments']) assert.equal(adminPage('/app/'+page),page);
  assert.equal(adminPage('/app'),'dashboard');
  assert.equal(adminPage('/app/unknown'),'dashboard');
});
