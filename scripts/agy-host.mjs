import { register } from 'node:module';
import { createServer } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fetchAntigravityQuota } from './quota.mjs';
import { createLocalAiService } from './ai-service.mjs';
import {
  SETTINGS_PAGE_CSS,
  SETTINGS_PAGE_HTML,
  SETTINGS_PAGE_JS,
} from './settings-page.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(__dirname);
const PID_FILE = join(PLUGIN_ROOT, '.daemon.pid');

export function resolveDshHome() {
  return process.env.DSH_HOME || join(homedir(), '.agy-gemini-pet');
}

export function resolveElectronPath() {
  if (process.env.DSH_PET_ELECTRON_PATH && existsSync(process.env.DSH_PET_ELECTRON_PATH)) {
    return process.env.DSH_PET_ELECTRON_PATH;
  }
  const exe = process.platform === 'win32' ? 'electron.exe' : 'electron';
  const candidates = [
    join(homedir(), '.dsh', 'electron', exe),
    join(homedir(), '.agy-gemini-pet', 'electron', exe),
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return '';
}

export function resolveDshPetIndex(dshHome) {
  const candidates = [
    process.env.DSH_PET_INDEX,
    join(PLUGIN_ROOT, 'node_modules', 'dsh-pet', 'lib', 'index.js'),
    join(dshHome, 'profiles', 'desktop', 'node_modules', 'dsh-pet', 'lib', 'index.js'),
    join(homedir(), '.dsh', 'profiles', 'desktop', 'node_modules', 'dsh-pet', 'lib', 'index.js'),
  ].filter(Boolean);
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function isAntigravityRunning() {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync(
        'tasklist',
        ['/FI', 'IMAGENAME eq Antigravity.exe', '/NH'],
        { encoding: 'utf8', windowsHide: true, timeout: 3000 }
      );
      return out.toLowerCase().includes('antigravity.exe');
    }
    execFileSync('pgrep', ['-f', 'Antigravity'], { stdio: 'ignore', timeout: 3000 });
    return true;
  } catch {
    return process.platform === 'win32';
  }
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
  });
  res.end(payload);
}

function sendAsset(res, body, contentType) {
  res.writeHead(200, {
    'content-type': `${contentType}; charset=utf-8`,
    'content-length': Buffer.byteLength(body),
    'content-security-policy':
      "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'x-frame-options': 'DENY',
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function isAuthorized(req, token) {
  const supplied = req.headers['x-dsh-pet-token'];
  if (typeof supplied !== 'string' || supplied.length !== token.length) return false;
  try {
    return timingSafeEqual(Buffer.from(supplied), Buffer.from(token));
  } catch {
    return false;
  }
}

function matchesRoute(route, pathname) {
  if (route.kind === 'exact') return pathname === route.path;
  return pathname === route.path || pathname.startsWith(`${route.path}/`);
}

/**
 * Idempotently teach dsh-pet's Electron desktop helper to label the first
 * context-menu item as「桌宠设置」when launched by Antigravity host
 * (DSH_PET_SITE_URL contains /standalone-ai/), while leaving DSH Desktop
 * ('打开软件') and dsh web ('打开网站') completely untouched.
 */
function ensureSettingsMenuLabel(dshPetRoot) {
  try {
    const mainJs = join(dshPetRoot, 'runtime', 'electron-helper', 'main.js');
    if (existsSync(mainJs)) {
      const src = readFileSync(mainJs, 'utf8');
      const oldLine = "const OPEN_TARGET = process.env.DSH_PET_OPEN_TARGET === 'desktop' ? 'desktop' : 'site';";
      const newLine = "const OPEN_TARGET = process.env.DSH_PET_OPEN_TARGET === 'desktop' ? 'desktop' : (process.env.DSH_PET_SITE_URL || '').includes('/standalone-ai/') ? 'settings' : 'site';";
      let next = src;
      if (next.includes(oldLine)) next = next.replace(oldLine, newLine);
      const oldTray = "const file = path.join(__dirname, '..', '..', 'assets', 'logo.png');";
      const newTray = "const file = process.env.DSH_PET_TRAY_ICON || path.join(__dirname, '..', '..', 'assets', 'logo.png');";
      if (next.includes(oldTray)) next = next.replace(oldTray, newTray);
      const oldTip = "tray.setToolTip('dsh-pet 桌面宠物');";
      const newTip = "tray.setToolTip(process.env.DSH_PET_TRAY_TOOLTIP || 'dsh-pet 桌面宠物');";
      if (next.includes(oldTip)) next = next.replace(oldTip, newTip);
      if (next !== src) writeFileSync(mainJs, next, 'utf8');
    }
    const constantsJs = join(dshPetRoot, 'runtime', 'electron-helper', 'constants.js');
    if (existsSync(constantsJs)) {
      const src = readFileSync(constantsJs, 'utf8');
      const oldLine = "const OPEN_TARGET = params.get('openTarget') === 'desktop' ? 'desktop' : 'site';";
      const newLine = "const OPEN_TARGET = params.get('openTarget') === 'desktop' ? 'desktop' : params.get('openTarget') === 'settings' ? 'settings' : 'site';";
      if (src.includes(oldLine)) {
        writeFileSync(constantsJs, src.replace(oldLine, newLine), 'utf8');
      }
    }
    const spriteJs = join(dshPetRoot, 'runtime', 'electron-helper', 'sprite.js');
    if (existsSync(spriteJs)) {
      const src = readFileSync(spriteJs, 'utf8');
      const oldLine = "label: OPEN_TARGET === 'desktop' ? '打开软件' : '打开网站',";
      const newLine = "label: OPEN_TARGET === 'desktop' ? '打开软件' : OPEN_TARGET === 'settings' ? '桌宠设置' : '打开网站',";
      if (src.includes(oldLine)) {
        writeFileSync(spriteJs, src.replace(oldLine, newLine), 'utf8');
      }
    }
  } catch {}
}

async function listenWithScan(server, startPort = 3090, limit = 25) {
  for (let i = 0; i < limit; i++) {
    const port = startPort + i;
    try {
      await new Promise((resolve, reject) => {
        const onErr = (err) => {
          server.off('listening', onListen);
          reject(err);
        };
        const onListen = () => {
          server.off('error', onErr);
          resolve();
        };
        server.once('error', onErr);
        server.once('listening', onListen);
        server.listen(port, '127.0.0.1');
      });
      return port;
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') continue;
      throw err;
    }
  }
  throw new Error('No free port available for antigravity-gemini-pet host');
}

async function main() {
  const DSH_HOME = resolveDshHome();
  process.env.DSH_HOME = DSH_HOME;
  try {
    mkdirSync(DSH_HOME, { recursive: true });
    process.chdir(DSH_HOME);
  } catch {}
  const electronPath = resolveElectronPath();
  if (electronPath) process.env.DSH_PET_ELECTRON_PATH = electronPath;
  process.env.DSH_PET_TRAY_ICON = join(PLUGIN_ROOT, 'assets', 'logo.png');
  process.env.DSH_PET_TRAY_TOOLTIP = '小猫娘 · Antigravity 桌宠';

  const runtimeDir = join(DSH_HOME, 'dsh-pet');
  const runtimeFile = join(runtimeDir, 'standalone-runtime.json');

  // Guard against duplicate host processes (check both PID lock and active runtime manifest)
  try {
    if (existsSync(PID_FILE)) {
      const oldPid = Number(readFileSync(PID_FILE, 'utf8').trim());
      if (oldPid !== process.pid && isPidAlive(oldPid)) process.exit(0);
    }
    if (existsSync(runtimeFile)) {
      const rt = JSON.parse(readFileSync(runtimeFile, 'utf8'));
      if (rt && Number(rt.pid) !== process.pid && isPidAlive(Number(rt.pid))) process.exit(0);
    }
    writeFileSync(PID_FILE, String(process.pid), 'utf8');
  } catch {}

  const cleanupPid = () => {
    try {
      if (existsSync(PID_FILE) && Number(readFileSync(PID_FILE, 'utf8').trim()) === process.pid) {
        unlinkSync(PID_FILE);
      }
    } catch {}
  };

  const indexPath = resolveDshPetIndex(DSH_HOME);
  if (!indexPath) {
    console.error('[antigravity-gemini-pet] Could not locate dsh-pet/lib/index.js. Run `npm install` or set DSH_HOME.');
    cleanupPid();
    process.exit(1);
  }

  // Register ESM shims for @deepseek-ai/* peer imports before importing dsh-pet/lib/index.js
  ensureSettingsMenuLabel(dirname(dirname(indexPath)));
  register(new URL('./shims-loader.mjs', import.meta.url));
  const dshPetMod = await import(pathToFileURL(indexPath).href);
  const apply = dshPetMod.apply || dshPetMod.default?.apply;
  if (typeof apply !== 'function') {
    throw new Error('dsh-pet/lib/index.js does not export apply()');
  }

  const token = randomBytes(32).toString('base64url');
  const ai = createLocalAiService(DSH_HOME);
  const routes = [];
  const disposers = [];
  const services = new Map();
  const listeners = new Map();
  let actualPort = 3090;

  const emitEvent = (eventName, ...args) => {
    const set = listeners.get(eventName);
    if (!set) return;
    for (const fn of [...set]) {
      try {
        fn(...args);
      } catch {}
    }
  };

  const logger = {
    info: (msg) => console.log(`[agy-gemini-pet] INFO  ${msg}`),
    warn: (msg) => console.warn(`[agy-gemini-pet] WARN  ${msg}`),
    error: (msg) => console.error(`[agy-gemini-pet] ERROR ${msg}`),
    debug: () => {},
  };

  const ctx = {
    logger,
    effect(fn) {
      try {
        const dispose = fn();
        if (typeof dispose === 'function') disposers.push(dispose);
        return dispose;
      } catch (err) {
        logger.error(`effect failed: ${err instanceof Error ? err.message : String(err)}`);
        return undefined;
      }
    },
    provide(name, value) {
      services.set(name, value);
      return () => {
        if (services.get(name) === value) services.delete(name);
      };
    },
    get(name) {
      return services.get(name);
    },
    on(eventName, fn) {
      let set = listeners.get(eventName);
      if (!set) {
        set = new Set();
        listeners.set(eventName, set);
      }
      set.add(fn);
      return () => set.delete(fn);
    },
    webServer: {
      get port() {
        return actualPort;
      },
      register(spec) {
        routes.push({ kind: spec.kind, path: spec.path, handler: spec.handler });
        return () => {
          const idx = routes.findIndex((r) => r.handler === spec.handler);
          if (idx >= 0) routes.splice(idx, 1);
        };
      },
    },
    connection: {
      authenticatedUrl: (baseUrl) => `${String(baseUrl).replace(/\/+$/, '')}/standalone-ai/#token=${token}`,
    },
    standaloneAi: {
      isReady: () => ai.isReady(),
      canWhisper: () => ai.canWhisper(),
      whisperIntervalSec: () => ai.getSettings().whisperIntervalSec,
    },
    commands: { register: () => () => {} },
    agentDefaultModel: {
      currentSelection: () => ({ provider: 'antigravity', model: ai.getModel() }),
    },
    credentials: {
      resolve: async () => undefined,
    },
    llm: {
      listProviders: () => ai.listProviders(),
      listModels: (provider) => ai.listModels(provider),
      resolveModelInfo: (provider, model, signal) => ai.resolveModelInfo(provider, model, signal),
      stream: (request) => ai.stream(request),
    },
  };

  let shuttingDown = false;
  const shutdown = async (reason) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`shutting down (${reason})...`);
    for (const dispose of disposers.splice(0).reverse()) {
      try { await dispose(); } catch {}
    }
    try {
      await new Promise((resolve) => server.close(() => resolve()));
    } catch {}
    try {
      if (existsSync(runtimeFile)) {
        const cur = JSON.parse(readFileSync(runtimeFile, 'utf8'));
        if (cur.pid === process.pid && cur.token === token) unlinkSync(runtimeFile);
      }
    } catch {}
    cleanupPid();
    process.exit(0);
  };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${actualPort}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (pathname === '/' || pathname === '/health') {
      sendJson(res, 200, {
        name: 'antigravity-gemini-pet-host',
        pid: process.pid,
        port: actualPort,
        uptimeSec: Math.round(process.uptime()),
      });
      return;
    }

    if (pathname === '/standalone-ai' || pathname === '/standalone-ai/') {
      if (method !== 'GET' && method !== 'HEAD') return sendJson(res, 405, { error: 'method not allowed' });
      sendAsset(res, SETTINGS_PAGE_HTML, 'text/html');
      return;
    }
    if (pathname === '/standalone-ai/settings.css') {
      if (method !== 'GET' && method !== 'HEAD') return sendJson(res, 405, { error: 'method not allowed' });
      sendAsset(res, SETTINGS_PAGE_CSS, 'text/css');
      return;
    }
    if (pathname === '/standalone-ai/settings.js') {
      if (method !== 'GET' && method !== 'HEAD') return sendJson(res, 405, { error: 'method not allowed' });
      sendAsset(res, SETTINGS_PAGE_JS, 'application/javascript');
      return;
    }
    if (pathname === '/standalone-ai/settings') {
      if (!isAuthorized(req, token)) return sendJson(res, 403, { error: '打开凭据已失效，请从桌宠菜单重新打开设置' });
      if (method === 'GET') {
        sendJson(res, 200, ai.getPublicSettings());
        return;
      }
      if (method === 'POST') {
        try {
          const body = await readJsonBody(req);
          const saved = await ai.saveSettings(body);
          sendJson(res, 200, saved);
        } catch (err) {
          sendJson(res, 400, { error: err instanceof Error ? err.message : '设置无效' });
        }
        return;
      }
      return sendJson(res, 405, { error: 'method not allowed' });
    }
    if (pathname === '/standalone-ai/test' && method === 'POST') {
      if (!isAuthorized(req, token)) return sendJson(res, 403, { error: '打开凭据已失效，请从桌宠菜单重新打开设置' });
      try {
        const body = await readJsonBody(req);
        const result = await ai.testConnection(body);
        sendJson(res, 200, result);
      } catch (err) {
        sendJson(res, 400, { ok: false, message: err instanceof Error ? err.message : '请求无效' });
      }
      return;
    }

    if (pathname === '/shutdown' && method === 'POST') {
      if (!isAuthorized(req, token)) return sendJson(res, 403, { error: 'unauthorized' });
      sendJson(res, 200, { ok: true });
      setTimeout(() => shutdown('POST /shutdown'), 50);
      return;
    }

    if (pathname === '/agy/quota' && method === 'GET') {
      if (!isAuthorized(req, token)) return sendJson(res, 403, { error: 'unauthorized' });
      try {
        const quota = await fetchAntigravityQuota();
        sendJson(res, 200, quota);
      } catch (err) {
        sendJson(res, 200, { ok: false, error: err instanceof Error ? err.message : String(err) });
      }
      return;
    }

    if (pathname === '/agy/event' && method === 'POST') {
      if (!isAuthorized(req, token)) return sendJson(res, 403, { error: 'unauthorized' });
      try {
        const body = await readJsonBody(req);
        const session = { id: String(body.sessionId || 'antigravity-main') };
        if (Array.isArray(body.events)) {
          for (const ev of body.events) emitEvent('session/event', session, ev);
        } else if (body.event) {
          emitEvent('session/event', session, body.event);
        }
        sendJson(res, 200, { ok: true });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : String(err) });
      }
      return;
    }

    // Require auth token for non-GET plugin mutations (except desktop helper bridge which doesn't hit HTTP)
    if (method !== 'GET' && method !== 'HEAD' && !isAuthorized(req, token)) {
      return sendJson(res, 403, { error: 'unauthorized' });
    }

    // Intercept config reset so it restores the Gemini catgirl default config instead of dsh-pet's maid default
    if (pathname === '/dsh-pet-7340/config' && method === 'POST') {
      const defaultConfigPath = join(PLUGIN_ROOT, 'assets', 'default-config.jsonc');
      if (existsSync(defaultConfigPath)) {
        try {
          const defaultRaw = readFileSync(defaultConfigPath, 'utf8');
          mkdirSync(runtimeDir, { recursive: true });
          writeFileSync(join(runtimeDir, 'main-config.jsonc'), defaultRaw, 'utf8');
          const r = await fetch(`http://127.0.0.1:${actualPort}/dsh-pet-7340/config?force=1`, {
            method: 'PUT',
            headers: {
              'content-type': 'application/json',
              'x-dsh-pet-token': token,
            },
            body: defaultRaw,
          });
          const data = await r.json().catch(() => ({}));
          sendJson(res, r.status, data);
        } catch (err) {
          sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
        }
        return;
      }
    }

    const matched = routes.find((r) => matchesRoute(r, pathname));
    if (matched) {
      try {
        await matched.handler(req, res);
      } catch (err) {
        logger.error(`route error: ${err instanceof Error ? err.message : String(err)}`);
        if (!res.headersSent) sendJson(res, 500, { error: 'internal error' });
      }
      return;
    }

    sendJson(res, 404, { error: 'not found' });
  });

  actualPort = await listenWithScan(server, 3090, 25);

  mkdirSync(runtimeDir, { recursive: true });
  writeFileSync(
    runtimeFile,
    JSON.stringify(
      {
        name: 'antigravity-gemini-pet-host',
        pid: process.pid,
        startedAt: new Date().toISOString(),
        port: actualPort,
        token,
        settingsUrl: `http://127.0.0.1:${actualPort}/standalone-ai/#token=${token}`,
        pluginRoot: dirname(dirname(indexPath)),
      },
      null,
      2
    ),
    { encoding: 'utf8', mode: 0o600 }
  );

  // Seed catgirl default config on first run so engine never falls back to dsh-pet's maid defaults
  const mainConfigFile = join(runtimeDir, 'main-config.jsonc');
  const defaultConfigPath = join(PLUGIN_ROOT, 'assets', 'default-config.jsonc');
  if (!existsSync(mainConfigFile) && existsSync(defaultConfigPath)) {
    writeFileSync(mainConfigFile, readFileSync(defaultConfigPath, 'utf8'), 'utf8');
  }

  // Mount dsh-pet host plugin on our Antigravity-native ctx
  apply(ctx);

  // Register Antigravity quota provider natively into dsh-pet's balance registry
  const petApi = ctx.get('petApi7340');
  if (petApi?.balance?.register) {
    const unregister = petApi.balance.register({
      id: 'antigravity',
      fetch: fetchAntigravityQuota,
    });
    disposers.push(unregister);
    logger.info('registered native Antigravity quota provider');
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  // Auto-exit if plugin is uninstalled or Antigravity stays closed for 2 consecutive checks (~30s)
  let missCount = 0;
  const watchTimer = setInterval(() => {
    if (!existsSync(join(PLUGIN_ROOT, 'plugin.json'))) {
      clearInterval(watchTimer);
      shutdown('plugin uninstalled');
      return;
    }
    if (isAntigravityRunning()) {
      missCount = 0;
    } else {
      missCount += 1;
      if (missCount >= 2) {
        clearInterval(watchTimer);
        shutdown('Antigravity exited');
      }
    }
  }, 15000);
  watchTimer.unref();

  logger.info(`Antigravity gemini-pet host listening on http://127.0.0.1:${actualPort}`);
}

main().catch((err) => {
  console.error('[agy-gemini-pet] fatal:', err);
  process.exit(1);
});
