/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — utils.js
   Shared utilities, constants, and helper functions
   ═══════════════════════════════════════════════════════════ */

/* ─── MATH UTILITIES ─── */
const Utils = {
  lerp: (a, b, t) => a + (b - a) * t,
  
  /* ─── CONTACT INFO ─── */
  CONTACT: {
    email: 'swarnapudiishwar@gmail.com',
    linkedin: 'https://www.linkedin.com/in/swarnapudi-ishwar-baa1411b0/',
    github: 'https://github.com/pudiish'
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
