import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(__dirname);
const HOST_SCRIPT = join(__dirname, 'agy-host.mjs');
const PID_FILE = join(PLUGIN_ROOT, '.daemon.pid');
const SPAWN_LOCK = join(PLUGIN_ROOT, '.spawn.lock');
const LS_ENV_FILE = join(PLUGIN_ROOT, '.ls-env.json');

const DSH_HOME = process.env.DSH_HOME || join(homedir(), '.agy-gemini-pet');
const RUNTIME_FILE = join(DSH_HOME, 'dsh-pet', 'standalone-runtime.json');

try {
  mkdirSync(DSH_HOME, { recursive: true });
  process.chdir(DSH_HOME);
} catch {}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function readRuntime() {
  try {
    if (!existsSync(RUNTIME_FILE)) return null;
    const data = JSON.parse(readFileSync(RUNTIME_FILE, 'utf8'));
    if (data && isPidAlive(Number(data.pid)) && data.port && data.token) return data;
  } catch {}
  return null;
}

function saveLsEnvIfPresent() {
  const lsAddress = process.env.ANTIGRAVITY_LS_ADDRESS;
  const csrfToken = process.env.ANTIGRAVITY_CSRF_TOKEN;
  if (!lsAddress && !csrfToken) return;
  try {
    writeFileSync(
      LS_ENV_FILE,
      JSON.stringify({
        lsAddress: lsAddress || 'localhost:5387',
        csrfToken: csrfToken || '',
        updatedAt: Date.now(),
      }),
      { encoding: 'utf8', mode: 0o600 }
    );
  } catch {}
}

function ensureHostStarted() {
  saveLsEnvIfPresent();
  if (readRuntime()) return;
  try {
    if (existsSync(PID_FILE)) {
      const pid = Number(readFileSync(PID_FILE, 'utf8').trim());
      if (isPidAlive(pid)) return;
    }
    if (existsSync(SPAWN_LOCK)) {
      const ts = Number(readFileSync(SPAWN_LOCK, 'utf8').trim());
      if (Number.isFinite(ts) && Date.now() - ts < 8000) return;
    }
    writeFileSync(SPAWN_LOCK, String(Date.now()), 'utf8');
  } catch {}

  const child = spawn(process.execPath, [HOST_SCRIPT], {
    cwd: DSH_HOME,
    env: { ...process.env, DSH_HOME },
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
}

let shuttingDown = false;
async function shutdownHostAndExit() {
  if (shuttingDown) return;
  shuttingDown = true;
  const rt = readRuntime();
  if (rt) {
    try {
      await fetch(`http://127.0.0.1:${rt.port}/shutdown`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-dsh-pet-token': rt.token,
        },
        body: '{}',
        signal: AbortSignal.timeout(1500),
      });
    } catch {}
  }
  process.exit(0);
}

// Launch the desktop pet host immediately when Antigravity starts this plugin's MCP server
ensureHostStarted();

// Minimal zero-tool MCP stdio server so Antigravity keeps this lifecycle bridge alive with 0 prompt tokens
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch {
    return;
  }
  if (!msg || typeof msg !== 'object' || msg.id === undefined) return;
  const { id, method, params } = msg;
  let resp;
  if (method === 'initialize') {
    resp = {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: params?.protocolVersion || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'gemini-pet-autostart', version: '1.0.0' },
      },
    };
  } else if (method === 'ping') {
    resp = { jsonrpc: '2.0', id, result: {} };
  } else if (method === 'tools/list') {
    resp = { jsonrpc: '2.0', id, result: { tools: [] } };
  } else if (method === 'resources/list') {
    resp = { jsonrpc: '2.0', id, result: { resources: [] } };
  } else if (method === 'prompts/list') {
    resp = { jsonrpc: '2.0', id, result: { prompts: [] } };
  } else {
    resp = { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } };
  }
  process.stdout.write(JSON.stringify(resp) + '\n');
});

// Antigravity closing / plugin disabled / plugin uninstalled closes stdin immediately -> fast pet exit
rl.on('close', () => {
  void shutdownHostAndExit();
});
process.on('SIGINT', () => void shutdownHostAndExit());
process.on('SIGTERM', () => void shutdownHostAndExit());
