// No model, no API key: prints the select as the agent's screen shows it.
import { launch } from '@e2e-dev/core';
import { createAgent } from '@e2e-dev/core/agent';
import { web } from '@e2e-dev/web/engine';
import { COUNTRIES, POLAND_POSITION, serve } from './page.ts';

const site = await serve();
const host = await launch(web(), { app: { url: site.url } });
const session = await host.newSession();
await session.app.open('/');

// A custom executor stands in for the model: it only reads what the model would read.
const executor = {
  name: 'observe-only',
  async runStep(ctx: any) {
    const seen = await ctx.observe({ tree: true });
    const lines: string[] = seen.text.split('\n');
    const select = lines.findIndex((l) => l.includes('combobox "Country of residence"'));
    const listed = lines.slice(select + 1).filter((l) => /^\s*#n\d+ option /.test(l));
    console.log(`page: ${COUNTRIES.length} countries, "🇵🇱 Poland" is option ${POLAND_POSITION}`);
    console.log(`agent sees: ${lines[select].trim()}`);
    console.log(`  ${listed.length} option lines, the last: ${listed.at(-1)?.trim()}`);
    console.log(`  Poland listed: ${listed.some((l) => l.includes('Poland'))}`);
    console.log(`  observation truncated flag: ${seen.truncated}`);
    return { status: 'passed', summary: 'observed' };
  },
};
await createAgent(session, { executor } as any).act('Look at the form');
await session.close();
await host.close();
site.close();
