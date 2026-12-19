import { processNewInboundInquiries } from '../src/agency/inboundInquiryResponder.ts';

const INTERVAL_MS = 20_000;
let running = false;

console.log(`[meera-fast] 24/7 Fast Gmail Watcher started (polling every ${INTERVAL_MS / 1000}s)`);

async function tick() {
  if (running) return;
  running = true;
  try {
    const res = await processNewInboundInquiries({ env: process.env, maxMessages: 8 });
    if (res.replied > 0 || res.queuedForApproval > 0 || res.errors.length > 0) {
      console.log(`[meera-fast] checked=${res.checked} replied=${res.replied} queued=${res.queuedForApproval} skipped=${res.skipped} errors=${res.errors.join('; ')}`);
    }
  } catch (err) {
    console.error('[meera-fast] tick error:', err instanceof Error ? err.message : String(err));
  } finally {
    running = false;
  }
}

void tick();
setInterval(() => { void tick(); }, INTERVAL_MS);
