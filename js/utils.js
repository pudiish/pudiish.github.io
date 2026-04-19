/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — utils.js
   Shared utilities, constants, and helper functions
   ═══════════════════════════════════════════════════════════ */

/* ─── MATH UTILITIES ─── */
const Utils = {
  lerp: (a, b, t) => a + (b - a) * t,

  /* ─── CONTACT INFO (delegates to SiteConfig) ─── */
  get CONTACT() {
    return typeof SiteConfig !== 'undefined' ? SiteConfig.contact : {};
  },

  /* ─── DOM UTILITIES ─── */
  addCursorHoverEffect: (cursor, follower, selectors) => {
    if (!cursor || !follower) return;
    document.querySelectorAll(selectors).forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('cursor--hover');
        follower.classList.add('cursor-follower--hover');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('cursor--hover');
        follower.classList.remove('cursor-follower--hover');
      });
    });
  }
};
