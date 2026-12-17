import fs from 'node:fs';
import path from 'node:path';
import { searchMonidLinkedInPeople, findMonidWorkEmail } from '../src/integrations/monidClient.ts';

const args = process.argv.slice(2);
const getArg = (flag, fallback = '') => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const title = getArg('--title', 'Founder');
const location = getArg('--location', 'Pune');
const company = getArg('--company', '');
const keywords = getArg('--keywords', '');
const limit = Number(getArg('--limit', '5')) || 5;
const withEmail = args.includes('--with-email');

const res = await searchMonidLinkedInPeople({ title, company, location, keywords }, { limit });
if (!res.ok) {
  console.error('LinkedIn search failed:', res.error);
  process.exit(1);
}

const enriched = [];
for (const person of res.people) {
  let emailInfo = null;
  if (withEmail && person.linkedinUrl) {
    const e = await findMonidWorkEmail({ url: person.linkedinUrl });
    if (e.ok && e.email) {
      emailInfo = { email: e.email, verified: e.verified, domain: e.employerDomain };
    }
  }
  enriched.push({ ...person, emailInfo });
}

fs.mkdirSync('data', { recursive: true });
const outFile = path.join('data', 'monid-leads.json');
fs.writeFileSync(outFile, JSON.stringify({ generatedAt: new Date().toISOString(), query: { title, location, company, keywords }, leads: enriched }, null, 2) + '\n', 'utf8');
console.log('Saved', enriched.length, 'leads to', outFile);
for (const l of enriched) {
  console.log('-', l.name, '|', l.title, '@', l.company, '|', l.emailInfo ? l.emailInfo.email + (l.emailInfo.verified ? ' (verified)' : '') : 'no-email-lookup');
}
