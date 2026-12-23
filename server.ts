import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_PROJECT_ID = 'b5e54602-59ce-4404-9a16-ba2d340e5e4e';
const GISTDA_3D_ORIGIN = 'https://3d.gistda.or.th';
const GISTDA_GATEWAY_ORIGIN = 'https://api-gateway.gistda.or.th';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_STYLES = new Set(['basemap_latest', '3d_general_basemap']);

interface CachedProject {
  fetchedAt: number;
  projectId: string;
  basemap: string;
  viewState: {
    latitude: number;
    longitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
  } | null;
  layersSummary: {
    id: string;
    name: string;
    visible: boolean;
    serviceType?: string;
  }[];
  serverApiKey: string;
}

const projectCache = new Map<string, CachedProject>();
const inflightProject = new Map<string, Promise<CachedProject>>();
const CACHE_TTL_MS = 10 * 60 * 1000;

async function fetchGistdaProject(projectId: string): Promise<CachedProject> {
  const safeId = UUID_REGEX.test(projectId) ? projectId : DEFAULT_PROJECT_ID;
  const cached = projectCache.get(safeId);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached;
  }

  const pending = inflightProject.get(safeId);
  if (pending) {
    return pending;
  }

  const promise = (async () => {
    const envKey = (process.env.GISTDA_3D_API_KEY || '').trim();
    const shareUrl = `${GISTDA_3D_ORIGIN}/api/supabase/shares/${safeId}`;
    const resp = await fetch(shareUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(12000),
    });

    if (!resp.ok) {
      throw new Error(`Upstream project API returned status ${resp.status}`);
    }

    const json = (await resp.json()) as {
      data?: Array<{
        id?: string;
        apiKey?: string;
        config?: {
          basemap?: string;
          viewState?: {
            latitude?: number;
            longitude?: number;
            zoom?: number;
            pitch?: number;
            bearing?: number;
          };
          layers?: Array<{
            id?: string;
            name?: string;
            settings?: { visible?: boolean };
            properties?: { serviceType?: string };
          }>;
        };
      }>;
    };

    const record = json?.data?.[0];
    const cfg = record?.config;
    const resolvedKey = envKey || (record?.apiKey || '').trim();

    const entry: CachedProject = {
      fetchedAt: Date.now(),
      projectId: safeId,
      basemap: cfg?.basemap === 'light' ? 'light' : 'satellite',
      viewState: cfg?.viewState
        ? {
            latitude: Number(cfg.viewState.latitude ?? 13.1024858),
            longitude: Number(cfg.viewState.longitude ?? 100.930259),
            zoom: Number(cfg.viewState.zoom ?? 1000),
            pitch: Number(cfg.viewState.pitch ?? -1.55),
            bearing: Number(cfg.viewState.bearing ?? 0),
          }
        : null,
      layersSummary: (cfg?.layers || []).map((l) => ({
        id: String(l.id || ''),
        name: String(l.name || ''),
        visible: Boolean(l.settings?.visible),
        serviceType: l.properties?.serviceType,
      })),
      serverApiKey: resolvedKey,
    };

    projectCache.set(safeId, entry);
    return entry;
  })();

  inflightProject.set(safeId, promise);
  try {
    return await promise;
  } finally {
    inflightProject.delete(safeId);
  }
}

async function resolveApiKey(projectId: string): Promise<string> {
  const envKey = (process.env.GISTDA_3D_API_KEY || '').trim();
  if (envKey) return envKey;
  const proj = await fetchGistdaProject(projectId);
  return proj.serverApiKey;
}

async function startServer() {
  // `node server.ts --production` works on every OS, unlike the POSIX-only
  // `NODE_ENV=production node server.ts`.
  if (process.argv.includes('--production')) {
    process.env.NODE_ENV = 'production';
  }

  const app = express();
  app.set('trust proxy', 1);

  // Public project metadata endpoint (never exposes API keys to client)
  app.get('/api/gistda/project', async (req, res) => {
    try {
      const requestedId =
        typeof req.query.id === 'string' && UUID_REGEX.test(req.query.id)
          ? req.query.id
          : process.env.GISTDA_3D_PROJECT_ID || DEFAULT_PROJECT_ID;

      const project = await fetchGistdaProject(requestedId);
      res.json({
        ok: true,
        projectId: project.projectId,
        basemap: project.basemap,
        viewState: project.viewState,
        layers: project.layersSummary,
        source: '3d.gistda.or.th',
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Unable to load 3d.gistda.or.th project configuration',
      });
    }
  });

  // Server-side proxy for GISTDA 3D basemap tiles (Satellite / Light)
  app.get('/api/gistda/tiles/:style/:z/:x/:y.png', async (req, res) => {
    try {
      const { style, z, x, y } = req.params;

      if (!ALLOWED_STYLES.has(style)) {
        res.status(400).json({ error: 'Invalid basemap style' });
        return;
      }

      const zi = Number.parseInt(z, 10);
      const xi = Number.parseInt(x, 10);
      const yi = Number.parseInt(y, 10);

      if (
        !Number.isInteger(zi) ||
        !Number.isInteger(xi) ||
        !Number.isInteger(yi) ||
        zi < 14 ||
        zi > 19
      ) {
        res.status(400).json({ error: 'Tile zoom or coordinates out of range' });
        return;
      }

      const maxTile = (1 << zi) - 1;
      if (xi < 0 || xi > maxTile || yi < 0 || yi > maxTile) {
        res.status(400).json({ error: 'Tile coordinates out of bounds' });
        return;
      }

      const projectId = process.env.GISTDA_3D_PROJECT_ID || DEFAULT_PROJECT_ID;
      const apiKey = await resolveApiKey(projectId);
      if (!apiKey) {
        res.status(503).json({ error: 'GISTDA 3D API key is not configured on server' });
        return;
      }

      const upstreamUrl = `${GISTDA_GATEWAY_ORIGIN}/api/2.0/resources/tiles/${style}/${zi}/${xi}/${yi}.png?api_key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(upstreamUrl, {
        headers: { Accept: 'image/png,image/*;q=0.8' },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) {
        res.status(upstream.status).json({ error: 'Tile fetch failed' });
        return;
      }

      const buf = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(buf);
    } catch {
      res.status(502).json({ error: 'Failed to proxy GISTDA basemap tile' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    // The build prefixes asset URLs with the Vite base (default /skpmap/ for
    // GitHub Pages, see vite.config.ts), so serve dist/ under that path too.
    const basePath = process.env.VITE_BASE ?? '/skpmap/';
    if (basePath !== '/') {
      app.use(basePath, express.static(distPath));
    }
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SKP 3D Map server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
