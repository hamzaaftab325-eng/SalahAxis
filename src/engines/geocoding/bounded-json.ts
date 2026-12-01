import { GeocodeError } from "./types";

export async function boundedJson(
  body: ReadableStream<Uint8Array> | null,
  maxBytes: number,
  status = 502,
) {
  if (!body) throw new GeocodeError(status, "invalid-json-body");
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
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
    reader.releaseLock();
  }
}
