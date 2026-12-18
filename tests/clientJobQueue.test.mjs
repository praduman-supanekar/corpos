import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  createClientJobRecord,
  updateClientJobStatus,
  listClientJobs,
  buildProfessionalClientUpdateDraft,
} from '../src/agency/clientJobQueue.ts';

test('Isolates multiple concurrent clients cleanly with zero data mix-up', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'corpos-jobs-'));

  const j1 = createClientJobRecord({
    company: 'Aarav & Meera Wedding',
    niche: 'luxury-animated-wedding-microsite',
    serviceCategory: 'wedding',
    clientEmail: 'aarav@example.com',
    recipeId: 'rcp_w1',
    baseDesignSystem: 'editorial',
    workspaceRoot: tmpRoot,
  });
  const j2 = createClientJobRecord({
    company: 'Sahyadri Greens Plots',
    niche: 'builder-plot-availability-map',
    serviceCategory: 'builder_plot',
    clientEmail: 'builder@example.com',
    recipeId: 'rcp_b1',
    baseDesignSystem: 'sleek',
    workspaceRoot: tmpRoot,
  });
  const j3 = createClientJobRecord({
    company: 'Annapurna Caterers',
    niche: 'catering-menu-builder',
    serviceCategory: 'catering',
    clientEmail: 'caterer@example.com',
    recipeId: 'rcp_c1',
    baseDesignSystem: 'terracotta',
    workspaceRoot: tmpRoot,
  });

  assert.notEqual(j1.jobId, j2.jobId);
  assert.notEqual(j2.jobId, j3.jobId);
  assert.notEqual(j1.jobDir, j2.jobDir);
  assert.ok(fs.existsSync(path.join(j1.jobDir, 'job.json')));
  assert.ok(fs.existsSync(path.join(j2.jobDir, 'job.json')));
  assert.ok(fs.existsSync(path.join(j3.jobDir, 'job.json')));

  updateClientJobStatus(j2.jobId, { status: 'PENDING_HYDROGEN', lastError: 'HTTP_503' }, tmpRoot);
  updateClientJobStatus(j1.jobId, { status: 'HYDROGEN_POLISHED', layer4ModelUsed: 'gemini-4-hydrogen' }, tmpRoot);

  const all = listClientJobs(tmpRoot);
  assert.equal(all.length, 3);
  const pending = listClientJobs(tmpRoot, 'PENDING_HYDROGEN');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].company, 'Sahyadri Greens Plots');
  assert.equal(pending[0].clientEmail, 'builder@example.com');

  // Professional status email NEVER exposes internal 503 or AI errors
  const draft = buildProfessionalClientUpdateDraft({
    company: 'Sahyadri Greens Plots',
    serviceCategory: 'builder_plot',
    status: 'PENDING_HYDROGEN',
  });
  assert.doesNotMatch(draft.body, /\b(?:503|API|hydrogen|AI)\b/i);
  assert.match(draft.body, /final visual polish/i);

  fs.rmSync(tmpRoot, { recursive: true, force: true });
});
