export interface SSEEvent { event: string; data: string; id?: string }
export class SSEParser { push(chunk: string): SSEEvent[]; end(): SSEEvent[] }
type Source = Response | ReadableStream<Uint8Array> | AsyncIterable<string | Uint8Array>;
export function events(src: Source): AsyncGenerator<SSEEvent>;
export function json<T = any>(src: Source): AsyncGenerator<T>;
export default events;
