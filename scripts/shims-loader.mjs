const SHIMS = {
  '@deepseek-ai/dsh-home-paths': `
import { homedir } from 'node:os';
import { join } from 'node:path';
export function resolveDshHome() {
  return process.env.DSH_HOME || join(homedir(), '.agy-gemini-pet');
}
`,
  '@deepseek-ai/dsh-credentials': `
export function credentialRef(ref) {
  return ref;
}
`,
  '@deepseek-ai/dsh-llm': `
export function createUserMessage(input) {
  return { role: 'user', content: input.content, source: input.source };
}
export function createAssistantMessage(input) {
  return { role: 'assistant', content: input.content, source: input.source };
}
export class BlockAssembler {
  #chunks = [];
  push(chunk) {
    if (chunk && typeof chunk === 'object' && chunk.type === 'text' && typeof chunk.text === 'string') {
      this.#chunks.push(chunk.text);
    }
  }
  blocks() {
    const text = this.#chunks.join('');
    return text === '' ? [] : [{ type: 'text', text }];
  }
}
export function ReasoningEffortId(id) {
  return id;
}
`,
};

export async function resolve(specifier, context, nextResolve) {
  if (Object.hasOwn(SHIMS, specifier)) {
    return {
      url: `dsh-shim://${encodeURIComponent(specifier)}`,
      shortCircuit: true,
    };
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith('dsh-shim://')) {
    const specifier = decodeURIComponent(url.slice('dsh-shim://'.length));
    return {
      format: 'module',
      source: SHIMS[specifier],
      shortCircuit: true,
    };
  }
  return nextLoad(url, context);
}
