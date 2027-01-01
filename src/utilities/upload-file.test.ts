import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UploadAPI } from '../api/upload';
import { uploadFile } from './upload-file';

vi.mock('../api/upload', () => ({
  UploadAPI: { create: vi.fn(), delete: vi.fn(), putChunk: vi.fn() },
}));
vi.mock('./parse-pulp-id', () => ({
  parsePulpIDFromURL: (url: string) => url.split('/').at(-2),
}));

const id = '0be64cb4-3b7e-4a6b-b35d-c3b589923a90';
const href = `/pulp/api/v3/uploads/${id}/`;

describe('Unit: uploadFile', { tags: ['unit'] }, () => {
  const file = new Blob(['0123456789']);
  let received: string[];

  beforeEach(() => {
    received = [];
    vi.clearAllMocks();
    vi.mocked(UploadAPI.create).mockResolvedValue({
      data: { pulp_href: href },
    });
    vi.mocked(UploadAPI.delete).mockResolvedValue({});
    vi.mocked(UploadAPI.putChunk).mockImplementation(
      async (_id, chunk, { start, end, size }) => {
        received.push(`${start}-${end}/${size} ${await chunk.text()}`);
      },
    );
  });

  it('sends every byte once, in order, and reports progress', async () => {
    const onProgress = vi.fn();

    await expect(
      uploadFile(file, { chunkSize: 4, onProgress }),
    ).resolves.toStrictEqual(href);

    expect(UploadAPI.create).toHaveBeenCalledWith(10);
    expect(received).toStrictEqual([
      '0-4/10 0123',
      '4-8/10 4567',
      '8-10/10 89',
    ]);
    expect(onProgress.mock.calls).toStrictEqual([[4], [8], [10]]);
    expect(UploadAPI.delete).not.toHaveBeenCalled();
  });

  it('deletes the upload and rejects when a chunk fails', async () => {
    const error = new Error('413');
    vi.mocked(UploadAPI.putChunk).mockRejectedValue(error);

    await expect(uploadFile(file, { chunkSize: 4 })).rejects.toBe(error);
    expect(UploadAPI.delete).toHaveBeenCalledWith(id);
  });

  it('stops and deletes the upload when aborted', async () => {
    const controller = new AbortController();

    await expect(
      uploadFile(file, {
        chunkSize: 4,
        onProgress: () => controller.abort(),
        signal: controller.signal,
      }),
    ).rejects.toThrow();
    expect(received).toStrictEqual(['0-4/10 0123']);
    expect(UploadAPI.delete).toHaveBeenCalledWith(id);
  });
});
