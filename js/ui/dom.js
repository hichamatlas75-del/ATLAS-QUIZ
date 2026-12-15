/**
 * ATLAS QUIZ — Shared UI helpers (escaping, toasts, modals)
 */
export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showToast(message, kind = 'info', ms = 2800) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast toast--${kind}`;
  el.setAttribute('role', 'status');
  el.textContent = message;
  root.appendChild(el);
  while (root.children.length > 3) root.removeChild(root.firstChild);
  setTimeout(() => el.remove(), ms);
}

let lastFocus = null;
let escHandler = null;

export function openModal(html, { onClose, labelledBy = 'modal-title' } = {}) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  lastFocus = document.activeElement;
  root.innerHTML = `<div class="modal-card" role="document" aria-labelledby="${labelledBy}">${html}</div>`;
  root.hidden = false;
  root.setAttribute('aria-labelledby', labelledBy);
  const close = () => closeModal(onClose);
  root.onclick = (e) => {
    if (e.target === root) close();
  };
  root.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', close));
  escHandler = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', escHandler);
  const focusable = root.querySelector('button, [href], input, select');
  if (focusable) focusable.focus();
  return root;
}

export function closeModal(onClose) {
  const root = document.getElementById('modal-root');
  if (!root || root.hidden) return;
  root.hidden = true;
  root.innerHTML = '';
  root.onclick = null;
  if (escHandler) {
    document.removeEventListener('keydown', escHandler);
    escHandler = null;
  }
  if (typeof onClose === 'function') onClose();
  if (lastFocus && typeof lastFocus.focus === 'function') {
    try { lastFocus.focus(); } catch (_) { /* ignore */ }
  }
}

export function isModalOpen() {
  const root = document.getElementById('modal-root');
  return Boolean(root && !root.hidden);
}
