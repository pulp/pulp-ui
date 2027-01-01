import { UploadAPI } from '../api/upload';
import { parsePulpIDFromURL } from './parse-pulp-id';

// Pulp's stock nginx config rejects request bodies over 10 MB, so stay below
// that with some room for the multipart envelope.
export const CHUNK_SIZE = 8 * 1024 * 1024;

interface Options {
  chunkSize?: number;
  onProgress?: (uploadedBytes: number) => void;
  signal?: AbortSignal;
}

// Uploads a file in chunks, returns the pulp_href of the finished upload.
// A failed or aborted upload is deleted, so it does not keep taking up space.
export async function uploadFile(
  file: Blob,
  { chunkSize = CHUNK_SIZE, onProgress, signal }: Options = {},
): Promise<string> {
  const { size } = file;
  const {
    data: { pulp_href },
  } = await UploadAPI.create(size);
  const id = parsePulpIDFromURL(pulp_href);

  try {
    for (let start = 0; start < size; start += chunkSize) {
      signal?.throwIfAborted();

      const end = Math.min(start + chunkSize, size);
      await UploadAPI.putChunk(
        id,
        file.slice(start, end),
        { start, end, size },
        signal,
      );
      onProgress?.(end);
    }

    signal?.throwIfAborted();
  } catch (e) {
    // best effort, the original error is the one worth reporting
    await UploadAPI.delete(id).catch(() => null);
    throw e;
  }

  return pulp_href;
}
