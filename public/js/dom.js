export const $ = (id) => document.getElementById(id);
export const show = (el) => el.classList.remove("hidden");
export const hide = (el) => el.classList.add("hidden");
export const toggle = (el, visible) => el.classList.toggle("hidden", !visible);

export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]);

export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
