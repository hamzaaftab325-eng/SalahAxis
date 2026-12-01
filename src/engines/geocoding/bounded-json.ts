import { GeocodeError } from "./types";

export async function boundedJson(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
  status = 502,
  signal?: AbortSignal,
) {
  if (!body) throw new GeocodeError(status, "invalid-json-body");
  const reader = body.getReader();
  const abort = () => {
    void reader.cancel().catch(() => {});
  };
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) abort();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (signal?.aborted)
        throw new GeocodeError(status === 400 ? 408 : 504, "body-read-timeout");
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        throw new GeocodeError(status, "json-body-too-large");
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof GeocodeError) throw error;
    throw new GeocodeError(status, "invalid-json-body");
  } finally {
    signal?.removeEventListener("abort", abort);
    reader.releaseLock();
  }
}
