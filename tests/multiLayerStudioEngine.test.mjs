import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildMultiLayerWebsite,
  runDeterministicCodeAndIdGate,
} from '../src/agency/multiLayerStudioEngine.ts';

const VALID_SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sahyadri Greens NA Plots</title>
  <style>body{margin:0;background:#111;color:#f5f5f0;font-family:Georgia,serif;} .cta{padding:12px 24px;background:#1a1a1a;color:#fff;}</style>
</head>
<body>
  <header><nav><a href="#plots">Plots</a><a href="#emi">EMI</a></nav></header>
  <main>
    <section id="plots"><h1>Sahyadri Greens NA Plots</h1><p>1500 sq.ft NA Plot ₹24 Lakh</p><button id="calcBtn" class="cta">Calculate EMI</button></section>
    <section id="emi"><div id="emiOut">₹16,500</div></section>
  </main>
  <script>
    const btn = document.getElementById('calcBtn');
    const out = document.getElementById('emiOut');
    if (btn && out) { btn.addEventListener('click', () => { out.textContent = '₹16,500'; }); }
  </script>
</body>
</html>`;

test('Layer 3 deterministic gate catches JS syntax errors and missing DOM IDs', () => {
  const broken = VALID_SAMPLE_HTML.replace("getElementById('calcBtn')", "getElementById('ghostButton')");
  const res = runDeterministicCodeAndIdGate(broken, {
    company: 'Sahyadri Greens',
    niche: 'builder-plot-availability-map',
    services: ['1500 sq.ft NA Plot ₹24 Lakh'],
  });
  assert.ok(res.missingDomIds.includes('ghostButton'));
  assert.ok(res.hardFails.includes('DEAD_DOM_ID_REFERENCE'));

  const badJs = VALID_SAMPLE_HTML.replace("out.textContent = '₹16,500';", "out.textContent = '₹16,500");
  const res2 = runDeterministicCodeAndIdGate(badJs, { company: 'Sahyadri Greens', niche: 'builder-plot-availability-map' });
  assert.ok(res2.jsSyntaxErrors.length >= 1);
  assert.ok(res2.hardFails.includes('JS_SYNTAX_ERROR'));
});

test('Full 5-Layer Pro build executes Layers 1->2->3->4(hydrogen)->5 and applies surgical patch', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'corpos-ml-'));
  const outPath = path.join(tmpDir, 'plot.html');
  const calls = [];

  const result = await buildMultiLayerWebsite({
    company: 'Sahyadri Greens NA Plots',
    niche: 'builder-plot-availability-map',
    city: 'Pune & Satara',
    services: ['1500 sq.ft NA Plot ₹24 Lakh'],
    mode: 'pro',
    outPath,
    modelCaller: async (req) => {
      calls.push({ layer: req.layer, model: req.model, thinking: req.thinkingMode });
      if (req.layer === 1) {
        return JSON.stringify({
          headline: 'Sahyadri Greens NA Plots',
          subheadline: 'RERA Approved NA Plots in Pune & Satara',
          sections: ['Hero', 'Plots', 'EMI'],
          groundedOffers: ['1500 sq.ft NA Plot ₹24 Lakh'],
          interactiveSpec: 'Plot Grid + EMI',
          primaryCta: 'Book Site Visit',
        });
      }
      if (req.layer === 2) return VALID_SAMPLE_HTML;
      if (req.layer === 4) {
        return JSON.stringify({
          verdict: 'PATCH',
          summary: 'Upgraded CTA copy for higher buyer clarity',
          patches: [{ find: 'Calculate EMI', replace: 'Recalculate Monthly EMI' }],
        });
      }
      return '';
    },
  });

  assert.equal(result.ok, true);
  assert.equal(result.rolledBackFromLayer4, false);
  assert.equal(calls[0].model, 'gemini-3.5-flash-lite');
  assert.equal(calls[1].model, 'gemini-3.8-flash');
  assert.equal(calls[2].model, 'gemini-4-hydrogen');
  assert.equal(calls[2].thinking, 'high');
  assert.ok(result.html.includes('Recalculate Monthly EMI'));
  assert.ok(result.checkpointPath && fs.existsSync(result.checkpointPath));
  assert.ok(fs.existsSync(outPath));
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Safety Pin: Auto-Rollbacks to Layer 2 Checkpoint if Layer 4 breaks JS or hits HTTP 503', async () => {
  const result = await buildMultiLayerWebsite({
    company: 'Annapurna Caterers',
    niche: 'catering-menu-builder',
    services: ['Classic Thali ₹450'],
    mode: 'pro',
    disableMotion: true,
    modelCaller: async (req) => {
      if (req.layer === 1) throw new Error('HTTP_503'); // Layer 1 fallback test
      if (req.layer === 2) return VALID_SAMPLE_HTML;
      if (req.layer === 4) {
        // Layer 4 tries to introduce broken JS
        return JSON.stringify({
          verdict: 'PATCH',
          summary: 'Broken edit',
          patches: [{ find: "out.textContent = '₹16,500';", replace: "out.textContent = '₹16,500" }],
        });
      }
      return '';
    },
  });

  assert.equal(result.ok, true);
  assert.equal(result.rolledBackFromLayer4, true);
  assert.equal(result.finalGate.jsSyntaxErrors.length, 0);
  assert.ok(result.html.includes('Calculate EMI'));
});

test('Fast mode skips Layer 4 (gemini-4-hydrogen) for ₹999 quick builds', async () => {
  const layersCalled = [];
  const result = await buildMultiLayerWebsite({
    company: 'Quick Local Shop',
    niche: 'local-business',
    mode: 'fast',
    disableMotion: true,
    modelCaller: async (req) => {
      layersCalled.push(req.layer);
      if (req.layer === 1) return '{"headline":"Quick","sections":["Hero"]}';
      return VALID_SAMPLE_HTML;
    },
  });
  assert.equal(result.ok, true);
  assert.deepEqual(layersCalled, [1, 2]);
});
