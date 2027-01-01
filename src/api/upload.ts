import { PulpAPI } from './pulp';

const base = new PulpAPI();

// Pulp's chunked uploads: create an upload of a given size, PUT its chunks,
// then hand its pulp_href to a content endpoint, which assembles the file in
// a task.
export const UploadAPI = {
  create: (size: number) => base.http.post(`uploads/`, { size }),

  delete: (id: string) => base.http.delete(`uploads/${id}/`),

  // start is inclusive, end exclusive, as in Blob.slice
  putChunk: (
    id: string,
    chunk: Blob,
    { start, end, size }: { start: number; end: number; size: number },
    signal?: AbortSignal,
  ) => {
    const formData = new FormData();
    formData.append('file', chunk, 'chunk');

    return base.http.put(`uploads/${id}/`, formData, {
      headers: {
        'Content-Range': `bytes ${start}-${end - 1}/${size}`,
      },
      signal,
    });
  },
};
