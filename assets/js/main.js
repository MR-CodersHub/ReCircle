/* ==========================================================================
   CleanSphere Global UI Interactions (Vanilla JavaScript ES6)
   Theme & RTL persistence, Navbar, Dropdowns, Drawer, Lightbox, Toasts, Reveal
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_THEME = 'cleansphere-theme';
  const STORAGE_DIR = 'cleansphere-dir';

  const UI = {
    init() {
      this.initTheme();
      this.initDirection();
      this.initStickyHeader();
      this.initDropdowns();
      this.initMobileDrawer();
      this.initActiveNav();
      this.initScrollReveal();
      this.initBackToTop();
      this.initLightbox();
      this.initNewsletter();
    },

    /* ---- Theme Toggle (Light / Dark) ---- */
    initTheme() {
      const saved = localStorage.getItem(STORAGE_THEME);
      const initial = saved === 'dark' ? 'dark' : 'light';
      this.applyTheme(initial, false);

      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const current = document.documentElement.getAttribute('data-theme') || 'light';
          const next = current === 'dark' ? 'light' : 'dark';
          this.applyTheme(next, true);
        });
      });
    },

    applyTheme(theme, notify) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(STORAGE_THEME, theme);

      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        const isDark = theme === 'dark';
        btn.setAttribute('aria-pressed', String(isDark));
        btn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
        const label = btn.querySelector('[data-theme-label]');
        if (label) {
          label.textContent = isDark ? 'Light' : 'Dark';
        }
        const sun = btn.querySelector('.icon-sun');
        const moon = btn.querySelector('.icon-moon');
        if (sun && moon) {
          sun.style.display = isDark ? 'block' : 'none';
          moon.style.display = isDark ? 'none' : 'block';
        }
      });

      if (notify) {
        this.showToast(
          theme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled',
          'Your theme preference is saved in this browser.'
        );
      }
    },

    /* ---- Layout Direction Toggle (LTR / RTL) ---- */
    initDirection() {
      const saved = localStorage.getItem(STORAGE_DIR);
      const initial = saved === 'rtl' ? 'rtl' : 'ltr';
      this.applyDirection(initial, false);

      document.querySelectorAll('[data-dir-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const current = document.documentElement.getAttribute('dir') || 'ltr';
          const next = current === 'rtl' ? 'ltr' : 'rtl';
          this.applyDirection(next, true);
        });
      });
    },

    applyDirection(dir, notify) {
      document.documentElement.setAttribute('dir', dir);
      localStorage.setItem(STORAGE_DIR, dir);

      document.querySelectorAll('[data-dir-toggle]').forEach((btn) => {
        const isRtl = dir === 'rtl';
        btn.setAttribute('aria-pressed', String(isRtl));
        btn.setAttribute('aria-label', isRtl ? 'Switch layout to Left-to-Right' : 'Switch layout to Right-to-Left');
        const label = btn.querySelector('[data-dir-label]');
        if (label) {
          label.textContent = isRtl ? 'LTR' : 'RTL';
        }
      });

      if (notify) {
        this.showToast(
          dir === 'rtl' ? 'RTL layout active' : 'LTR layout active',
          'Layout direction preference is saved locally.'
        );
      }
    },

    /* ---- Sticky Navbar Scroll State ---- */
    initStickyHeader() {
      const header = document.querySelector('.site-header');
      if (!header) return;

      const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 20);
      };

      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    },

    /* ---- Desktop Dropdown Navigation ---- */
    initDropdowns() {
      const items = document.querySelectorAll('.nav-item[data-dropdown]');
      if (!items.length) return;

      const closeAll = () => {
        items.forEach((item) => {
          item.classList.remove('is-open');
          const trigger = item.querySelector('[data-dropdown-trigger]');
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
      };

      items.forEach((item) => {
        const trigger = item.querySelector('[data-dropdown-trigger]');
        if (!trigger) return;

        trigger.addEventListener('click', (e) => {
          const isButton = trigger.tagName === 'BUTTON';
          if (isButton || trigger.getAttribute('aria-expanded') === 'false') {
            e.preventDefault();
            const wasOpen = item.classList.contains('is-open');
            closeAll();
            if (!wasOpen) {
              item.classList.add('is-open');
              trigger.setAttribute('aria-expanded', 'true');
            }
          }
        });
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-item[data-dropdown]')) {
          closeAll();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAll();
      });
    },

    /* ---- Mobile Navigation Drawer ---- */
    initMobileDrawer() {
      const openBtn = document.querySelector('[data-mobile-open]');
      const closeBtn = document.querySelector('[data-mobile-close]');
      const drawer = document.querySelector('.mobile-drawer');
      const backdrop = document.querySelector('.mobile-backdrop');

      if (!openBtn || !drawer || !backdrop) return;

      const openDrawer = () => {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        openBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        if (closeBtn) closeBtn.focus();
      };

      const closeDrawer = () => {
        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        openBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      };

      openBtn.addEventListener('click', openDrawer);
      if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
      backdrop.addEventListener('click', closeDrawer);

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          closeDrawer();
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          closeDrawer();
          openBtn.focus();
        }
      });
    },

    /* ---- Active Navigation State ---- */
    initActiveNav() {
      const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      document.querySelectorAll('[data-nav-match]').forEach((el) => {
        const matches = (el.getAttribute('data-nav-match') || '')
          .split(',')
          .map((s) => s.trim().toLowerCase());
        if (matches.includes(currentFile)) {
          el.classList.add('is-active');
        }
      });
    },

    /* ---- Scroll Reveal Animations ---- */
    initScrollReveal() {
      const targets = document.querySelectorAll('.reveal');
      if (!targets.length) return;

      if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );

      targets.forEach((el) => observer.observe(el));
    },

    /* ---- Back to Top Button ---- */
    initBackToTop() {
      const btn = document.querySelector('[data-back-to-top]');
      if (!btn) return;

      const toggle = () => {
        btn.classList.toggle('is-visible', window.scrollY > 380);
      };

      toggle();
      window.addEventListener('scroll', toggle, { passive: true });
      btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    },

    /* ---- Image Lightbox / Zoom Modal ---- */
    initLightbox() {
      const triggers = document.querySelectorAll('[data-lightbox]');
      if (!triggers.length) return;

      let modal = document.getElementById('cs-lightbox');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'cs-lightbox';
        modal.className = 'lightbox';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Image preview');
        modal.innerHTML = `
          <div class="lightbox__dialog">
            <button type="button" class="lightbox__close" aria-label="Close image preview">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
            <img class="lightbox__img" src="" alt="">
            <p class="lightbox__caption"></p>
          </div>
        `;
        document.body.appendChild(modal);
      }

      const imgEl = modal.querySelector('.lightbox__img');
      const capEl = modal.querySelector('.lightbox__caption');
      const closeBtn = modal.querySelector('.lightbox__close');

      const openLightbox = (src, alt, caption) => {
        imgEl.src = src;
        imgEl.alt = alt || '';
        capEl.textContent = caption || alt || '';
        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      };

      const closeLightbox = () => {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
      };

      triggers.forEach((trigger) => {
        if (!trigger.hasAttribute('tabindex')) {
          trigger.setAttribute('tabindex', '0');
        }
        trigger.setAttribute('role', 'button');

        const activate = () => {
          const img = trigger.querySelector('img') || trigger;
          const src = trigger.getAttribute('data-lightbox-src') || img.getAttribute('src');
          const alt = img.getAttribute('alt') || '';
          const caption = trigger.getAttribute('data-lightbox-caption') || alt;
          if (src) openLightbox(src, alt, caption);
        };

        trigger.addEventListener('click', activate);
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activate();
          }
        });
      });

      closeBtn.addEventListener('click', closeLightbox);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeLightbox();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
          closeLightbox();
        }
      });
    },

    /* ---- Toast Notifications ---- */
    showToast(title, message, variant = 'success') {
      let region = document.querySelector('.toast-region');
      if (!region) {
        region = document.createElement('div');
        region.className = 'toast-region';
        region.setAttribute('aria-live', 'polite');
        region.setAttribute('aria-atomic', 'true');
        document.body.appendChild(region);
      }

      const toast = document.createElement('div');
      toast.className = `toast ${variant === 'error' ? 'toast--error' : ''}`;
      const iconSvg =
        variant === 'error'
          ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#F7B3AE" stroke-width="2.2" style="flex-shrink:0;margin-top:2px;" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>'
          : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#C4D96B" stroke-width="2.2" style="flex-shrink:0;margin-top:2px;" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>';
      toast.innerHTML = `
        ${iconSvg}
        <div>
          <strong style="display:block;font-size:0.875rem;margin-bottom:0.15rem;"></strong>
          <span style="opacity:0.9;font-size:0.8125rem;"></span>
        </div>
      `;
      toast.querySelector('strong').textContent = title;
      toast.querySelector('span').textContent = message;

      region.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
        setTimeout(() => toast.remove(), 240);
      }, 4200);
    },

    /* ---- Footer Newsletter Form (Honest Front-End Demonstration) ---- */
    initNewsletter() {
      const forms = document.querySelectorAll('[data-newsletter-form]');
      forms.forEach((form) => {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = form.querySelector('input[type="email"]');
          const feedback = form.parentElement.querySelector('[data-newsletter-feedback]');
          const value = (input?.value || '').trim();
          const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

          if (!valid) {
            if (feedback) {
              feedback.textContent = 'Please enter a valid business email address.';
              feedback.style.color = '#F7B3AE';
            }
            this.showToast('Invalid email', 'Please provide a valid email address.', 'error');
            input?.focus();
            return;
          }

          if (feedback) {
            feedback.textContent = 'Demo notice: Email format validated on the front end. No mailing list subscription is active without a connected backend.';
            feedback.style.color = 'var(--accent-highlight)';
          }
          this.showToast(
            'Front-end preview recorded',
            'Newsletter submission is a demonstration preview until connected to a mail backend.'
          );
          form.reset();
        });
      });
    }
  };

  window.CleanSphereUI = UI;
  document.addEventListener('DOMContentLoaded', () => UI.init());
})();
