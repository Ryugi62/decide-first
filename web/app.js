// Browser shell shared by every screen. Rules live in ../src (domain / application); this file only wires I/O.
import { createStore } from '../src/adapters/localStore.js';
import { replayNow } from '../src/application/flow.js';
import { offlineCritic } from '../src/adapters/offlineCritic.js';
import { openAiCompatibleCritic } from '../src/adapters/httpCritic.js';

export const store = createStore(window.localStorage);
// Back/forward cache would show a stale screen (e.g. an already-reviewed challenge). Re-route from fresh state.
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
export const param = (k) => new URLSearchParams(location.search).get(k);
export const $ = (sel) => document.querySelector(sel);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const emoji = (cp) => `https://static.toss.im/3d-emojis/u${cp}.png`;

// Time: real decisions use the device clock; practice (replay) decisions use the original timeline.
export const nowFor = (d) => (d && d.replay ? replayNow(d, Date.now()) : new Date().toISOString());
export const newId = () => `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

export function critics() {
  const s = store.settings();
  return s.baseUrl && s.model ? [openAiCompatibleCritic({ name: s.name || 'free-tier', baseUrl: s.baseUrl, model: s.model, apiKey: s.apiKey || '' })] : [];
}
export const fallback = offlineCritic;
export const criticLabel = (name) => (name === 'offline' ? 'Offline checklist (no AI call, free)' : `${name} (free tier)`);

export function fmtDate(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
export const pct = (p) => `${Math.round(p * 100)}%`;
export const sureWord = (n) => (n >= 90 ? 'almost certain' : n >= 75 ? 'confident' : n >= 60 ? 'fairly sure' : n >= 45 ? 'about even' : 'doubtful');

// Missing decision → say why and give a way back (no dead ends).
export function notFound() {
  document.querySelector('main').innerHTML = `
    <div class="hero fade"><img src="${emoji('1F9E9')}" alt="" width="96" height="96">
    <h1>We couldn't find that decision</h1><p class="sub">It is stored only in the browser where you wrote it.</p></div>`;
  setCta('<a class="btn primary" href="index.html">Go to your decisions</a>');
}

export function setCta(html) {
  let el = document.querySelector('.cta');
  if (!el) {
    el = document.createElement('div');
    el.className = 'cta';
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="cta-in">${html}</div>`;
}

// Error next to the field it is about, scrolled into view (never hidden under the fixed button).
export function showError(err, field, text) {
  err.textContent = text;
  const anchor = field && (field.closest('.field') || field.closest('.choices') || field);
  if (anchor && anchor.nextElementSibling !== err) anchor.insertAdjacentElement('afterend', err);
  if (field && field.setAttribute && field.classList.contains('input')) { field.setAttribute('aria-invalid', 'true'); field.addEventListener('input', () => field.removeAttribute('aria-invalid'), { once: true }); }
  const box = err.getBoundingClientRect();
  if (box.top < 72 || box.bottom > window.innerHeight - 160) err.scrollIntoView({ block: 'center' });
  if (field && field.focus) field.focus({ preventScroll: true });
}
export const shortDate = (iso) => new Date(`${String(iso).slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

// A % slider with no anchored default: grey and "?%" until the person taps, drags or uses the keys.
export function lazyRange(input, out, word, onSet) {
  let set = false;
  const paint = () => {
    input.style.setProperty('--fill', `${((Number(input.value) - 1) / 98) * 100}%`);
    input.classList.toggle('unset', !set); out.classList.toggle('unset', !set);
    out.textContent = set ? `${input.value}%` : '?%';
    if (word) word.textContent = set ? sureWord(Number(input.value)) : 'Not set — tap the bar';
  };
  const touch = () => { set = true; paint(); if (onSet) onSet(); };
  input.addEventListener('input', touch); input.addEventListener('change', touch); input.addEventListener('pointerdown', touch);
  input.addEventListener('keydown', (e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) touch(); });
  paint();
  return { isSet: () => set, reset() { set = false; input.value = 50; paint(); } };
}

export function bindRange(input, out, word) {
  const paint = () => { out.textContent = `${input.value}%`; if (word) word.textContent = sureWord(Number(input.value)); };
  input.addEventListener('input', paint);
  paint();
}
