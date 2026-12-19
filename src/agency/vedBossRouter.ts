let _fs: any, _path: any, _execFileSync: any;
async function loadNodeDeps() {
  if (!_fs) {
    _fs = (await import('node:fs')).default;
    _path = (await import('node:path')).default;
    _execFileSync = (await import('node:child_process')).execFileSync;
  }
}

export type VedBossActionName =
  | 'add_agency_demo'
  | 'edit_agency_site'
  | 'revise_site'
  | 'manage_care'
  | 'boss_dispatch';

export const VED_BOSS_ACTIONS: ReadonlySet<string> = new Set<VedBossActionName>([
  'add_agency_demo',
  'edit_agency_site',
  'revise_site',
  'manage_care',
  'boss_dispatch',
]);

export function isVedBossAction(action: string): action is VedBossActionName {
  return VED_BOSS_ACTIONS.has(action);
}

const GEMINI_CHAIN = [
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

function getGeminiKey(): string {
  return String(
    process.env.CORPOS_GEMINI_KEY ||
      process.env.GEMINI_API_KEY ||
      process.env.CORPOS_GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.VITE_GEMINI_API_KEY ||
      '',
  ).trim();
}

async function callGeminiHtml(prompt: string, maxTokens = 8192): Promise<string> {
  const apiKey = getGeminiKey();
  if (!apiKey) throw new Error('Gemini API key missing in .env');
  let lastErr = 'All Gemini models failed';
  for (const model of GEMINI_CHAIN) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.35, maxOutputTokens: maxTokens },
          }),
          signal: AbortSignal.timeout(45_000),
        },
      );
      if (!resp.ok) {
        lastErr = `${model} HTTP ${resp.status}`;
        continue;
      }
      const data: any = await resp.json().catch(() => ({}));
      const raw = (data?.candidates?.[0]?.content?.parts || [])
        .map((p: any) => p.text || '')
        .join('')
        .trim();
      if (raw.length > 200) {
        return raw.replace(/^```html?\s*/i, '').replace(/\s*```$/i, '').trim();
      }
    } catch (e: any) {
      lastErr = `${model}: ${e?.message || e}`;
    }
  }
  throw new Error(lastErr);
}

async function notifyOwnerTelegram(text: string): Promise<boolean> {
  const token = String(process.env.CORPOS_TELEGRAM_BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.CORPOS_TELEGRAM_CHAT_ID || process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return false;
  try {
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 3800) }),
      signal: AbortSignal.timeout(10_000),
    });
    return resp.ok;
  } catch {
    return false;
  }
}

function slugify(input: string, fallback = 'custom-demo'): string {
  const s = String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || `${fallback}-${Date.now().toString(36)}`;
}

function backupFile(rootDir: string, filePath: string, label: string): string | null {
  if (!_fs.existsSync(filePath)) return null;
  const dir = _path.join(rootDir, '.corpos', 'backups');
  _fs.mkdirSync(dir, { recursive: true });
  const dst = _path.join(dir, `${label}-${Date.now()}.html`);
  _fs.copyFileSync(filePath, dst);
  return dst;
}

function appendDemoCardToAgencyHtml(
  agencyHtml: string,
  opts: { slug: string; title: string; subtitle: string; badge: string },
): { html: string; inserted: boolean } {
  const href = `./demos/${opts.slug}.html`;
  if (agencyHtml.includes(href)) return { html: agencyHtml, inserted: false };
  const card = `
        <a href="${href}" target="_blank" rel="noopener" class="demo-card" style="display:block;padding:18px;border-radius:16px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.04);text-decoration:none;color:inherit;margin-top:12px;">
          <div style="font-size:12px;opacity:0.75;margin-bottom:6px;">${opts.badge} · Illustrative Demo</div>
          <div style="font-size:18px;font-weight:700;margin-bottom:6px;">${opts.title}</div>
          <div style="font-size:13px;opacity:0.85;">${opts.subtitle}</div>
        </a>`;
  // Insert cleanly right after the last existing ./demos/*.html link block if found
  const markerIdx = agencyHtml.lastIndexOf('demos/real-estate-showcase.html');
  if (markerIdx !== -1) {
    const closeCard = agencyHtml.indexOf('</a>', markerIdx);
    if (closeCard !== -1) {
      const insertAt = closeCard + 4;
      return {
        html: agencyHtml.slice(0, insertAt) + card + agencyHtml.slice(insertAt),
        inserted: true,
      };
    }
  }
  const bodyEnd = agencyHtml.lastIndexOf('</body>');
  if (bodyEnd !== -1) {
    return {
      html: agencyHtml.slice(0, bodyEnd) + `<section style="max-width:960px;margin:24px auto;padding:0 16px;">${card}</section>` + agencyHtml.slice(bodyEnd),
      inserted: true,
    };
  }
  return { html: agencyHtml, inserted: false };
}

export async function executeVedBossAction(opts: {
  action: VedBossActionName;
  params: Record<string, unknown>;
  rawCommand: string;
  rootDir?: string;
}): Promise<{ ok: boolean; replyMr: string; replyEn: string; details: Record<string, unknown> }> {
  await loadNodeDeps();
  const rootDir = _path.resolve(opts.rootDir || process.cwd());
  const p = opts.params || {};

  // 1) BUILD NEW CUSTOM SHOWCASE DEMO + ADD TO public/demos & public/agency.html
  if (opts.action === 'add_agency_demo') {
    const title = String(p.title || p.businessName || 'Custom Showcase Demo').trim();
    const niche = String(p.niche || 'business').trim();
    const instructions = String(p.instructions || p.styleNotes || opts.rawCommand).trim();
    const slug = slugify(String(p.slug || title), 'custom-demo');

    let vaultHint = '';
    try {
      const { selectDesignVaultDirective } = await import('./designVaultSelector.ts');
      vaultHint = selectDesignVaultDirective({ niche, businessName: title, rootDir });
    } catch {
      // Optional vault enrichment
    }

    const prompt = [
      'Build a single-file, production-grade responsive HTML5 website (inline CSS + vanilla JS, Google Fonts allowed).',
      `Title: ${title}`,
      `Niche: ${niche}`,
      `Founder Exact Design Instructions: ${instructions}`,
      'Include an honest subtle "Illustrative Demo" badge in the footer. Zero placeholder lorem ipsum. Smooth micro-animations and mobile-first layout.',
      vaultHint ? `\nDesign & Motion Vault Directive:\n${vaultHint}` : '',
      '\nReturn ONLY complete <!DOCTYPE html>...</html> with no markdown fences.',
    ].join('\n');

    const html = await callGeminiHtml(prompt, 8192);
    const demosDir = _path.join(rootDir, 'public', 'demos');
    _fs.mkdirSync(demosDir, { recursive: true });
    const outPath = _path.join(demosDir, `${slug}.html`);
    _fs.writeFileSync(outPath, html, 'utf8');

    const agencyPath = _path.join(rootDir, 'public', 'agency.html');
    let addedToAgency = false;
    if (_fs.existsSync(agencyPath)) {
      backupFile(rootDir, agencyPath, 'agency-before-demo');
      const agencyHtml = _fs.readFileSync(agencyPath, 'utf8');
      const updated = appendDemoCardToAgencyHtml(agencyHtml, {
        slug,
        title,
        subtitle: instructions.slice(0, 120),
        badge: niche.toUpperCase(),
      });
      if (updated.inserted) {
        _fs.writeFileSync(agencyPath, updated.html, 'utf8');
        addedToAgency = true;
      }
    }

    await notifyOwnerTelegram(
      `✨ वेदने नवीन डेमो तयार केला!\n• नाव: ${title}\n• फाईल: public/demos/${slug}.html (${html.length} bytes)\n• Agency डेमो गॅलरीत ॲड: ${addedToAgency ? 'हो ✅' : 'आधीपासून आहे'}\n\nलाईव्ह पुश करण्यासाठी मला सांग "पुश कर" किंवा टर्मक्सवर git push कर.`,
    );

    return {
      ok: true,
      replyMr: `झालं Boss! ${title} चा नवीन डेमो तयार करून डेमो सेक्शनमध्ये ॲड केला आहे आणि टेलिग्रामवर डिटेल्स पाठवलेत. चेक करून लाईव्ह पुश करायचं सांगितलंस की लगेच करू.`,
      replyEn: `Done Boss! Built ${title} demo, added it to the agency demo section, and sent details to Telegram. Tell me when you want to push it live.`,
      details: { slug, file: `public/demos/${slug}.html`, bytes: html.length, addedToAgency },
    };
  }

  // 2) SAFE STAGED EDIT OF OWN AGENCY SITE (public/agency.html -> public/agency-preview.html)
  if (opts.action === 'edit_agency_site') {
    const agencyPath = _path.join(rootDir, 'public', 'agency.html');
    if (!_fs.existsSync(agencyPath)) {
      return {
        ok: false,
        replyMr: 'agency.html फाईल सापडली नाही Boss.',
        replyEn: 'agency.html was not found.',
        details: {},
      };
    }
    const changeReq = String(p.instructions || p.changes || opts.rawCommand).trim();
    const applyDirect = Boolean(p.applyDirectly);
    const backup = backupFile(rootDir, agencyPath, 'agency-edit');
    const currentHtml = _fs.readFileSync(agencyPath, 'utf8');

    const prompt = [
      'You are editing CorpOS Digital Studio agency website HTML (public/agency.html).',
      `Founder requested change: ${changeReq}`,
      'STRICT RULES:',
      '- Preserve all existing links (/privacy.html, /terms.html, /refund.html, ./demos/*.html) and contact email praduman.studio@gmail.com.',
      '- Preserve existing pricing integrity unless the founder explicitly asked to change a price.',
      '- Apply ONLY the requested design/copy/color/section changes cleanly.',
      '- Return ONLY complete <!DOCTYPE html>...</html> with no markdown fences.',
      '\nCURRENT HTML:\n',
      currentHtml,
    ].join('\n');

    const updatedHtml = await callGeminiHtml(prompt, 12000);
    const targetPath = applyDirect
      ? agencyPath
      : _path.join(rootDir, 'public', 'agency-preview.html');
    _fs.writeFileSync(targetPath, updatedHtml, 'utf8');

    await notifyOwnerTelegram(
      `🛠️ एजन्सी वेबसाईट एडिट तयार!\n• बदल: ${changeReq.slice(0, 200)}\n• बॅकअप सेव्ह: ${backup ? _path.basename(backup) : 'N/A'}\n• सेव्ह लोकेशन: ${applyDirect ? 'public/agency.html (Direct)' : 'public/agency-preview.html (Safe Preview)'}`,
    );

    return {
      ok: true,
      replyMr: applyDirect
        ? `Boss, एजन्सी वेबसाईटमध्ये तुझा बदल सेफ बॅकअप घेऊन सेव्ह केला आहे. टेलिग्रामवर डिटेल्स पाठवलेत.`
        : `Boss, तुझ्या एजन्सी साईटचा नवीन प्रिव्ह्यू सेफ बॅकअप घेऊन तयार ठेवला आहे (agency-preview.html). ओके म्हणाल्यावर मुख्य साईटवर लाईव्ह करू!`,
      replyEn: `Boss, saved your agency site update with an automatic backup and sent details to Telegram.`,
      details: { targetFile: _path.relative(rootDir, targetPath), backup, bytes: updatedHtml.length },
    };
  }

  // 3) REVISE EXISTING DEMO OR CLIENT WEBSITE
  if (opts.action === 'revise_site') {
    const targetName = slugify(String(p.slug || p.businessName || ''), '');
    const instructions = String(p.instructions || p.changes || opts.rawCommand).trim();
    const demosDir = _path.join(rootDir, 'public', 'demos');
    const files = _fs.existsSync(demosDir) ? _fs.readdirSync(demosDir).filter((f) => f.endsWith('.html')) : [];
    const match =
      files.find((f) => targetName && f.toLowerCase().includes(targetName)) ||
      files.find((f) => instructions.toLowerCase().includes(f.replace('.html', '').split('-')[0]));

    if (!match) {
      return {
        ok: false,
        replyMr: `कोणती वेबसाईट बदलायची ते नक्की नाव सांग Boss (उदा. hotel-qr-menu, clinic-token-pass, salon-gym-booking).`,
        replyEn: `Please tell me which site slug to revise (e.g. hotel-qr-menu, clinic-token-pass).`,
        details: { availableDemos: files },
      };
    }

    const filePath = _path.join(demosDir, match);
    const backup = backupFile(rootDir, filePath, `revise-${match.replace('.html', '')}`);
    const existingHtml = _fs.readFileSync(filePath, 'utf8');

    const prompt = [
      `Revise this website HTML (${match}) according to the founder's exact instructions.`,
      `Revision Instructions: ${instructions}`,
      'Keep the site fast, responsive, polished, and complete. Return ONLY complete <!DOCTYPE html>...</html> with no markdown fences.',
      '\nCURRENT HTML:\n',
      existingHtml,
    ].join('\n');

    const revisedHtml = await callGeminiHtml(prompt, 10000);
    if (!revisedHtml || revisedHtml.length < 500 || !/<!doctype\s+html/i.test(revisedHtml) || !/<\/html>/i.test(revisedHtml)) {
      throw new Error('Revised HTML validation failed (incomplete or empty LLM response); original demo preserved.');
    }
    const tmpHtmlPath = `${filePath}.tmp.${process.pid}`;
    _fs.writeFileSync(tmpHtmlPath, revisedHtml, 'utf8');
    _fs.renameSync(tmpHtmlPath, filePath);

    await notifyOwnerTelegram(
      `🎨 साईट रिव्हिजन पूर्ण!\n• फाईल: public/demos/${match}\n• बदल: ${instructions.slice(0, 200)}\n• बॅकअप: ${backup ? _path.basename(backup) : 'N/A'}`,
    );

    return {
      ok: true,
      replyMr: `झालं Boss! ${match} मध्ये तुझे बदल करून सेव्ह केलेत आणि जुन्या फाईलचा बॅकअपही ठेवला आहे. टेलिग्रामवर अपडेट पाठवलाय.`,
      replyEn: `Done Boss! Revised ${match} with an automatic backup and sent a Telegram update.`,
      details: { file: `public/demos/${match}`, backup, bytes: revisedHtml.length },
    };
  }

  // 4) MONTHLY CARE CLI BRIDGE (list | sweep | renew | pause)
  if (opts.action === 'manage_care') {
    const sub = String(p.subcommand || 'list').toLowerCase().trim();
    const allowed = new Set(['list', 'sweep', 'renew', 'pause']);
    const cmd = allowed.has(sub) ? sub : 'list';
    const args = ['--env-file=.env', 'cli.mjs', 'care', cmd];
    if ((cmd === 'renew' || cmd === 'pause') && p.target) {
      args.push(String(p.target).trim());
      if (cmd === 'renew' && p.utr) args.push(String(p.utr).trim());
    }
    const out = _execFileSync(process.execPath, args, { cwd: rootDir, encoding: 'utf8', timeout: 25_000 }).trim();
    await notifyOwnerTelegram(`💼 Monthly Care (${cmd}):\n${out.slice(0, 1500)}`);
    return {
      ok: true,
      replyMr: `Boss, Monthly Care (${cmd}) चेक करून रिझल्ट टेलिग्रामवर पाठवला आहे.`,
      replyEn: `Boss, ran Monthly Care (${cmd}) and sent the result to Telegram.`,
      details: { command: cmd, output: out.slice(0, 1500) },
    };
  }

  // 5) UNIVERSAL BOSS DISPATCH (Team Orders / Safe Status / Live Push Request)
  const dept = String(p.department || 'Operations').trim();
  const taskText = String(p.instruction || opts.rawCommand).trim();
  const tasksPath = _path.join(rootDir, '.corpos', 'ved-boss-orders.json');
  _fs.mkdirSync(_path.dirname(tasksPath), { recursive: true });
  let prev = [];
  if (_fs.existsSync(tasksPath)) {
    try {
      const parsed = JSON.parse(_fs.readFileSync(tasksPath, 'utf8') || '[]');
      prev = Array.isArray(parsed) ? parsed : [];
    } catch { prev = []; }
  }
  const order = {
    id: `boss_${Date.now()}`,
    department: dept,
    instruction: taskText,
    status: 'DISPATCHED_VIA_VED',
    createdAt: new Date().toISOString(),
  };
  prev.unshift(order);
  const tmpTasksPath = `${tasksPath}.tmp.${process.pid}`;
  _fs.writeFileSync(tmpTasksPath, JSON.stringify(prev.slice(0, 100), null, 2), 'utf8');
  _fs.renameSync(tmpTasksPath, tasksPath);
  await notifyOwnerTelegram(`📋 Ved Boss Order (${dept}):\n${taskText}`);

  return {
    ok: true,
    replyMr: `ओके Boss! ही ऑर्डर ${dept} टीमकडे नोंदवून टेलिग्रामवर कन्फर्मेशन पाठवलं आहे.`,
    replyEn: `Got it Boss! Dispatched your order to ${dept} and logged confirmation on Telegram.`,
    details: { order },
  };
}
