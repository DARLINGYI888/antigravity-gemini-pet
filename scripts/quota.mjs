import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(__dirname);
const LS_ENV_FILE = join(PLUGIN_ROOT, '.ls-env.json');

function readLsEnv() {
  let lsAddress = process.env.ANTIGRAVITY_LS_ADDRESS || '';
  let csrfToken = process.env.ANTIGRAVITY_CSRF_TOKEN || '';
  try {
    if (existsSync(LS_ENV_FILE)) {
      const saved = JSON.parse(readFileSync(LS_ENV_FILE, 'utf8'));
      if (saved?.lsAddress) lsAddress = saved.lsAddress;
      if (saved?.csrfToken) csrfToken = saved.csrfToken;
    }
  } catch {}
  return { lsAddress: lsAddress || 'localhost:5387', csrfToken };
}

function formatResetCountdown(iso) {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return '';
  const diffMs = ts - Date.now();
  if (diffMs <= 0) return '已重置';
  const hours = diffMs / 3_600_000;
  if (hours >= 48) return `${(hours / 24).toFixed(1)}d`;
  return `${Math.max(0.1, hours).toFixed(1)}h`;
}

export function parseAntigravityQuota(payload) {
  const configs =
    payload?.userStatus?.cascadeModelConfigData?.clientModelConfigs ??
    payload?.user_status?.cascade_model_config_data?.client_model_configs ??
    [];

  let gemini = null;
  let claude = null;

  for (const cfg of configs) {
    const label = String(cfg?.label || '');
    const qi = cfg?.quotaInfo ?? cfg?.quota_info;
    const frac = qi?.remainingFraction ?? qi?.remaining_fraction;
    if (typeof frac !== 'number' || !Number.isFinite(frac) || frac < 0 || frac > 1) continue;
    const resetTime = qi?.resetTime ?? qi?.reset_time ?? null;
    const entry = { remainingPct: Math.round(frac * 100), resetTime };

    if (/gemini|orchestrator/i.test(label)) {
      if (!gemini || entry.remainingPct < gemini.remainingPct) gemini = entry;
    } else if (/claude|gpt|opus|sonnet/i.test(label)) {
      if (!claude || entry.remainingPct < claude.remainingPct) claude = entry;
    }
  }

  return { gemini, claude };
}

export async function fetchAntigravityQuota() {
  const { lsAddress, csrfToken } = readLsEnv();
  if (!csrfToken) {
    throw new Error('未获取到 Antigravity 会话令牌，请先在 Antigravity 中发送任意消息');
  }

  const res = await fetch(
    `http://${lsAddress}/exa.language_server_pb.LanguageServerService/GetUserStatus`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-codeium-csrf-token': csrfToken,
      },
      body: '{}',
      signal: AbortSignal.timeout(5000),
    }
  );

  if (!res.ok) {
    throw new Error(`Antigravity 额度接口返回 HTTP ${res.status}`);
  }

  const payload = await res.json();
  const { gemini, claude } = parseAntigravityQuota(payload);

  const parts = [];
  const pcts = [];

  if (gemini) {
    const cd = formatResetCountdown(gemini.resetTime);
    parts.push(`Gemini ${gemini.remainingPct}%${cd ? `(${cd})` : ''}`);
    pcts.push(gemini.remainingPct);
  }
  if (claude) {
    const cd = formatResetCountdown(claude.resetTime);
    parts.push(`Claude ${claude.remainingPct}%${cd ? `(${cd})` : ''}`);
    pcts.push(claude.remainingPct);
  }

  if (pcts.length === 0) {
    throw new Error('Antigravity 未返回有效模型额度');
  }

  // Use the lowest remaining group for the 6-tier star-jar animation (most urgent warning)
  const minPct = Math.min(...pcts);

  return {
    ok: true,
    provider: 'antigravity',
    shape: 'points',
    data: {
      total: String(minPct),
      full: '100',
      unit: `%｜${parts.join(' · ')}`,
    },
  };
}
