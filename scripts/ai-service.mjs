import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DEFAULTS = {
  protocol: 'openai-compatible',
  baseUrl: '',
  model: '',
  apiKey: '',
  enabled: false,
  automaticWhispers: false,
  whisperIntervalSec: 300,
  maxTokens: 1024,
  timeoutMs: 30000,
};

function sanitizeBaseUrl(value) {
  const s = String(value ?? '').trim().replace(/\/+$/, '');
  if (!s) return '';
  const u = new URL(s);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.search || u.hash) {
    throw new Error('接口地址必须是 HTTP(S) 地址，且不能含账号、查询参数或片段');
  }
  return s;
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isInteger(n) || n < min || n > max) return fallback;
  return n;
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .map((m) => {
      const role = m?.role === 'assistant' ? 'assistant' : 'user';
      const content =
        typeof m?.content === 'string'
          ? m.content
          : Array.isArray(m?.content)
            ? m.content
                .map((b) => (b && typeof b === 'object' && b.type === 'text' && typeof b.text === 'string' ? b.text : ''))
                .join('')
            : '';
      return { role, content: content.trim() };
    })
    .filter((m) => m.content.length > 0);
}

async function callModelOnce({ protocol, baseUrl, model, apiKey, system, messages, maxTokens, timeoutMs, signal }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('请求超时')), timeoutMs || 30000);
  if (signal) {
    if (signal.aborted) controller.abort(signal.reason);
    else signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
  }

  try {
    if (protocol === 'anthropic') {
      const endpoint = baseUrl.endsWith('/v1') ? `${baseUrl}/messages` : `${baseUrl}/v1/messages`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens || 1024,
          ...(system ? { system } : {}),
          messages,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ''}`);
      }
      const data = await res.json();
      const blocks = Array.isArray(data?.content) ? data.content : [];
      return blocks.filter((b) => b?.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('');
    }

    // OpenAI-compatible
    const endpoint = `${baseUrl}/chat/completions`;
    const fullMessages = [...(system ? [{ role: 'system', content: system }] : []), ...messages];
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens || 1024,
        messages: fullMessages,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ''}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content : '';
  } finally {
    clearTimeout(timer);
  }
}

export function createLocalAiService(dshHome) {
  const dir = join(dshHome, 'dsh-pet');
  const file = join(dir, 'standalone-ai.json');

  let state = { ...DEFAULTS };
  try {
    if (existsSync(file)) {
      const raw = JSON.parse(readFileSync(file, 'utf8'));
      if (raw && typeof raw === 'object') {
        state = {
          protocol: raw.protocol === 'anthropic' ? 'anthropic' : 'openai-compatible',
          baseUrl: typeof raw.baseUrl === 'string' ? raw.baseUrl : '',
          model: typeof raw.model === 'string' ? raw.model : '',
          apiKey: typeof raw.apiKey === 'string' ? raw.apiKey : '',
          enabled: raw.enabled === true,
          automaticWhispers: raw.automaticWhispers === true,
          whisperIntervalSec: clampInt(raw.whisperIntervalSec, 60, 86400, 300),
          maxTokens: clampInt(raw.maxTokens, 128, 4096, 1024),
          timeoutMs: clampInt(raw.timeoutMs, 1000, 60000, 30000),
        };
      }
    }
  } catch {}

  const isReady = () => Boolean(state.enabled && state.baseUrl && state.model && state.apiKey);
  const canWhisper = () => Boolean(isReady() && state.automaticWhispers);

  const getPublicSettings = () => ({
    protocol: state.protocol,
    baseUrl: state.baseUrl,
    model: state.model,
    enabled: state.enabled,
    automaticWhispers: state.automaticWhispers,
    whisperIntervalSec: state.whisperIntervalSec,
    maxTokens: state.maxTokens,
    timeoutMs: state.timeoutMs,
    hasKey: Boolean(state.apiKey),
  });

  const saveSettings = async (input) => {
    if (!input || typeof input !== 'object') throw new Error('无效的设置对象');
    const next = { ...state };
    if (input.protocol !== undefined) {
      if (!['openai-compatible', 'anthropic'].includes(input.protocol)) throw new Error('不支持的协议');
      next.protocol = input.protocol;
    }
    if (input.baseUrl !== undefined) next.baseUrl = sanitizeBaseUrl(input.baseUrl);
    if (input.model !== undefined) next.model = String(input.model).trim().slice(0, 200);
    if (input.clearApiKey === true) {
      next.apiKey = '';
      next.enabled = false;
      next.automaticWhispers = false;
    } else if (typeof input.apiKey === 'string' && input.apiKey.trim().length > 0) {
      next.apiKey = input.apiKey.trim();
    }
    if (input.clearApiKey !== true) {
      if (typeof input.enabled === 'boolean') next.enabled = input.enabled;
      if (typeof input.automaticWhispers === 'boolean') next.automaticWhispers = input.automaticWhispers;
    }
    if (input.whisperIntervalSec !== undefined) {
      const v = Number(input.whisperIntervalSec);
      if (!Number.isInteger(v) || v < 60 || v > 86400) throw new Error('碎碎念间隔需为 60–86400 秒');
      next.whisperIntervalSec = v;
    }
    if (input.maxTokens !== undefined) {
      const v = Number(input.maxTokens);
      if (!Number.isInteger(v) || v < 128 || v > 4096) throw new Error('输出上限需为 128–4096');
      next.maxTokens = v;
    }
    if (input.timeoutMs !== undefined) {
      const v = Number(input.timeoutMs);
      if (!Number.isInteger(v) || v < 1000 || v > 60000) throw new Error('超时需为 1000–60000 毫秒');
      next.timeoutMs = v;
    }

    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(next, null, 2), { encoding: 'utf8', mode: 0o600 });
    state = next;
    return getPublicSettings();
  };

  const testConnection = async (input = {}) => {
    const protocol = input.protocol === 'anthropic' ? 'anthropic' : input.protocol === 'openai-compatible' ? 'openai-compatible' : state.protocol;
    const baseUrl = sanitizeBaseUrl(input.baseUrl || state.baseUrl);
    const model = String(input.model || state.model || '').trim();
    const apiKey = String(input.apiKey || '').trim() || state.apiKey;
    if (!baseUrl || !model || !apiKey) {
      return { ok: false, message: '请先填写完整的接口地址、模型名称和 API 密钥' };
    }
    try {
      const reply = await callModelOnce({
        protocol,
        baseUrl,
        model,
        apiKey,
        messages: [{ role: 'user', content: '请只回复：连接成功' }],
        maxTokens: 64,
        timeoutMs: 15000,
      });
      return { ok: true, message: '连接测试通过', reply: reply.trim().slice(0, 80) };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : String(err) };
    }
  };

  const stream = (options) => {
    const opts = options && typeof options === 'object' ? options : {};
    return {
      async *[Symbol.asyncIterator]() {
        if (!isReady()) {
          throw new Error('请先在桌宠右键「桌宠设置」中配置并启用本机 API');
        }
        const messages = normalizeMessages(opts.messages);
        if (messages.length === 0) throw new Error('对话内容为空');
        const text = await callModelOnce({
          protocol: state.protocol,
          baseUrl: state.baseUrl,
          model: state.model,
          apiKey: state.apiKey,
          system: typeof opts.system === 'string' ? opts.system : '',
          messages,
          maxTokens: state.maxTokens,
          timeoutMs: state.timeoutMs,
          signal: opts.signal,
        });
        if (text) yield { type: 'text', text };
      },
    };
  };

  return {
    isReady,
    canWhisper,
    getModel: () => (isReady() ? state.model : ''),
    getSettings: () => ({ ...state }),
    getPublicSettings,
    saveSettings,
    testConnection,
    listProviders: () => (isReady() ? [{ id: 'antigravity', name: 'Local AI' }] : []),
    listModels: async () => (isReady() ? [{ id: state.model, name: state.model }] : []),
    resolveModelInfo: async () => (isReady() ? { id: state.model, name: state.model } : undefined),
    stream,
  };
}
