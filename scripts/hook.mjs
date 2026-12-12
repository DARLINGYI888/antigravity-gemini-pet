import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(__dirname);
const HOST_SCRIPT = join(__dirname, 'agy-host.mjs');
const PID_FILE = join(PLUGIN_ROOT, '.daemon.pid');
const SPAWN_LOCK = join(PLUGIN_ROOT, '.spawn.lock');
const LS_ENV_FILE = join(PLUGIN_ROOT, '.ls-env.json');

const DSH_HOME = process.env.DSH_HOME || join(homedir(), '.agy-gemini-pet');
const RUNTIME_FILE = join(DSH_HOME, 'dsh-pet', 'standalone-runtime.json');
const PET_ID = process.env.DSH_PET_ID || 'main';

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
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

function readRuntime() {
  try {
    if (!existsSync(RUNTIME_FILE)) return null;
    const data = JSON.parse(readFileSync(RUNTIME_FILE, 'utf8'));
    if (data && isPidAlive(Number(data.pid)) && data.port && data.token) {
      return data;
    }
  } catch {}
  return null;
}

function ensureHost() {
  const rt = readRuntime();
  if (rt) return rt;
  // Prevent parallel hooks (e.g., SessionStart + PreInvocation) from racing to spawn 2 hosts
  try {
    if (existsSync(PID_FILE)) {
      const pid = Number(readFileSync(PID_FILE, 'utf8').trim());
      if (isPidAlive(pid)) return null;
    }
    if (existsSync(SPAWN_LOCK)) {
      const ts = Number(readFileSync(SPAWN_LOCK, 'utf8').trim());
      if (Number.isFinite(ts) && Date.now() - ts < 8000) return null;
    }
    writeFileSync(SPAWN_LOCK, String(Date.now()), 'utf8');
  } catch {}
  try { mkdirSync(DSH_HOME, { recursive: true }); } catch {}
  const child = spawn(process.execPath, [HOST_SCRIPT], {
    cwd: DSH_HOME,
    env: { ...process.env, DSH_HOME },
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  return null;
}

async function postHost(rt, path, body = {}) {
  try {
    const res = await fetch(`http://127.0.0.1:${rt.port}${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-dsh-pet-token': rt.token,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3000),
    });
    return await res.json().catch(() => ({ ok: res.ok }));
  } catch {
    return { ok: false };
  }
}

async function readStdinJson() {
  if (process.stdin.isTTY) return {};
  return new Promise((resolve) => {
    let raw = '';
    const timer = setTimeout(() => resolve({}), 300);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (raw += c));
    process.stdin.on('end', () => {
      clearTimeout(timer);
      try {
        resolve(raw.trim() ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    process.stdin.on('error', () => {
      clearTimeout(timer);
      resolve({});
    });
  });
}

function describeTool(toolName) {
  const n = String(toolName || '').toLowerCase();
  if (n.includes('ask_question')) {
    return { dshTool: 'ask_user_question', task: '等待你确认一下~' };
  }
  if (n.includes('edit') || n.includes('write') || n.includes('apply_edits')) {
    return { dshTool: toolName || 'edit', task: '正在敲代码' };
  }
  if (n.includes('command') || n.includes('run_checks') || n.includes('shell')) {
    return { dshTool: toolName || 'command', task: '正在跑命令' };
  }
  if (n.includes('read') || n.includes('search') || n.includes('outline') || n.includes('browser') || n.includes('chrome')) {
    return { dshTool: toolName || 'read', task: '正在查资料' };
  }
  return { dshTool: toolName || 'tool', task: '正在处理任务' };
}

async function main() {
  saveLsEnvIfPresent();
  const [cmd, ...rest] = process.argv.slice(2);

  if (cmd === 'start') {
    const rt = ensureHost();
    console.log(rt ? `already running on port ${rt.port} (pid ${rt.pid})` : 'starting antigravity gemini-pet host...');
    return;
  }
  if (cmd === 'stop') {
    const rt = readRuntime();
    if (!rt) {
      console.log('gemini-pet is not running');
      return;
    }
    await postHost(rt, '/shutdown', {});
    console.log('stopped gemini-pet');
    return;
  }
  if (cmd === 'status') {
    const rt = readRuntime();
    console.log(JSON.stringify(rt ? { running: true, name: rt.name, pid: rt.pid, port: rt.port, settingsUrl: rt.settingsUrl } : { running: false }, null, 2));
    return;
  }
  if (cmd === 'settings') {
    const rt = readRuntime();
    if (!rt || !rt.settingsUrl) { console.log(JSON.stringify({ ok: false, error: 'not running' })); return; }
    console.log(rt.settingsUrl);
    return;
  }
  if (cmd === 'balance' || cmd === 'quota') {
    const rt = readRuntime();
    if (!rt) { console.log(JSON.stringify({ ok: false, error: 'not running' })); return; }
    const out = await postHost(rt, '/dsh-pet-7340/balance', {});
    console.log(JSON.stringify(out));
    return;
  }
  if (cmd === 'anim') {
    const name = rest.join(' ').trim();
    const rt = readRuntime();
    if (!rt) { console.log(JSON.stringify({ ok: false, error: 'not running' })); return; }
    const out = await postHost(rt, `/dsh-pet-7340/anim?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { name });
    console.log(JSON.stringify(out));
    return;
  }
  if (cmd === 'say') {
    const text = rest.join(' ').trim();
    const rt = readRuntime();
    if (!rt) { console.log(JSON.stringify({ ok: false, error: 'not running' })); return; }
    const out = await postHost(rt, `/dsh-pet-7340/broadcast?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { text, duration: 6000, anim: false });
    console.log(JSON.stringify(out));
    return;
  }

  // Antigravity Hook events -> native dsh-pet session/event (read-only, never block)
  try {
    const sessionId = process.env.ANTIGRAVITY_CONVERSATION_ID || 'antigravity-main';
    if (cmd === 'SessionStart') {
      ensureHost();
    } else if (cmd === 'PreInvocation') {
      const rt = ensureHost();
      if (rt) {
        await postHost(rt, '/agy/event', {
          sessionId,
          event: { type: 'turn/start' },
        });
      }
    } else if (cmd === 'PostToolUse') {
      const rt = readRuntime();
      if (rt) {
        const payload = await readStdinJson();
        const toolName = payload?.tool_name || payload?.toolName || payload?.name || '';
        const { dshTool, task } = describeTool(toolName);
        await postHost(rt, '/agy/event', {
          sessionId,
          events: [
            { type: 'tool/call', data: { name: dshTool } },
            { type: 'todo/write', data: { todos: [{ status: 'in_progress', content: task }] } },
          ],
        });
      }
    } else if (cmd === 'Stop') {
      const rt = readRuntime();
      if (rt) {
        await postHost(rt, '/agy/event', {
          sessionId,
          event: { type: 'turn/end', data: { reason: { kind: 'completed' } } },
        });
      }
    }
  } catch {}

  process.stdout.write('{}');
}

main().catch(() => {
  process.stdout.write('{}');
});
