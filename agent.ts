// PAID (small): the real agent on the same page. Needs ANTHROPIC_API_KEY.
// Default model claude-haiku-5-5; RUNS=5 by default; every non-GET request is aborted.
import { launch } from '@e2e-dev/core';
import { createAgent } from '@e2e-dev/core/agent';
import { web } from '@e2e-dev/web/engine';
import { anthropic } from '@ai-sdk/anthropic';
import { serve } from './page.ts';

const RUNS = Number(process.env.RUNS ?? 5);
const model = anthropic(process.env.MODEL ?? 'claude-haiku-5-5');
const site = await serve();
const host = await launch(web(), { app: { url: site.url } });
const tally = { correct: 0, wrong: 0, empty: 0 };
for (let run = 1; run <= RUNS; run++) {
  const session = await host.newSession();
  await session.browser.route('**/*', (r: any) => (r.request.method === 'GET' ? r.continue() : r.abort()));
  await session.app.open('/');
  const agent = createAgent(session, { model, maxSteps: 8, maxModelCalls: 8 } as any);
  let outcome: string;
  try { outcome = `passed: ${(await agent.act('In the country question, choose "Poland".')).summary}`; }
  catch (error: any) { outcome = `${error.code}: ${String(error.message).split('\n')[0]}`; }
  const value = await session.browser.evaluate(() => (document.getElementById('country') as HTMLSelectElement).value);
  const verdict = value === 'PL' ? 'correct' : value === '' ? 'empty' : 'wrong';
  tally[verdict]++;
  console.log(`run ${run}: field=${JSON.stringify(value)} (${verdict})\n  ${outcome.slice(0, 300)}`);
  await session.close();
}
console.log(tally);
await host.close();
site.close();
