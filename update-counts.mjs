// Run with Node 18+ once a day: node update-counts.mjs index.html
import { readFile, writeFile } from 'node:fs/promises';
const file = process.argv[2] ?? 'index.html';
let html = await readFile(file, 'utf8');
for (const [, code] of [...html.matchAll(/data-code="(\w+)"/g)]) {
  try {
    const res = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`);
    const n = res.ok && (await res.json()).approximate_member_count;
    if (!n) { console.warn(`${code}: kept old count (HTTP ${res.status})`); continue; }
    html = html.replace(new RegExp(`(data-code="${code}">[^<]*?)\\d+ members`), `$1${n} members`);
    console.log(`${code}: ${n} members`);
  } catch (e) { console.warn(`${code}: kept old count (${e.message})`); }
}
await writeFile(file, html);
