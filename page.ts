// A local page with one long select: every country Intl knows, as "🇵🇱 Poland".
// Poland sits past option 60. Nothing is sent anywhere: the server answers GET only.
import { createServer } from 'node:http';

const names = new Intl.DisplayNames(['en'], { type: 'region' });
export const COUNTRIES: { code: string; label: string }[] = [];
for (let a = 65; a <= 90; a++) {
  for (let b = 65; b <= 90; b++) {
    const code = String.fromCharCode(a, b);
    let name: string | undefined;
    try { name = names.of(code); } catch { continue; }
    if (!name || name === code || /Region|Union|Nations|Eurozone|Pseudo|Outlying|Unknown/.test(name)) continue;
    const flag = String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
    COUNTRIES.push({ code, label: `${flag} ${name}` });
  }
}
COUNTRIES.sort((x, y) => x.label.slice(5).localeCompare(y.label.slice(5)));

const options = COUNTRIES.map((c) => `<option value="${c.code}">${c.label}</option>`).join('');
const html = `<!doctype html><meta charset="utf-8"><title>Apply</title>
<form><h1>Apply</h1>
<label for="name">Full name</label><input id="name">
<label for="country">Country of residence</label>
<select id="country"><option value="">Select...</option>${options}</select>
</form>`;

export async function serve(): Promise<{ url: string; close: () => void }> {
  const server = createServer((_req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address() as { port: number };
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

export const POLAND_POSITION = COUNTRIES.findIndex((c) => c.code === 'PL') + 1;
