
export function qs(selector, scope = document) {
  return  (scope.querySelector(selector));
}

export function qsa(selector, scope = document) {
  return  (Array.from(scope.querySelectorAll(selector)));
}

export function setHTML(element, html) {
  if (!element) {
    console.warn('[dom] setHTML: target element is null', { html: html.slice(0, 80) });
    return;
  }
  element.innerHTML = html;
}

export function setText(element, text) {
  if (!element) return;
  element.textContent = text;
}

export function on(target, event, handler, options) {
  if (!target) return () => {};
  target.addEventListener(event, handler, options);
  return () => target.removeEventListener(event, handler, options);
}

export function setAriaBoolean(element, attr, value) {
  if (!element) return;
  element.setAttribute(attr, String(value));
}

export function getTheme() {
  return  (
    document.documentElement.getAttribute('data-theme') ?? 'light'
  );
}

export function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  setTheme(next);
  return next;
}
