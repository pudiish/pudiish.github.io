/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — app.js
   Modules: Loader, Cursor, HeroParallax, ScrollParallax,
   Particles, ScrollReveal, Typewriter, GitHubProjects,
   SkillBars, ContactForm, Navigation, TiltEffect
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ─── LOADER ─── */
  const Loader = {
    init() {
      const el = document.querySelector('.loader');
      const fill = document.querySelector('.loader__bar-fill');
      const counter = document.querySelector('.loader__counter');
      if (!el) return;

      let progress = 0;
      const tick = () => {
        progress += Math.random() * 12 + 3;
        if (progress > 100) progress = 100;
        if (fill) fill.style.width = progress + '%';
        if (counter) counter.textContent = Math.round(progress) + '%';
        if (progress < 100) {
          requestAnimationFrame(tick);
        } else {
          setTimeout(() => {
            el.classList.add('loaded');
            document.body.style.overflow = '';
          }, 400);
        }
      };
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(tick);
    }
  };

  /* ─── CURSOR ─── */
  const Cursor = {
    init() {
      if (matchMedia('(pointer: coarse)').matches) return;
      const c = document.querySelector('.cursor');
      const f = document.querySelector('.cursor-follower');
      if (!c || !f) return;

      let mx = 0, my = 0, cx = 0, cy = 0, fx = 0, fy = 0;
      document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

      const loop = () => {
        cx = Utils.lerp(cx, mx, 0.25); cy = Utils.lerp(cy, my, 0.25);
        fx = Utils.lerp(fx, mx, 0.08); fy = Utils.lerp(fy, my, 0.08);
        c.style.transform = `translate(${cx}px, ${cy}px)`;
        f.style.transform = `translate(${fx}px, ${fy}px)`;
        requestAnimationFrame(loop);
      };
      loop();

      Utils.addCursorHoverEffect(c, f, 'a, button, .btn, .project-card, input, textarea');
    }
  };

  /* ─── HERO PARALLAX (mouse-driven) ─── */
  const HeroParallax = {
    init() {
      const layers = document.querySelectorAll('.parallax-layer');
      if (!layers.length) return;

      let mx = 0.5, my = 0.5;
      const hero = document.querySelector('.hero');
      if (!hero) return;

      hero.addEventListener('mousemove', e => {
        const rect = hero.getBoundingClientRect();
        mx = (e.clientX - rect.left) / rect.width;
        my = (e.clientY - rect.top) / rect.height;
      });

      const speeds = [2, 5, 10, 15, 20, 25];
      let cx = 0.5, cy = 0.5;
      const loop = () => {
        cx += (mx - cx) * 0.05;
        cy += (my - cy) * 0.05;
        const dx = (cx - 0.5);
        const dy = (cy - 0.5);
        layers.forEach((layer, i) => {
          const s = speeds[i] || 5;
          layer.style.transform = `translate(${dx * s}px, ${dy * s}px)`;
        });
        requestAnimationFrame(loop);
      };
      loop();
    }
  };

  /* ─── SCROLL PARALLAX (section backgrounds) ─── */
  const ScrollParallax = {
    init() {
      const bgs = document.querySelectorAll('.section__parallax-bg');
      if (!bgs.length) return;

      const onScroll = () => {
        const scrollY = window.scrollY;
        bgs.forEach(bg => {
          const section = bg.parentElement;
          const rect = section.getBoundingClientRect();
          const offset = rect.top * 0.15;
          bg.style.transform = `translateY(${offset}px)`;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  };

  /* ─── SCROLL PROGRESS BAR ─── */
  const ScrollProgress = {
    init() {
      const bar = document.querySelector('.scroll-progress');
      if (!bar) return;
      window.addEventListener('scroll', () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = h > 0 ? (window.scrollY / h * 100) + '%' : '0%';
      }, { passive: true });
    }
  };

  /* ─── PARTICLES ─── */
  const Particles = {
    init() {
      const container = document.querySelector('.hero__particles');
      if (!container) return;
      const colors = [
        { bg: '#00e5ff', glow: 'rgba(0,229,255,0.35)' },
        { bg: '#39ff8a', glow: 'rgba(57,255,138,0.3)' },
        { bg: '#b44dff', glow: 'rgba(180,77,255,0.25)' },
        { bg: '#ff8a2d', glow: 'rgba(255,138,45,0.3)' }
      ];
      const count = Math.min(30, Math.floor(window.innerWidth / 50));
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const c = colors[Math.floor(Math.random() * colors.length)];
        const size = (Math.random() * 3 + 1).toFixed(1);
        p.style.cssText = `
          left:${Math.random()*100}%;top:${Math.random()*100}%;
          --size:${size}px;--color:${c.bg};--glow:${c.glow};
          --opacity:${(Math.random()*0.4+0.1).toFixed(2)};
          --duration:${(Math.random()*8+4).toFixed(1)}s;
          --delay:${(Math.random()*5).toFixed(1)}s;
          --dx:${(Math.random()*60-30).toFixed(0)}px;
          --dy:${(Math.random()*60-30).toFixed(0)}px;
        `;
        frag.appendChild(p);
      }
      container.appendChild(frag);
    }
  };

  /* ─── SCROLL REVEAL ─── */
  const ScrollReveal = {
    init() {
      const els = document.querySelectorAll('[data-reveal]');
      if (!els.length) return;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      els.forEach(el => obs.observe(el));
    }
  };

  /* ─── TYPEWRITER ─── */
  const Typewriter = {
    init() {
      const el = document.getElementById('typewriter');
      if (!el) return;
      const phrases = (typeof SiteConfig !== 'undefined' && SiteConfig.typewriterPhrases)
        ? SiteConfig.typewriterPhrases
        : ['Software Developer'];
      let phraseIdx = 0, charIdx = 0, deleting = false;

      const type = () => {
        const current = phrases[phraseIdx];
        if (!deleting) {
          el.textContent = current.slice(0, charIdx + 1);
          charIdx++;
          if (charIdx === current.length) {
            setTimeout(() => { deleting = true; type(); }, 2000);
            return;
          }
          setTimeout(type, 70 + Math.random() * 40);
        } else {
          el.textContent = current.slice(0, charIdx - 1);
          charIdx--;
          if (charIdx === 0) {
            deleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            setTimeout(type, 400);
            return;
          }
          setTimeout(type, 35);
        }
      };
      // Delay start until hero animation settles
      setTimeout(type, 3200);
    }
  };

  /* ─── GITHUB PROJECTS ─── */
  const GitHubProjects = {
    init() {
      const grid = document.getElementById('projects-grid');
      if (!grid) return;

      // Show loading
      grid.innerHTML = `
        <div class="projects__loading">
          <div class="projects__loading-pulse"></div>
          <span>Fetching repositories…</span>
        </div>`;

      const ghCfg = typeof SiteConfig !== 'undefined' ? SiteConfig.github : {};
      const reposUrl = (ghCfg.reposEndpoint || 'https://api.github.com/users/pudiish/repos') + '?per_page=100&sort=updated';
      fetch(reposUrl)
        .then(r => {
          if (!r.ok) throw new Error('GitHub API error');
          return r.json();
        })
        .then(repos => {
          // Filter out forks and sort: prioritize JS/React repos, then by recency
          const priorityLangs = ghCfg.priorityLangs || ['JavaScript', 'TypeScript', 'Python'];
          const maxRepos = ghCfg.maxRepos || 4;
          const filtered = repos
            .filter(r => !r.fork)
            .sort((a, b) => {
              const langPriority = l => (priorityLangs.includes(l) ? 0 : 1);
              const diff = langPriority(a.language) - langPriority(b.language);
              if (diff !== 0) return diff;
              return new Date(b.updated_at) - new Date(a.updated_at);
            })
            .slice(0, maxRepos);

          if (!filtered.length) {
            grid.innerHTML = '<p style="color:var(--text-muted);text-align:center;grid-column:1/-1">No repositories found.</p>';
            return;
          }
          grid.innerHTML = filtered.map(repo => `
            <div class="project-card" data-reveal data-tilt>
              <h3 class="project-card__name">
                <a href="${this.escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">
                  ${this.escapeHtml(repo.name)}
                </a>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M17 7H7M17 7V17"/></svg>
              </h3>
              <p class="project-card__desc">${this.escapeHtml(repo.description || 'No description available.')}</p>
              <div class="project-card__meta">
                <span class="project-card__lang">${this.escapeHtml(repo.language || 'N/A')}</span>
                <span class="project-card__date">Updated ${this.relativeDate(repo.updated_at)}</span>
              </div>
            </div>
          `).join('');

          // Re-init reveal & tilt for injected cards
          ScrollReveal.init();
          TiltEffect.init();
        })
        .catch(() => {
          grid.innerHTML = `
            <p style="color:var(--text-muted);text-align:center;grid-column:1/-1">
              Unable to load repositories. <a href="${(typeof SiteConfig !== 'undefined' ? SiteConfig.contact.github : 'https://github.com/pudiish')}" target="_blank" rel="noopener noreferrer" style="color:var(--neon-pink)">View on GitHub</a>
            </p>`;
        });
    },
    escapeHtml(str) {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    },
    relativeDate(dateStr) {
      const diff = Date.now() - new Date(dateStr).getTime();
      const days = Math.floor(diff / 86400000);
      if (days < 1) return 'today';
      if (days < 30) return days + 'd ago';
      if (days < 365) return Math.floor(days / 30) + 'mo ago';
      return Math.floor(days / 365) + 'y ago';
    }
  };

  /* ─── SKILL BARS ─── */
  const SkillBars = {
    init() {
      const bars = document.querySelectorAll('.skill-bar');
      if (!bars.length) return;

      bars.forEach(bar => {
        const value = bar.dataset.value;
        bar.style.setProperty('--bar-width', value + '%');
        // Inject value label if not already present
        if (!bar.querySelector('.skill-bar__value')) {
          const span = document.createElement('span');
          span.className = 'skill-bar__value';
          span.textContent = value + '%';
          bar.appendChild(span);
        }
      });

      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('animated');
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.3 });
      bars.forEach(bar => obs.observe(bar));
    }
  };

  /* ─── CONTACT FORM ─── */
  const ContactForm = {
    init() {
      const form = document.getElementById('contact-form');
      if (!form) return;
      const msgEl = document.getElementById('form-message');

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        const origText = btn.textContent;
        btn.textContent = 'Sending…';
        btn.disabled = true;

        const data = {
          firstName: form.firstName.value.trim(),
          lastName: form.lastName.value.trim(),
          email: form.email.value.trim(),
          message: form.message.value.trim()
        };

        // Basic validation
        if (!data.firstName || !data.email || !data.message) {
          this.showMessage(msgEl, 'Please fill in all required fields.', 'error');
          btn.textContent = origText;
          btn.disabled = false;
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
          this.showMessage(msgEl, 'Please enter a valid email address.', 'error');
          btn.textContent = origText;
          btn.disabled = false;
          return;
        }

        try {
          // Try Firebase if available
          if (typeof firebase !== 'undefined' && firebase.firestore) {
            const db = firebase.firestore();
            await db.collection('contacts').add({
              ...data,
              timestamp: firebase.firestore.FieldValue.serverTimestamp(),
              read: false
            });
          } else {
            // Fallback: simulate success (replace with your backend endpoint)
            await new Promise(resolve => setTimeout(resolve, 800));
          }
          this.showMessage(msgEl, 'Message sent! I\'ll get back to you soon.', 'success');
          form.reset();
        } catch (err) {
          this.showMessage(msgEl, 'Something went wrong. Please try again.', 'error');
        } finally {
          btn.textContent = origText;
          btn.disabled = false;
        }
      });
    },
    showMessage(el, text, type) {
      if (!el) return;
      el.textContent = text;
      el.className = 'form__message ' + type;
      setTimeout(() => { el.className = 'form__message'; }, 5000);
    }
  };

  /* ─── NAVIGATION ─── */
  const Navigation = {
    init() {
      const nav = document.querySelector('.nav');
      const menuBtn = document.querySelector('.nav__menu-btn');
      const mobileMenu = document.querySelector('.mobile-menu');

      // Build nav links from config if containers are empty
      if (typeof SiteConfig !== 'undefined' && SiteConfig.nav) {
        const desktopContainer = document.getElementById('nav-links');
        const mobileContainer = document.getElementById('mobile-menu');
        const currentPage = location.pathname.split('/').pop() || 'index.html';

        if (desktopContainer && !desktopContainer.children.length) {
          desktopContainer.innerHTML = SiteConfig.nav.map(item => {
            const isActive = item.href.split('#')[0] === currentPage || item.href === currentPage;
            const accentStyle = item.accent ? ' style="color:var(--neon-pink);text-shadow:0 0 8px var(--neon-pink-glow);"' : '';
            return `<a href="${item.href}" class="nav__link${isActive ? ' active' : ''}"${accentStyle}>${item.label}</a>`;
          }).join('');
        }
        if (mobileContainer && !mobileContainer.children.length) {
          mobileContainer.innerHTML = SiteConfig.nav.map(item =>
            `<a href="${item.href}" class="mobile-menu__link">${item.label}</a>`
          ).join('');
        }
      }

      const mobileLinks = document.querySelectorAll('.mobile-menu__link');

      // Scrolled state
      if (nav) {
        window.addEventListener('scroll', () => {
          nav.classList.toggle('scrolled', window.scrollY > 60);
        }, { passive: true });
      }

      // Mobile menu
      if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
          menuBtn.classList.toggle('active');
          mobileMenu.classList.toggle('open');
          document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
        });
        mobileLinks.forEach(link => {
          link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            mobileMenu.classList.remove('open');
            document.body.style.overflow = '';
          });
        });
      }

      // Smooth scroll for all anchor links
      document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
          const id = link.getAttribute('href');
          if (id === '#') return;
          const target = document.querySelector(id);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });
    }
  };

  /* ─── TILT EFFECT ─── */
  const TiltEffect = {
    init() {
      if (matchMedia('(pointer: coarse)').matches) return;
      document.querySelectorAll('[data-tilt]').forEach(el => {
        el.addEventListener('mousemove', e => {
          const rect = el.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          el.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
        });
        el.addEventListener('mouseleave', () => {
          el.style.transform = '';
        });
      });
    }
  };

  /* ─── INIT ─── */
  document.addEventListener('DOMContentLoaded', () => {
    Loader.init();
    Cursor.init();
    HeroParallax.init();
    ScrollParallax.init();
    ScrollProgress.init();
    Particles.init();
    ScrollReveal.init();
    Typewriter.init();
    GitHubProjects.init();
    SkillBars.init();
    ContactForm.init();
    Navigation.init();
    TiltEffect.init();
  });
})();
