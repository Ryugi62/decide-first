// Critic adapter for any OpenAI-compatible free tier (Groq, OpenRouter :free models, local Ollama).
// The key is supplied by whoever runs the app; it is never stored in the repo.
import { buildCriticPrompt, parseChallenges } from '../domain/criticPrompt.js';

export function openAiCompatibleCritic({ name, baseUrl, model, apiKey, fetch = globalThis.fetch, timeoutMs = 20_000 }) {
  return {
    name,
    async critique(d, frame = null) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST',
          signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}) },
          body: JSON.stringify({ model, temperature: 0.4, max_tokens: 400, messages: [{ role: 'user', content: buildCriticPrompt(d, frame) }] }),
        });
        if (!res.ok) throw Object.assign(new Error(`${name} http ${res.status}`), { status: res.status });
        const body = await res.json();
        return parseChallenges(body?.choices?.[0]?.message?.content);
      } catch (e) {
        if (e.name === 'AbortError') throw Object.assign(new Error(`${name} timeout`), { code: 'TIMEOUT' });
        throw e;
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
