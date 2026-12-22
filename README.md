# sse-stream-lite

Parse Server-Sent Events from OpenAI, Anthropic and Gemini streaming APIs. Works with fetch, Node and the browser.

Zero dependencies. ESM, with TypeScript types. Node 18+.

```sh
npm install sse-stream-lite
```

## Usage

```js
import { events, json } from "sse-stream-lite";

const res = await fetch(url, { method: "POST", headers, body });

for await (const chunk of json(res)) {          // parsed JSON per data line, stops at [DONE]
  process.stdout.write(chunk.choices[0].delta.content ?? "");
}

for await (const e of events(res)) console.log(e.event, e.data);   // raw events
```

`SSEParser` is also exported for manual `push(chunk)` / `end()` use.

## License

MIT, by Ahmad Hassan Khan (Hassan AI Labs).
