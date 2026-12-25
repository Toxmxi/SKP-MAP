import { GistdaProjectMeta } from '../types/map';

/**
 * Set at build time (VITE_STATIC_HOSTING=true) for hosts that only serve files,
 * such as GitHub Pages. There is no server.ts there, so the /api/gistda/* proxy
 * does not exist and must not be called.
 */
export const STATIC_HOSTING = import.meta.env.VITE_STATIC_HOSTING === 'true';

let projectRequest: Promise<GistdaProjectMeta | null> | null = null;

/**
 * Fetches the GISTDA project metadata once and shares the answer.
 * Resolves to null when the server proxy is unavailable, which also tells
 * callers not to request basemap tiles.
 */
export function loadGistdaProject(): Promise<GistdaProjectMeta | null> {
  if (!projectRequest) {
    projectRequest = STATIC_HOSTING
      ? Promise.resolve(null)
      : fetch('/api/gistda/project')
          .then((res) => (res.ok ? res.json() : null))
          .then((data: GistdaProjectMeta | null) => (data?.ok ? data : null))
          .catch(() => null);
  }
  return projectRequest;
}
