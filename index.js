// Parse Server-Sent Events (OpenAI, Anthropic, Gemini streams) from a fetch Response or any async iterable of chunks.
export class SSEParser {
  constructor() { this.buf = ''; this.ev = { event: 'message', data: [], id: undefined }; }
  push(chunk) {
    this.buf += chunk; const out = [];
    let m;
    while ((m = this.buf.match(/\r\n|\n|\r/))) {
      const line = this.buf.slice(0, m.index); this.buf = this.buf.slice(m.index + m[0].length);
      if (line === '') { const e = this.#flush(); if (e) out.push(e); continue; }
      if (line[0] === ':') continue;
      const k = line.indexOf(':'); const f = k < 0 ? line : line.slice(0, k);
      let v = k < 0 ? '' : line.slice(k + 1); if (v[0] === ' ') v = v.slice(1);
      if (f === 'data') this.ev.data.push(v); else if (f === 'event') this.ev.event = v; else if (f === 'id') this.ev.id = v;
    }
    return out;
  }
  end() { const e = this.buf ? this.push('\n\n') : [this.#flush()].filter(Boolean); return e; }
  #flush() {
    if (!this.ev.data.length) { this.ev = { event: 'message', data: [], id: undefined }; return null; }
    const e = { event: this.ev.event, data: this.ev.data.join('\n'), id: this.ev.id }; this.ev = { event: 'message', data: [], id: undefined }; return e;
  }
}
async function* chunks(src) {
  const body = src && src.body ? src.body : src;
  if (body && typeof body.getReader === 'function') {
    const r = body.getReader(), d = new TextDecoder();
    try { for (;;) { const { done, value } = await r.read(); if (done) break; yield d.decode(value, { stream: true }); } } finally { r.releaseLock?.(); }
  } else { const d = new TextDecoder(); for await (const c of body) yield typeof c === 'string' ? c : d.decode(c, { stream: true }); }
}
export async function* events(src) {
  const p = new SSEParser();
  for await (const c of chunks(src)) for (const e of p.push(c)) yield e;
  for (const e of p.end()) yield e;
}
// Yields parsed JSON of each data line; stops at "[DONE]".
export async function* json(src) {
  for await (const e of events(src)) { if (e.data === '[DONE]') return; try { yield JSON.parse(e.data); } catch { /* skip non-JSON */ } }
}
export default events;
