/**
 * AgriSense — DOM Utilities
 *
 * Lightweight helpers for safe DOM manipulation.
 * Components should prefer these over direct DOM API calls
 * to centralise error handling and enable future testing.
 */

/* ── Selection ────────────────────────────────────────────── */

/**
 * Typed querySelector with optional scope.
 * @template {Element} T
 * @param {string}         selector
 * @param {ParentNode}     [scope=document]
 * @returns {T|null}
 */
export function qs(selector, scope = document) {
  return /** @type {T|null} */ (scope.querySelector(selector));
}

/**
 * querySelectorAll → plain Array (never NodeList).
 * @template {Element} T
 * @param {string}     selector
 * @param {ParentNode} [scope=document]
 * @returns {T[]}
 */
export function qsa(selector, scope = document) {
  return /** @type {T[]} */ (Array.from(scope.querySelectorAll(selector)));
}

/* ── Mutation ─────────────────────────────────────────────── */

/**
 * Safely set innerHTML on an element.
 * Only use with template strings you control — not with
 * user-provided content (XSS risk).
 *
 * @param {Element|null} element
 * @param {string}       html
 */
export function setHTML(element, html) {
  if (!element) {
    console.warn('[dom] setHTML: target element is null', { html: html.slice(0, 80) });
    return;
  }
  element.innerHTML = html;
}

/**
 * Set text content safely (XSS-safe — no HTML parsed).
 *
 * @param {Element|null} element
 * @param {string}       text
 */
export function setText(element, text) {
  if (!element) return;
  element.textContent = text;
}

/* ── Events ───────────────────────────────────────────────── */

/**
 * Add an event listener and return a cleanup function.
 *
 * @param {EventTarget|null}      target
 * @param {string}                event
 * @param {EventListenerOrEventListenerObject} handler
 * @param {AddEventListenerOptions} [options]
 * @returns {() => void}  Call to remove the listener.
 */
export function on(target, event, handler, options) {
  if (!target) return () => {};
  target.addEventListener(event, handler, options);
  return () => target.removeEventListener(event, handler, options);
}

/* ── Attribute Helpers ────────────────────────────────────── */

/**
 * Toggle a boolean ARIA attribute between 'true' and 'false'.
 *
 * @param {Element|null} element
 * @param {string}       attr       - e.g. 'aria-expanded'
 * @param {boolean}      value
 */
export function setAriaBoolean(element, attr, value) {
  if (!element) return;
  element.setAttribute(attr, String(value));
}

/* ── Theme ────────────────────────────────────────────────── */

/**
 * Get the current theme.
 * @returns {'light'|'dark'}
 */
export function getTheme() {
  return /** @type {'light'|'dark'} */ (
    document.documentElement.getAttribute('data-theme') ?? 'light'
  );
}

/**
 * Set the theme on <html data-theme="…">.
 * @param {'light'|'dark'} theme
 */
export function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

/**
 * Toggle between light and dark.
 * @returns {'light'|'dark'} The new theme value.
 */
export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  setTheme(next);
  return next;
}
