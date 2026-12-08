// AI provider adapters for GM AI App Studio. Keys are Worker secrets and never leave the server.
// Each adapter takes {system, user, schema} and returns {text, model, input_tokens, output_tokens}.

export class ProviderError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

const MAX_TOKENS = 32000;

const anthropic = {
  ready: env => !!env.ANTHROPIC_API_KEY,
  async generate(env, { system, user, schema }) {
    // Official SDK. `npm install` in backend/ before deploying. Tests pass their own client in env.ANTHROPIC_CLIENT.
    const client = env.ANTHROPIC_CLIENT || new (await import('@anthropic-ai/sdk')).default({ apiKey: env.ANTHROPIC_API_KEY });
    const model = env.STUDIO_MODEL || 'claude-opus-5-5';
    let msg;
    try {
      const stream = client.beta.messages.stream({
        model, max_tokens: MAX_TOKENS,
        thinking: { type: 'adaptive' },
        output_config: { effort: env.STUDIO_EFFORT || 'medium', format: { type: 'json_schema', schema } },
        betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        system, messages: [{ role: 'user', content: user }]
      });
      msg = await stream.finalMessage();
    } catch (e) {
      if (e && e.status === 429) throw new ProviderError('provider_busy', 'The AI service is busy. Please try again shortly.');
      if (e && (e.status === 401 || e.status === 403)) throw new ProviderError('provider_config', 'The AI service rejected the server settings. Please tell the site owner.');
      throw new ProviderError('provider_error', 'The AI service could not complete the request.');
    }
    if (msg.stop_reason === 'refusal') throw new ProviderError('refused', 'The AI service declined this request. Please describe your application differently.');
    if (msg.stop_reason === 'max_tokens') throw new ProviderError('too_large', 'The application was too large to finish. Ask for something smaller.');
    return { text: msg.content.filter(b => b.type === 'text').map(b => b.text).join(''), model: msg.model || model, input_tokens: msg.usage?.input_tokens || 0, output_tokens: msg.usage?.output_tokens || 0 };
  }
};

async function post(url, headers, body) {
  let res;
  try { res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }); }
  catch (e) { throw new ProviderError('provider_error', 'The AI service could not be reached.'); }
  if (res.status === 429) throw new ProviderError('provider_busy', 'The AI service is busy. Please try again shortly.');
  if (res.status === 401 || res.status === 403) throw new ProviderError('provider_config', 'The AI service rejected the server settings. Please tell the site owner.');
  if (!res.ok) throw new ProviderError('provider_error', 'The AI service could not complete the request.');
  try { return await res.json(); } catch (e) { throw new ProviderError('provider_error', 'The AI service sent an unreadable reply.'); }
}

const gemini = {
  ready: env => !!(env.GEMINI_API_KEY && env.STUDIO_MODEL),
  async generate(env, { system, user }) {
    const j = await post('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(env.STUDIO_MODEL) + ':generateContent', { 'x-goog-api-key': env.GEMINI_API_KEY },
      { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: MAX_TOKENS } });
    const c = j.candidates?.[0];
    if (!c) throw new ProviderError('refused', 'The AI service declined this request. Please describe your application differently.');
    if (c.finishReason === 'MAX_TOKENS') throw new ProviderError('too_large', 'The application was too large to finish. Ask for something smaller.');
    return { text: (c.content?.parts || []).map(p => p.text || '').join(''), model: env.STUDIO_MODEL, input_tokens: j.usageMetadata?.promptTokenCount || 0, output_tokens: j.usageMetadata?.candidatesTokenCount || 0 };
  }
};

const openai = {
  ready: env => !!(env.OPENAI_API_KEY && env.STUDIO_MODEL && /^https:\/\//.test(env.OPENAI_BASE_URL || '')),
  async generate(env, { system, user }) {
    const j = await post(env.OPENAI_BASE_URL.replace(/\/+$/, '') + '/chat/completions', { Authorization: 'Bearer ' + env.OPENAI_API_KEY },
      { model: env.STUDIO_MODEL, max_tokens: MAX_TOKENS, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] });
    const c = j.choices?.[0];
    if (!c?.message?.content) throw new ProviderError('refused', 'The AI service returned nothing for this request.');
    if (c.finish_reason === 'length') throw new ProviderError('too_large', 'The application was too large to finish. Ask for something smaller.');
    return { text: c.message.content, model: j.model || env.STUDIO_MODEL, input_tokens: j.usage?.prompt_tokens || 0, output_tokens: j.usage?.completion_tokens || 0 };
  }
};

export const PROVIDERS = { anthropic, gemini, openai };

/** The configured adapter, or null when no provider is fully set up. */
export function provider(env) {
  const name = env.STUDIO_PROVIDER || 'anthropic', p = PROVIDERS[name];
  return p && p.ready(env) ? { name, generate: p.generate } : null;
}
