/**
 * Inkmark Tech — Editorial Studio Interactions (Pure Vanilla JavaScript)
 * Zero external frameworks or runtime dependencies.
 */

'use strict';

/* ============================================================================
   1. SITE CONFIGURATION
   Edit these values to update studio contact email, WhatsApp routing, or
   default pricing currency across the entire site.
============================================================================ */
const SITE_CONFIG = {
  brandName: 'Inkmark Tech',
  email: 'hello@inkmarktech.com',
  whatsappNumber: '2348000000000', // International format without '+' or spaces
  defaultCurrency: 'NGN', // 'NGN' or 'USD'
  themeStorageKey: 'inkmark-theme',
};

// Convenience constant synced with SITE_CONFIG
const WHATSAPP_NUMBER = SITE_CONFIG.whatsappNumber;

/* ============================================================================
   2. APPLICATION INITIALIZATION
============================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-ready');

  const state = {
    currency: SITE_CONFIG.defaultCurrency === 'USD' ? 'USD' : 'NGN',
    activeFilter: 'all',
    selectedPackageId: '',
  };

  // Cached DOM references
  const themeToggle = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const currencyButtons = Array.from(document.querySelectorAll('.currency-btn'));
  const catalogRows = Array.from(document.querySelectorAll('.catalog-row'));
  const priceElements = Array.from(document.querySelectorAll('.service-price'));
  const selectPackageButtons = Array.from(document.querySelectorAll('.select-package-btn'));
  const catalogStatus = document.getElementById('catalog-status');

  const packageSelect = document.getElementById('service-package');
  const heroQuoteBtn = document.getElementById('hero-quote-btn');
  const whatsappLinks = Array.from(document.querySelectorAll('[data-whatsapp-link]'));
  const whatsappHint = document.getElementById('whatsapp-hint');
  const copyEmailBtn = document.getElementById('copy-email-btn');

  const inquiryForm = document.getElementById('inquiry-form');
  const formSuccess = document.getElementById('form-success');
  const successMessage = document.getElementById('success-message');
  const successSummary = document.getElementById('success-summary');
  const resetInquiryBtn = document.getElementById('reset-inquiry-btn');

  /* --------------------------------------------------------------------------
     Sync Direct Email Placeholders from SITE_CONFIG
  -------------------------------------------------------------------------- */
  document.querySelectorAll('[data-site-email]').forEach((el) => {
    el.textContent = SITE_CONFIG.email;
    if (el.tagName === 'A') {
      el.setAttribute('href', `mailto:${SITE_CONFIG.email}`);
    }
  });

  /* --------------------------------------------------------------------------
     3. DARK / LIGHT MODE TOGGLE (localStorage + prefers-color-scheme)
  -------------------------------------------------------------------------- */
  const colorSchemeMedia = window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: light)')
    : null;

  function getSavedTheme() {
    try {
      const saved = window.localStorage.getItem(SITE_CONFIG.themeStorageKey);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme, persist = false) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', resolved === 'light' ? '#F6F5F0' : '#090A0D');
    }

    if (themeToggle) {
      const nextLabel = resolved === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      themeToggle.setAttribute('aria-label', nextLabel);
      themeToggle.setAttribute('aria-pressed', String(resolved === 'light'));
    }

    if (persist) {
      try {
        window.localStorage.setItem(SITE_CONFIG.themeStorageKey, resolved);
      } catch {
        // Ignore storage restrictions
      }
    }

    if (typeof syncHeroParticleTheme === 'function') {
      syncHeroParticleTheme();
    }
  }

  let syncHeroParticleTheme = null;

  const initialTheme =
    getSavedTheme() || (colorSchemeMedia && colorSchemeMedia.matches ? 'light' : 'dark');
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current =
        document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light', true);
    });
  }

  if (colorSchemeMedia && typeof colorSchemeMedia.addEventListener === 'function') {
    colorSchemeMedia.addEventListener('change', (event) => {
      if (!getSavedTheme()) {
        applyTheme(event.matches ? 'light' : 'dark', false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Helper: Formatted Package Label & Synced WhatsApp URLs
  -------------------------------------------------------------------------- */
  function getOptionPrice(option, currency) {
    if (!option) return '';
    return currency === 'USD'
      ? option.getAttribute('data-usd') || ''
      : option.getAttribute('data-ngn') || '';
  }

  function getSelectedPackageLabel() {
    if (!packageSelect || !packageSelect.value) return '';
    const selectedOption = packageSelect.options[packageSelect.selectedIndex];
    if (!selectedOption) return '';
    const name = selectedOption.getAttribute('data-name') || selectedOption.textContent.trim();
    const price = getOptionPrice(selectedOption, state.currency);
    return price ? `${name} (${price})` : name;
  }

  function buildWhatsAppUrl(customSummary) {
    const cleanNumber = WHATSAPP_NUMBER.replace(/[^\d]/g, '');
    const packageLabel = customSummary || getSelectedPackageLabel();

    const text = packageLabel
      ? `Hi ${SITE_CONFIG.brandName}, I'm interested in the ${packageLabel} package and would like to discuss my project.`
      : `Hi ${SITE_CONFIG.brandName}, I'd like to discuss a new project.`;

    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
  }

  function refreshWhatsAppLinks(overrideLabel) {
    const label = overrideLabel !== undefined ? overrideLabel : getSelectedPackageLabel();
    const url = buildWhatsAppUrl(label);

    whatsappLinks.forEach((link) => {
      link.setAttribute('href', url);
    });

    if (whatsappHint) {
      whatsappHint.textContent = label
        ? `Pre-filled for: ${label}`
        : 'Opens a pre-filled message for quick scoping.';
    }
  }

  /* --------------------------------------------------------------------------
     4. CURRENCY SWITCHER (NGN ₦ / USD $)
  -------------------------------------------------------------------------- */
  function updateCurrency(newCurrency, animate = true) {
    state.currency = newCurrency;

    currencyButtons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-currency') === newCurrency;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    priceElements.forEach((priceEl) => {
      const nextValue =
        newCurrency === 'USD'
          ? priceEl.getAttribute('data-usd')
          : priceEl.getAttribute('data-ngn');

      if (!nextValue) return;

      if (animate) {
        priceEl.classList.add('is-updating');
        window.setTimeout(() => {
          priceEl.textContent = nextValue;
          priceEl.classList.remove('is-updating');
        }, 110);
      } else {
        priceEl.textContent = nextValue;
      }
    });

    if (packageSelect) {
      Array.from(packageSelect.options).forEach((option) => {
        const name = option.getAttribute('data-name');
        const price = getOptionPrice(option, newCurrency);
        if (name && price) {
          option.textContent = `${name} — ${price}`;
        }
      });
    }

    refreshWhatsAppLinks();

    if (catalogStatus) {
      catalogStatus.textContent = `Prices updated to ${newCurrency === 'USD' ? 'US Dollars' : 'Nigerian Naira'}.`;
    }
  }

  currencyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetCurrency = btn.getAttribute('data-currency');
      if (targetCurrency && targetCurrency !== state.currency) {
        updateCurrency(targetCurrency, true);
      }
    });
  });

  updateCurrency(state.currency, false);

  /* --------------------------------------------------------------------------
     5. CATEGORY FILTER TABS (SMOOTH FADE TRANSITIONS)
  -------------------------------------------------------------------------- */
  let filterTimer = null;

  function applyCategoryFilter(category) {
    state.activeFilter = category;

    filterTabs.forEach((tab) => {
      const isActive = tab.getAttribute('data-filter') === category;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    if (filterTimer) {
      window.clearTimeout(filterTimer);
    }

    catalogRows.forEach((row) => {
      row.classList.add('is-filtering-out');
    });

    filterTimer = window.setTimeout(() => {
      let visibleCount = 0;

      catalogRows.forEach((row) => {
        const rowCategory = row.getAttribute('data-category');
        const shouldShow = category === 'all' || rowCategory === category;

        row.classList.toggle('is-hidden', !shouldShow);
        if (shouldShow) {
          visibleCount += 1;
          row.classList.add('is-visible');
        }
      });

      window.requestAnimationFrame(() => {
        catalogRows.forEach((row) => {
          if (!row.classList.contains('is-hidden')) {
            row.classList.remove('is-filtering-out');
          }
        });
      });

      if (catalogStatus) {
        catalogStatus.textContent = `Showing ${visibleCount} service ${visibleCount === 1 ? 'package' : 'packages'}.`;
      }
    }, 140);
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const category = tab.getAttribute('data-filter') || 'all';
      if (category !== state.activeFilter) {
        applyCategoryFilter(category);
      }
    });
  });

  /* --------------------------------------------------------------------------
     6. SELECT PACKAGE -> SMOOTH SCROLL & AUTO-FILL FORM
  -------------------------------------------------------------------------- */
  function selectPackageAndScroll(packageId) {
    const contactSection = document.getElementById('contact');

    if (formSuccess && !formSuccess.hidden && inquiryForm) {
      formSuccess.hidden = true;
      inquiryForm.hidden = false;
    }

    if (packageSelect && packageId) {
      packageSelect.value = packageId;
      state.selectedPackageId = packageId;
      clearFieldError(packageSelect);

      packageSelect.classList.remove('is-highlighted');
      void packageSelect.offsetWidth;
      packageSelect.classList.add('is-highlighted');
      window.setTimeout(() => {
        packageSelect.classList.remove('is-highlighted');
      }, 1400);
    }

    refreshWhatsAppLinks();

    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  selectPackageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const packageId = btn.getAttribute('data-select-package');
      selectPackageAndScroll(packageId);
    });
  });

  if (heroQuoteBtn) {
    heroQuoteBtn.addEventListener('click', (event) => {
      event.preventDefault();
      selectPackageAndScroll('custom-project');
    });
  }

  if (packageSelect) {
    packageSelect.addEventListener('change', () => {
      state.selectedPackageId = packageSelect.value;
      clearFieldError(packageSelect);
      refreshWhatsAppLinks();
    });
  }

  /* --------------------------------------------------------------------------
     7. FAQ HAIRLINE ACCORDION
  -------------------------------------------------------------------------- */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isCurrentlyOpen = item.classList.contains('is-open');

      faqItems.forEach((otherItem) => {
        const otherTrigger = otherItem.querySelector('.faq-trigger');
        otherItem.classList.remove('is-open');
        if (otherTrigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
        }
      });

      if (!isCurrentlyOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* --------------------------------------------------------------------------
     8. MOBILE NAVIGATION & ACTIVE SECTION SCROLLSPY
  -------------------------------------------------------------------------- */
  function setMobileMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileNav.hidden = !isOpen;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!expanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        setMobileMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780 && !mobileNav.hidden) {
        setMobileMenuOpen(false);
      }
    });
  }

  const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateActiveNav() {
    const scrollMarker = window.scrollY + 160;
    let currentSectionId = '';

    trackedSections.forEach((section) => {
      if (section.offsetTop <= scrollMarker) {
        currentSectionId = `#${section.id}`;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === currentSectionId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* --------------------------------------------------------------------------
     9. DIRECT EMAIL COPY HELPER
  -------------------------------------------------------------------------- */
  if (copyEmailBtn) {
    let copyResetTimer = null;

    copyEmailBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(SITE_CONFIG.email);
        }
        copyEmailBtn.textContent = 'Copied';
      } catch {
        copyEmailBtn.textContent = SITE_CONFIG.email;
      }

      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyEmailBtn.textContent = 'Copy';
      }, 2000);
    });
  }

  /* --------------------------------------------------------------------------
     10. PROJECT INQUIRY FORM VALIDATION & INLINE CONFIRMATION
  -------------------------------------------------------------------------- */
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function animateFeedback(errorEl) {
    if (!errorEl) return;
    errorEl.classList.remove('is-visible');
    void errorEl.offsetWidth;
    errorEl.classList.add('is-visible');
  }

  function setFieldError(inputEl, message, { shake = false } = {}) {
    const wrapper = inputEl.closest('.form-field');
    const errorId = inputEl.getAttribute('aria-describedby');
    const errorEl = errorId ? document.getElementById(errorId) : null;
    const prevMessage = errorEl ? errorEl.textContent : '';

    if (wrapper) {
      wrapper.classList.remove('is-valid');
      wrapper.classList.add('has-error');

      if (shake) {
        wrapper.classList.remove('is-shaking');
        void wrapper.offsetWidth;
        wrapper.classList.add('is-shaking');
        window.setTimeout(() => wrapper.classList.remove('is-shaking'), 320);
      }
    }

    inputEl.setAttribute('aria-invalid', 'true');
    if (errorEl) {
      errorEl.classList.remove('is-valid-msg');
      errorEl.textContent = message;
      if (prevMessage !== message) {
        animateFeedback(errorEl);
      }
    }
  }

  function setFieldValid(inputEl, message = '') {
    const wrapper = inputEl.closest('.form-field');
    const errorId = inputEl.getAttribute('aria-describedby');
    const errorEl = errorId ? document.getElementById(errorId) : null;
    const wasValid = wrapper ? wrapper.classList.contains('is-valid') : false;

    if (wrapper) {
      wrapper.classList.remove('has-error', 'is-shaking');
      wrapper.classList.add('is-valid');
    }

    inputEl.setAttribute('aria-invalid', 'false');
    if (errorEl) {
      errorEl.classList.toggle('is-valid-msg', Boolean(message));
      errorEl.textContent = message;
      if (message && !wasValid) {
        animateFeedback(errorEl);
      }
    }
  }

  function clearFieldError(inputEl) {
    const wrapper = inputEl.closest('.form-field');
    const errorId = inputEl.getAttribute('aria-describedby');
    const errorEl = errorId ? document.getElementById(errorId) : null;

    if (wrapper) wrapper.classList.remove('has-error', 'is-valid', 'is-shaking');
    inputEl.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.classList.remove('is-visible', 'is-valid-msg');
      errorEl.textContent = '';
    }
  }

  function validateEmailLive(emailInput, { strict = false, shake = false } = {}) {
    if (!emailInput) return true;
    const value = emailInput.value.trim();

    if (!value) {
      if (strict) {
        setFieldError(emailInput, 'Please enter your email address.', { shake });
        return false;
      }
      clearFieldError(emailInput);
      return false;
    }

    if (EMAIL_PATTERN.test(value)) {
      setFieldValid(emailInput, 'Valid email format');
      return true;
    }

    // While typing, give gentle live guidance once the user has typed enough or entered '@'
    if (strict || value.includes('@') || value.length >= 4) {
      const hint = !value.includes('@')
        ? "Include '@' and a domain (e.g. you@company.com)."
        : 'Enter a valid domain (e.g. you@company.com).';
      setFieldError(emailInput, hint, { shake });
      return false;
    }

    clearFieldError(emailInput);
    return false;
  }

  function validateInquiryForm() {
    const nameInput = document.getElementById('full-name');
    const emailInput = document.getElementById('email-address');
    const timelineInput = document.getElementById('estimated-timeline');
    const briefInput = document.getElementById('project-brief');

    let isValid = true;
    let firstInvalidField = null;

    const markInvalid = (el, msg) => {
      setFieldError(el, msg, { shake: true });
      if (!firstInvalidField) firstInvalidField = el;
      isValid = false;
    };

    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      markInvalid(nameInput, 'Please enter your full name.');
    } else {
      setFieldValid(nameInput);
    }

    if (!validateEmailLive(emailInput, { strict: true, shake: true })) {
      if (!firstInvalidField) firstInvalidField = emailInput;
      isValid = false;
    }

    if (!packageSelect.value) {
      markInvalid(packageSelect, 'Please choose a service package or Custom Project.');
    } else {
      setFieldValid(packageSelect);
    }

    if (!timelineInput.value) {
      markInvalid(timelineInput, 'Please select your estimated timeline.');
    } else {
      setFieldValid(timelineInput);
    }

    if (briefInput.value.trim().length < 15) {
      markInvalid(briefInput, 'Please share a brief overview (at least 15 characters).');
    } else {
      setFieldValid(briefInput);
    }

    if (firstInvalidField) {
      firstInvalidField.focus();
    }

    return isValid;
  }

  function renderSummaryRow(label, value) {
    const row = document.createElement('div');
    row.className = 'success-summary-row';

    const dt = document.createElement('dt');
    dt.textContent = label;

    const dd = document.createElement('dd');
    dd.textContent = value;

    row.appendChild(dt);
    row.appendChild(dd);
    return row;
  }

  if (inquiryForm) {
    const emailInput = document.getElementById('email-address');

    if (emailInput) {
      emailInput.addEventListener('input', () => {
        validateEmailLive(emailInput, { strict: false, shake: false });
      });

      emailInput.addEventListener('blur', () => {
        if (emailInput.value.trim().length > 0) {
          validateEmailLive(emailInput, { strict: true, shake: false });
        }
      });
    }

    inquiryForm.querySelectorAll('input, select, textarea').forEach((field) => {
      if (field === emailInput) return;
      field.addEventListener('input', () => clearFieldError(field));
      field.addEventListener('change', () => clearFieldError(field));
    });

    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!validateInquiryForm()) {
        return;
      }

      const fullName = document.getElementById('full-name').value.trim();
      const email = emailInput.value.trim();
      const timeline = document.getElementById('estimated-timeline').value;
      const packageLabel = getSelectedPackageLabel();

      if (successMessage) {
        successMessage.textContent = `Thanks, ${fullName}. Your brief has been logged and we will reply to ${email} within 24 hours.`;
      }

      if (successSummary) {
        successSummary.replaceChildren(
          renderSummaryRow('Package', packageLabel),
          renderSummaryRow('Timeline', timeline),
          renderSummaryRow('Reply Email', email)
        );
      }

      refreshWhatsAppLinks(packageLabel);

      inquiryForm.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.classList.remove('is-animating');
        void formSuccess.offsetWidth;
        formSuccess.classList.add('is-animating');
      }
    });
  }

  if (resetInquiryBtn && inquiryForm && formSuccess) {
    resetInquiryBtn.addEventListener('click', () => {
      inquiryForm.reset();
      inquiryForm.querySelectorAll('input, select, textarea').forEach((field) => {
        clearFieldError(field);
      });
      state.selectedPackageId = '';
      refreshWhatsAppLinks('');
      formSuccess.hidden = true;
      formSuccess.classList.remove('is-animating');
      inquiryForm.hidden = false;
      const nameInput = document.getElementById('full-name');
      if (nameInput) nameInput.focus();
    });
  }

  /* --------------------------------------------------------------------------
     11. SUBTLE SCROLL REVEAL (IntersectionObserver)
  -------------------------------------------------------------------------- */
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -36px 0px',
        threshold: 0.05,
      }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     12. HERO ATMOSPHERIC MICRO-PARTICLES (Canvas, Theme & Visibility Aware)
  -------------------------------------------------------------------------- */
  const heroSection = document.getElementById('hero');
  const heroCanvas = document.getElementById('hero-particles');

  if (heroSection && heroCanvas && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext('2d');
    const reducedMotionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    let isReducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = null;
    let width = 0;
    let height = 0;
    let particles = [];
    let palette = null;

    const MAX_LINK_DISTANCE = 112;

    function resolvePalette() {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        return {
          neutralA: [18, 19, 22, 0.22],
          neutralB: [90, 94, 105, 0.3],
          accent: [37, 99, 235, 0.48],
          lineNeutral: [90, 94, 105],
          lineAccent: [37, 99, 235],
          lineMaxAlpha: 0.11,
        };
      }
      return {
        neutralA: [243, 242, 238, 0.34],
        neutralB: [146, 150, 161, 0.28],
        accent: [59, 130, 246, 0.56],
        lineNeutral: [146, 150, 161],
        lineAccent: [59, 130, 246],
        lineMaxAlpha: 0.12,
      };
    }

    function createParticles() {
      const count = width < 640 ? 22 : 30;
      particles = Array.from({ length: count }, (_, idx) => {
        const isBlue = idx % 3 === 0;
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.08 + Math.random() * 0.16;
        return {
          x: Math.random() * width,
          y: Math.random() * (height * 0.9),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: isBlue ? 1.35 + Math.random() * 0.75 : 1.0 + Math.random() * 0.7,
          tone: isBlue ? 'accent' : idx % 2 === 0 ? 'neutralA' : 'neutralB',
          phase: Math.random() * Math.PI * 2,
          driftFreq: 0.00035 + Math.random() * 0.00045,
          driftAmp: 0.06 + Math.random() * 0.08,
        };
      });
    }

    function resizeCanvas() {
      const rect = heroSection.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width));
      const nextHeight = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextWidth === width && nextHeight === height) return;

      width = nextWidth;
      height = nextHeight;

      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        createParticles();
      } else {
        particles.forEach((p) => {
          if (p.x > width) p.x = Math.random() * width;
          if (p.y > height) p.y = Math.random() * (height * 0.9);
        });
      }

      drawFrame(performance.now(), false);
    }

    function edgeFade(y) {
      // Softly fade particles near the bottom hairline border for a seamless seam
      const fadeStart = height * 0.84;
      if (y <= fadeStart) return 1;
      return Math.max(0, 1 - (y - fadeStart) / (height * 0.16));
    }

    function drawFrame(now, advance) {
      if (!ctx || !palette || width === 0 || height === 0) return;

      ctx.clearRect(0, 0, width, height);

      if (advance) {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x += p.vx + Math.cos(now * p.driftFreq + p.phase) * p.driftAmp;
          p.y += p.vy + Math.sin(now * p.driftFreq + p.phase) * p.driftAmp;

          // Gentle wrap around canvas bounds with small margin
          if (p.x < -12) p.x = width + 12;
          else if (p.x > width + 12) p.x = -12;

          if (p.y < -12) p.y = height * 0.92;
          else if (p.y > height + 12) p.y = -12;
        }
      }

      // Faint hair-thin connecting lines only when two particles pass very close
      ctx.lineWidth = 0.65;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];
        const fadeA = edgeFade(a.y);
        if (fadeA <= 0.02) continue;

        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < MAX_LINK_DISTANCE * MAX_LINK_DISTANCE) {
            const dist = Math.sqrt(distSq);
            const proximity = 1 - dist / MAX_LINK_DISTANCE;
            const fade = Math.min(fadeA, edgeFade(b.y));
            const alpha = proximity * proximity * palette.lineMaxAlpha * fade;

            if (alpha > 0.004) {
              const rgb =
                a.tone === 'accent' || b.tone === 'accent'
                  ? palette.lineAccent
                  : palette.lineNeutral;
              ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Render micro-particles
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const fade = edgeFade(p.y);
        if (fade <= 0.02) continue;

        const rgba = palette[p.tone];
        ctx.fillStyle = `rgba(${rgba[0]}, ${rgba[1]}, ${rgba[2]}, ${(rgba[3] * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick(now) {
      drawFrame(now, true);
      rafId = window.requestAnimationFrame(tick);
    }

    function updateLoopState() {
      if (isHeroVisible && isTabVisible && !isReducedMotion) {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
        if (isHeroVisible && isReducedMotion) {
          drawFrame(performance.now(), false);
        }
      }
    }

    syncHeroParticleTheme = () => {
      palette = resolvePalette();
      if (rafId === null) {
        drawFrame(performance.now(), false);
      }
    };

    palette = resolvePalette();
    resizeCanvas();

    if ('ResizeObserver' in window) {
      const heroResizeObserver = new ResizeObserver(() => resizeCanvas());
      heroResizeObserver.observe(heroSection);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
          updateLoopState();
        },
        { threshold: 0 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      updateLoopState();
    });

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', (event) => {
        isReducedMotion = event.matches;
        updateLoopState();
      });
    }

    updateLoopState();
  }
});
