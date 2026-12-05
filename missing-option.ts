// No model, no API key: what the agent is told when it asks for "Poland",
// the name a person would use, while the option reads "🇵🇱 Poland".
import { launch } from '@e2e-dev/core';
import { createAgent } from '@e2e-dev/core/agent';
import { web } from '@e2e-dev/web/engine';
import { serve } from './page.ts';

const site = await serve();
const host = await launch(web(), { app: { url: site.url } });
const session = await host.newSession();
await session.app.open('/');

const executor = {
  name: 'scripted',
  async runStep(ctx: any) {
    const seen = await ctx.observe({ tree: true });
    const id = seen.text.match(/#(n\d+) combobox "Country of residence"/)[1];
    const started = Date.now();
    try {
      await ctx.actions.select({ id }, 'Poland');
      console.log('selected');
    } catch (error: any) {
      console.log(`failed after ${Date.now() - started} ms with ${error.code}:`);
      console.log(String(error.message)); // the whole text, as the agent's tool result carries it
    }
    return { status: 'passed', summary: 'scripted' };
  },
};
await createAgent(session, { executor } as any).act('Choose Poland');
await session.close();
await host.close();
site.close();
