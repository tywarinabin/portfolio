'use strict';

(function () {
  // =========================================================================
  // CONSTANTS & SAFE HELPERS
  // =========================================================================
  const THEME_STORAGE_KEY = 'nt-theme';
  const CONTACT_EMAIL = 'nabintywari111@gmail.com';
  const MAX_TOASTS = 3;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function $(selector, root = document) {
    return root ? root.querySelector(selector) : null;
  }

  function $$(selector, root = document) {
    return root ? Array.from(root.querySelectorAll(selector)) : [];
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (_err) {
      return false;
    }
  }

  function trackEvent(eventName, params = {}) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      }
    } catch (_err) {
      // Analytics failures must never disrupt UX.
    }
  }

  function handleUnexpectedError(context, err) {
    // Log minimal diagnostic metadata without leaking sensitive user data.
    if (window.console && typeof window.console.error === 'function') {
      const reason = err && err.message ? err.message : 'Unexpected client error';
      window.console.error(`[Portfolio:${context}]`, reason);
    }
  }

  // =========================================================================
  // TOAST NOTIFICATION SYSTEM (XSS-safe textContent only)
  // =========================================================================
  function showToast(message, type = 'info', durationMs = 4200) {
    const container = $('#toastContainer');
    if (!container || !message) return;

    try {
      while (container.children.length >= MAX_TOASTS) {
        container.removeChild(container.firstElementChild);
      }

      const toast = document.createElement('div');
      const isError = type === 'error';
      const isSuccess = type === 'success';

      const colorClasses = isError
        ? 'border-red-300/80 text-red-800 dark:border-red-500/35 dark:text-red-200'
        : isSuccess
          ? 'border-emerald-300/80 text-emerald-800 dark:border-emerald-500/35 dark:text-emerald-200'
          : 'border-slate-300/70 text-slate-800 dark:border-white/15 dark:text-slate-100';

      const iconClass = isError
        ? 'fas fa-circle-exclamation text-red-600 dark:text-red-400'
        : isSuccess
          ? 'fas fa-circle-check text-emerald-600 dark:text-emerald-400'
          : 'fas fa-circle-info text-brand-600 dark:text-brand-400';

      toast.className = `toast-item liquid-glass pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium shadow-lg sm:text-sm ${colorClasses}`;
      toast.setAttribute('role', isError ? 'alert' : 'status');

      const icon = document.createElement('i');
      icon.className = `${iconClass} mt-0.5 shrink-0`;
      icon.setAttribute('aria-hidden', 'true');

      const text = document.createElement('span');
      text.className = 'flex-1 leading-snug';
      text.textContent = String(message);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-65 hover:opacity-100 transition cursor-pointer';
      closeBtn.setAttribute('aria-label', 'Dismiss notification');

      const closeIcon = document.createElement('i');
      closeIcon.className = 'fas fa-xmark text-xs';
      closeIcon.setAttribute('aria-hidden', 'true');
      closeBtn.appendChild(closeIcon);

      let timerId = null;
      const removeToast = () => {
        if (timerId) window.clearTimeout(timerId);
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      };

      closeBtn.addEventListener('click', removeToast);

      toast.appendChild(icon);
      toast.appendChild(text);
      toast.appendChild(closeBtn);
      container.appendChild(toast);

      if (durationMs > 0) {
        timerId = window.setTimeout(removeToast, durationMs);
      }
    } catch (err) {
      handleUnexpectedError('toast', err);
    }
  }

  // =========================================================================
  // GLOBAL RUNTIME ERROR & UNHANDLED REJECTION HANDLERS
  // =========================================================================
  let lastGlobalToastAt = 0;
  function notifyGlobalError(context, err) {
    handleUnexpectedError(context, err);
    const now = Date.now();
    if (now - lastGlobalToastAt > 8000) {
      lastGlobalToastAt = now;
      showToast('Something went wrong while running a page feature. Please refresh if the issue persists.', 'error');
    }
  }

  window.addEventListener('error', (event) => {
    // Ignore benign cross-origin script errors without details and resource load errors handled separately.
    if (!event || event.target !== window) return;
    notifyGlobalError('window.error', event.error || new Error(event.message));
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (!event) return;
    notifyGlobalError('unhandledrejection', event.reason);
  });

  // =========================================================================
  // THEME TOGGLE (Light / Dark + Safe Persistence)
  // =========================================================================
  function initThemeToggle() {
    const toggleBtn = $('#themeToggle');
    const themeMeta = $('#themeColorMeta');
    const root = document.documentElement;

    function applyTheme(isDark, persist) {
      root.classList.toggle('dark', isDark);
      if (themeMeta) {
        themeMeta.setAttribute('content', isDark ? '#070b14' : '#f3f6fb');
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(isDark));
        toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      }
      if (persist) {
        safeStorageSet(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
      }
    }

    // Sync button attributes with initial class set in <head>.
    applyTheme(root.classList.contains('dark'), false);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const nextIsDark = !root.classList.contains('dark');
        applyTheme(nextIsDark, true);
        trackEvent('theme_toggle', { theme: nextIsDark ? 'dark' : 'light' });
      });
    }

    try {
      if (window.matchMedia) {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onSystemChange = (e) => {
          if (!safeStorageGet(THEME_STORAGE_KEY)) {
            applyTheme(e.matches, false);
          }
        };
        if (typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', onSystemChange);
        }
      }
    } catch (err) {
      handleUnexpectedError('themeMedia', err);
    }
  }

  // =========================================================================
  // MOBILE NAVIGATION DRAWER (Accessible + Responsive Auto-Close)
  // =========================================================================
  function initMobileMenu() {
    const menuToggle = $('#menuToggle');
    const menuIcon = $('#menuIcon');
    const drawer = $('#mobileDrawer');
    if (!menuToggle || !drawer) return;

    function setOpen(isOpen) {
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      drawer.classList.toggle('is-open', isOpen);
      drawer.classList.toggle('is-closed', !isOpen);
      if (menuIcon) {
        menuIcon.className = isOpen ? 'fas fa-xmark text-base' : 'fas fa-bars text-base';
      }
    }

    menuToggle.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      setOpen(!isOpen);
    });

    $$('.mobile-nav-link', drawer).forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!drawer.classList.contains('is-open')) return;
      if (!drawer.contains(e.target) && !menuToggle.contains(e.target)) {
        setOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  // =========================================================================
  // DELAYED / LAZY IMAGE LOADING + SKELETON REVEAL + ERROR FALLBACK
  // =========================================================================
  function initLazyImages() {
    const lazyImages = $$('img.lazy-media');
    if (!lazyImages.length) return;

    function hydrateImage(img) {
      if (!img || img.dataset.hydrated === 'true') return;
      img.dataset.hydrated = 'true';

      const wrap = img.closest('.lazy-media-wrap');
      const targetSrc = img.dataset.src;

      const onLoad = () => {
        img.classList.add('is-loaded');
        if (wrap) wrap.classList.add('is-ready');
      };

      const onError = () => {
        img.classList.add('is-broken');
        if (wrap) {
          wrap.classList.remove('is-ready');
          wrap.classList.add('is-error');
        }
        handleUnexpectedError('imageLoad', new Error(`Failed to load ${targetSrc || img.src}`));
      };

      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', onError, { once: true });

      if (targetSrc) {
        img.src = targetSrc;
      }

      if (img.complete) {
        if (img.naturalWidth > 0) {
          onLoad();
        } else if (targetSrc) {
          // Wait for new targetSrc load event to fire.
        } else {
          onError();
        }
      }
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              hydrateImage(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '200px 0px', threshold: 0.01 }
      );

      lazyImages.forEach((img) => observer.observe(img));
    } else {
      lazyImages.forEach(hydrateImage);
    }
  }

  // =========================================================================
  // SCROLL REVEAL (Progressive Enhancement — Fails Open)
  // =========================================================================
  function initScrollReveal() {
    const items = $$('.reveal-item');
    if (!items.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));

    // Safety fallback: ensure nothing stays hidden after prolonged inactivity.
    window.setTimeout(() => {
      items.forEach((el) => el.classList.add('is-visible'));
    }, 2200);
  }

  // =========================================================================
  // HEADER SCROLL STATE, ACTIVE NAV HIGHLIGHT & BACK-TO-TOP
  // =========================================================================
  function initScrollChrome() {
    const header = $('#siteHeader');
    const backToTop = $('#backToTop');
    const sections = $$('main section[id]');
    const navLinks = $$('.nav-link');

    let ticking = false;

    function updateChrome() {
      const y = window.scrollY || window.pageYOffset || 0;

      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }

      if (backToTop) {
        backToTop.classList.toggle('is-visible', y > 360);
      }

      if (sections.length && navLinks.length) {
        let activeId = sections[0].id;
        for (let i = 0; i < sections.length; i += 1) {
          const top = sections[i].offsetTop - 130;
          if (y >= top) activeId = sections[i].id;
        }
        navLinks.forEach((link) => {
          const href = link.getAttribute('href');
          link.classList.toggle('is-active', href === `#${activeId}`);
        });
      }

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateChrome);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateChrome();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // =========================================================================
  // PROJECT FILTER TOGGLES + EXPAND / COLLAPSE
  // =========================================================================
  function initProjects() {
    const filterButtons = $$('.filter-btn');
    const cards = $$('.project-card');
    const toggleBtn = $('#toggleProjectsBtn');
    const toggleLabel = $('#toggleProjectsLabel');
    const toggleIcon = $('#toggleProjectsIcon');
    const emptyState = $('#projectsEmptyState');
    const resetFilterBtn = $('#resetFilterBtn');

    if (!cards.length) return;

    let activeFilter = 'all';
    let showAllExtra = false;

    function renderProjects() {
      let visibleCount = 0;
      let extraMatchCount = 0;

      cards.forEach((card) => {
        const category = card.dataset.category || '';
        const isExtra = card.classList.contains('extra-project');
        const matchesFilter = activeFilter === 'all' || category === activeFilter;

        if (!matchesFilter) {
          card.classList.add('is-hidden');
          return;
        }

        if (isExtra) extraMatchCount += 1;

        // When filtering a specific category, show all matching cards immediately.
        const shouldShow = activeFilter !== 'all' || !isExtra || showAllExtra;
        card.classList.toggle('is-hidden', !shouldShow);

        if (shouldShow) {
          visibleCount += 1;
          card.classList.add('is-visible');
        }
      });

      if (emptyState) {
        emptyState.classList.toggle('hidden', visibleCount > 0);
      }

      if (toggleBtn && toggleLabel && toggleIcon) {
        const canToggle = activeFilter === 'all' && extraMatchCount > 0;
        toggleBtn.classList.toggle('hidden', !canToggle);
        toggleBtn.setAttribute('aria-expanded', String(showAllExtra));
        toggleLabel.textContent = showAllExtra
          ? 'Show Fewer Projects'
          : `Show More Projects (${extraMatchCount})`;
        toggleIcon.className = showAllExtra ? 'fas fa-minus text-xs' : 'fas fa-plus text-xs';
      }
    }

    function setFilter(nextFilter) {
      activeFilter = nextFilter;
      filterButtons.forEach((btn) => {
        const isActive = btn.dataset.filter === nextFilter;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });
      renderProjects();
      trackEvent('project_filter', { category: nextFilter });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        setFilter(btn.dataset.filter || 'all');
      });
    });

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => setFilter('all'));
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        showAllExtra = !showAllExtra;
        renderProjects();
        trackEvent('view_more_projects', { action: showAllExtra ? 'expand' : 'collapse' });
      });
    }

    renderProjects();
  }

  // =========================================================================
  // COPY TO CLIPBOARD (With Fallback & Clear Feedback)
  // =========================================================================
  function initCopyButtons() {
    $$('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy');
        if (!value) return;

        let copied = false;
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(value);
            copied = true;
          }
        } catch (_err) {
          copied = false;
        }

        if (!copied) {
          try {
            const temp = document.createElement('textarea');
            temp.value = value;
            temp.setAttribute('readonly', '');
            temp.style.position = 'fixed';
            temp.style.left = '-9999px';
            document.body.appendChild(temp);
            temp.select();
            copied = document.execCommand('copy');
            document.body.removeChild(temp);
          } catch (fallbackErr) {
            handleUnexpectedError('clipboardFallback', fallbackErr);
          }
        }

        if (copied) {
          showToast(`Copied ${value} to clipboard.`, 'success');
          trackEvent('copy_contact', { type: 'email' });
        } else {
          showToast(`Unable to copy automatically. Please copy manually: ${value}`, 'error', 6000);
        }
      });
    });
  }

  // =========================================================================
  // CONTACT FORM (Accessible Validation + Honest Mailto Handoff)
  // =========================================================================
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;

    const fields = {
      name: {
        input: $('#contactName'),
        error: $('#nameError'),
        validate(val) {
          if (!val) return 'Please enter your name.';
          if (val.length < 2) return 'Name must be at least 2 characters.';
          if (val.length > 80) return 'Name must be 80 characters or fewer.';
          return '';
        }
      },
      email: {
        input: $('#contactEmail'),
        error: $('#emailError'),
        validate(val) {
          if (!val) return 'Please enter your email address.';
          if (!EMAIL_REGEX.test(val)) return 'Please enter a valid email address (e.g., name@domain.com).';
          return '';
        }
      },
      subject: {
        input: $('#contactSubject'),
        error: $('#subjectError'),
        validate(val) {
          if (!val) return 'Please enter a subject.';
          if (val.length < 3) return 'Subject must be at least 3 characters.';
          if (val.length > 140) return 'Subject must be 140 characters or fewer.';
          return '';
        }
      },
      message: {
        input: $('#contactMessage'),
        error: $('#messageError'),
        validate(val) {
          if (!val) return 'Please enter a message.';
          if (val.length < 10) return 'Message must be at least 10 characters.';
          if (val.length > 2000) return 'Message must be 2000 characters or fewer.';
          return '';
        }
      }
    };

    const errorBanner = $('#formErrorBanner');
    const errorText = $('#formErrorText');
    const messageCount = $('#messageCount');
    const submitBtn = $('#submitBtn');
    const submitIcon = $('#submitIcon');
    const submitLabel = $('#submitLabel');

    const dialog = $('#confirmDialog');
    const dialogSender = $('#dialogSenderName');
    const dialogMailto = $('#dialogMailtoLink');
    const dialogClose = $('#dialogCloseBtn');

    function setFieldError(fieldKey, msg) {
      const field = fields[fieldKey];
      if (!field || !field.input || !field.error) return;
      const hasError = Boolean(msg);
      field.input.classList.toggle('is-invalid', hasError);
      field.input.setAttribute('aria-invalid', String(hasError));
      field.error.textContent = msg;
      field.error.classList.toggle('hidden', !hasError);
    }

    function hideFormBanner() {
      if (errorBanner) errorBanner.classList.add('hidden');
    }

    function showFormBanner(msg) {
      if (errorText) errorText.textContent = msg;
      if (errorBanner) errorBanner.classList.remove('hidden');
    }

    function updateMessageCounter() {
      if (!fields.message.input || !messageCount) return;
      const len = fields.message.input.value.length;
      messageCount.textContent = `${len} / 2000`;
    }

    Object.keys(fields).forEach((key) => {
      const input = fields[key].input;
      if (!input) return;

      input.addEventListener('input', () => {
        if (key === 'message') updateMessageCounter();
        if (input.classList.contains('is-invalid')) {
          const msg = fields[key].validate(input.value.trim());
          setFieldError(key, msg);
          if (!msg) hideFormBanner();
        }
      });

      input.addEventListener('blur', () => {
        const val = input.value.trim();
        if (val) setFieldError(key, fields[key].validate(val));
      });
    });

    function openConfirmDialog(name, mailtoUrl) {
      if (dialogSender) dialogSender.textContent = name;
      if (dialogMailto) dialogMailto.setAttribute('href', mailtoUrl);

      if (dialog && typeof dialog.showModal === 'function') {
        try {
          if (!dialog.open) dialog.showModal();
          return;
        } catch (err) {
          handleUnexpectedError('dialog.showModal', err);
        }
      }

      // Fallback if native dialog modal isn't supported.
      showToast('Message validated. Opening your email app link in the banner.', 'success', 6000);
      window.location.href = mailtoUrl;
    }

    if (dialogClose && dialog) {
      dialogClose.addEventListener('click', () => {
        if (dialog.open && typeof dialog.close === 'function') dialog.close();
      });

      dialog.addEventListener('click', (e) => {
        if (e.target === dialog && typeof dialog.close === 'function') {
          dialog.close();
        }
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      hideFormBanner();

      try {
        const values = {};
        let firstInvalidInput = null;
        let errorCount = 0;

        Object.keys(fields).forEach((key) => {
          const field = fields[key];
          if (!field.input) return;
          const val = field.input.value.trim();
          values[key] = val;
          const msg = field.validate(val);
          setFieldError(key, msg);
          if (msg) {
            errorCount += 1;
            if (!firstInvalidInput) firstInvalidInput = field.input;
          }
        });

        if (errorCount > 0) {
          showFormBanner(
            errorCount === 1
              ? 'Please fix the highlighted field before sending.'
              : `Please fix the ${errorCount} highlighted fields before sending.`
          );
          if (firstInvalidInput) firstInvalidInput.focus();
          return;
        }

        if (submitBtn) submitBtn.disabled = true;
        if (submitIcon) submitIcon.className = 'fas fa-spinner fa-spin text-xs';
        if (submitLabel) submitLabel.textContent = 'Preparing...';

        const bodyText = `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`;
        const mailtoUrl =
          `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(values.subject)}` +
          `&body=${encodeURIComponent(bodyText)}`;

        trackEvent('generate_lead', { form_id: 'contactForm' });

        window.setTimeout(() => {
          if (submitBtn) submitBtn.disabled = false;
          if (submitIcon) submitIcon.className = 'fas fa-paper-plane text-xs';
          if (submitLabel) submitLabel.textContent = 'Send Message';
          form.reset();
          updateMessageCounter();
          openConfirmDialog(values.name, mailtoUrl);
        }, 250);
      } catch (err) {
        if (submitBtn) submitBtn.disabled = false;
        if (submitIcon) submitIcon.className = 'fas fa-paper-plane text-xs';
        if (submitLabel) submitLabel.textContent = 'Send Message';
        handleUnexpectedError('contactSubmit', err);
        showFormBanner('An unexpected error occurred while preparing your message. Please email nabintywari111@gmail.com directly.');
        showToast('Could not prepare message. Please try emailing directly.', 'error');
      }
    });

    updateMessageCounter();
  }

  // =========================================================================
  // ANALYTICS LINK TRACKING & FOOTER YEAR
  // =========================================================================
  function initLinkTrackingAndMeta() {
    const yearEl = $('#currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    $$('a[target="_blank"]').forEach((link) => {
      link.addEventListener('click', () => {
        trackEvent('outbound_link_click', { link_url: link.href });
      });
    });

    $$('a[href^="mailto:"], a[href^="tel:"]').forEach((link) => {
      link.addEventListener('click', () => {
        trackEvent('contact_link_click', {
          link_type: link.href.startsWith('mailto:') ? 'email' : 'phone'
        });
      });
    });
  }

  // =========================================================================
  // AUTO-INCREMENTING STAT COUNTERS (Smooth Ease-Out rAF)
  // =========================================================================
  function initStatCounters() {
    const counters = $$('.stat-counter[data-count-target]');
    if (!counters.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animateCounter(el) {
      if (!el || el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const target = Number.parseInt(el.dataset.countTarget || '0', 10);
      const suffix = el.dataset.countSuffix || '';
      if (!Number.isFinite(target) || target <= 0) return;

      if (prefersReduced) {
        el.textContent = `${target}${suffix}`;
        return;
      }

      const durationMs = target <= 2 ? 450 : 1000;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      }

      el.textContent = `0${suffix}`;
      window.requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((el) => observer.observe(el));
    } else {
      counters.forEach(animateCounter);
    }
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    try {
      initThemeToggle();
      initMobileMenu();
      initLazyImages();
      initStatCounters();
      initScrollReveal();
      initScrollChrome();
      initProjects();
      initCopyButtons();
      initContactForm();
      initLinkTrackingAndMeta();
    } catch (err) {
      notifyGlobalError('bootstrap', err);
    }
  });
})();
