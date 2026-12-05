# e2e: long `<select>` lists and the agent

Reproduction for two issues in [e2e-inc/e2e](https://github.com/e2e-inc/e2e), on `@e2e-dev/core` 0.26.1 and `@e2e-dev/web` 0.17.2, Node 26.13.1.

`page.ts` serves one local page with a select of every country `Intl` knows, labelled like real pickers (`🇵🇱 Poland`). On Node 26.13.1 that is 272 countries, Poland the 190th (option 191 after the "Select..." placeholder); other ICU versions can shift these numbers. The server answers GET only, and the agent script aborts every non-GET request.

```sh
npm install
npm run observe    # free: what the agent's screen shows
npm run missing    # free: what the agent is told when it asks for "Poland"
ANTHROPIC_API_KEY=... npm run agent    # paid: ~$0.005 per run with claude-haiku-5-5, RUNS=5 by default
```

## 1. The select is cut at 60 options, silently (`npm run observe`)

```
page: 272 countries, "🇵🇱 Poland" is option 190
agent sees: #n6 combobox "Country of residence"
  60 option lines, the last: #n66 option "🇨🇩 Congo - Kinshasa"
  Poland listed: false
  observation truncated flag: false
```

`MAX_SELECT_OPTIONS = 60` in `packages/web/src/in-page/read-semantics.ts`. Nothing on the select's line or in the observation says that 212 more options exist.

## 2. A label the select does not have is reported as "not actionable" (`npm run missing`)

```
failed after 14761 ms with ACTION_FAILED:
selectOption did not become actionable in time: elementHandle.selectOption: Timeout 14750ms exceeded.
Call log:
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - did not find some options
  ...
```

The select is visible and enabled. The call log has the real cause ("did not find some options"). The headline says something else, and nothing names the option that does exist (`🇵🇱 Poland`).

## 3. The agent (`npm run agent`)

Step: `In the country question, choose "Poland".` What the field held after each run, and the agent's own summary.
