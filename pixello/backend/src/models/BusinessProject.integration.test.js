import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { BusinessProfile, BusinessProject } from './index.js';
import { execute, pool } from '../config/database.js';

const enabled = process.env.RUN_DB_INTEGRATION_TESTS === '1';
let userId;
let businessProfileId;

test('business projects are persisted and scoped to a business profile', {
  skip: !enabled,
}, async () => {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const userResult = await execute(
    'INSERT INTO users (email, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, 1)',
    [`business-${suffix}@example.test`, 'test-hash', 'Integration Business', 'business']
  );
  userId = userResult.insertId;

  businessProfileId = await BusinessProfile.create(userId, { business_name: 'Integration Business' });
  const projectId = await BusinessProject.create(businessProfileId, {
    title: 'Integration project',
    description: 'Temporary project record',
    budget: 2500,
    status: 'planning',
  });

  const project = await BusinessProject.findById(projectId);
  assert.equal(project.title, 'Integration project');
  assert.equal(Number(project.budget), 2500);

  const projects = await BusinessProject.findByBusinessProfileId(businessProfileId);
  assert.equal(projects.length, 1);

  const updated = await BusinessProject.update(projectId, { status: 'active', budget: 3000 });
  assert.equal(updated.status, 'active');
  assert.equal(Number(updated.budget), 3000);

  assert.equal(await BusinessProject.delete(projectId), true);
  assert.equal(await BusinessProject.findById(projectId), null);
});

after(async () => {
  if (!enabled) return;
  try {
    if (businessProfileId) await execute('DELETE FROM business_profiles WHERE id = ?', [businessProfileId]);
    if (userId) await execute('DELETE FROM users WHERE id = ?', [userId]);
  } finally {
    await pool.end();
  }
});
