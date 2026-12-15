/**
 * PREVOXA360 — CENTRAL WEBSITE SCRIPT
 * Version: 3.0.0
 *
 * One shared file for all Prevoxa360 pages.
 * Includes:
 * - Central Apps Script endpoint + WhatsApp configuration
 * - Privacy-conscious visitor/session IDs (no fingerprinting)
 * - First-touch and session UTM/click attribution
 * - Page views, clicks, CTA, outbound links, downloads
 * - Scroll depth and active engagement time
 * - Form interaction tracking without collecting field values
 * - Lead capture compatible with the V3 Apps Script backend
 * - Existing navbar, reveal, card tilt and program auto-select behavior
 *
 * Install on every page:
 * <script src="/assets/js/script.js" defer></script>
 *
 * Do not add another Apps Script URL or duplicate lead form handler in page HTML.
 */

(() => {
  'use strict';

  /* ============================================================
     1. CENTRAL CONFIGURATION — edit this one section only
  ============================================================ */

  const P360_CONFIG = Object.freeze({
    SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzNP_HwHRXLOEEtE_6j6rKELEez6iKfWNd4wbAYiiw4DTYvT95LTOneCjjLU0ZIJhBp/exec',
    WHATSAPP_NUMBER: '9411433295',
    TIMEZONE: 'Asia/Kolkata',
    THANK_YOU_URL: '/thank-you/',
    EVENT_BATCH_SIZE: 20,       // Backend accepts up to 50 per batch
    FLUSH_INTERVAL_MS: 12000,
    ENGAGEMENT_INTERVAL_MS: 15000,
    SESSION_TIMEOUT_MS: 30 * 60 * 1000,
    TRACKING_ENABLED: true,
    DEBUG: false
  });

  const STORAGE = {
    visitor: 'p360_visitor_id',
    session: 'p360_session_id',
    lastActivity: 'p360_last_activity',
    firstLanding: 'p360_first_landing',
    firstReferrer: 'p360_first_referrer',
    eventQueue: 'p360_event_queue'
  };

  const UTM_KEYS = [
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'
  ];

  let eventQueue = [];
  let flushTimer = null;
  let lastEngagementAt = Date.now();
  let engagementMs = 0;
  let maxScrollDepth = 0;
  let formStartTracked = new WeakSet();
  let pageInitialized = false;

  /* ============================================================
     2. SAFE STORAGE + IDENTIFIERS
  ============================================================ */

  function storageGet(storage, key) {
    try { return storage.getItem(key) || ''; } catch (_) { return ''; }
  }

  function storageSet(storage, key, value) {
    try { storage.setItem(key, String(value)); } catch (_) {}
  }

  function storageRemove(storage, key) {
    try { storage.removeItem(key); } catch (_) {}
  }

  function createId(prefix) {
    let randomPart = '';
    try {
      randomPart = crypto.randomUUID();
    } catch (_) {
      randomPart = Date.now().toString(36) + '-' +
        Math.random().toString(36).slice(2) + '-' +
        Math.random().toString(36).slice(2);
    }
    return prefix + '-' + randomPart;
  }

  function getVisitorId() {
    let id = storageGet(localStorage, STORAGE.visitor);
    if (!id) {
      id = createId('p360v');
      storageSet(localStorage, STORAGE.visitor, id);
    }
    return id;
  }

  function getSessionId() {
    const now = Date.now();
    const previousActivity = Number(storageGet(sessionStorage, STORAGE.lastActivity) || 0);
    let id = storageGet(sessionStorage, STORAGE.session);

    if (!id || !previousActivity || now - previousActivity > P360_CONFIG.SESSION_TIMEOUT_MS) {
      id = createId('p360s');
      storageSet(sessionStorage, STORAGE.session, id);
    }

    storageSet(sessionStorage, STORAGE.lastActivity, now);
    return id;
  }

  const visitorId = getVisitorId();
  const sessionId = getSessionId();

  /* ============================================================
     3. ATTRIBUTION CAPTURE
  ============================================================ */

  function captureUniversalTracking() {
    try {
      const params = new URLSearchParams(window.location.search);

      UTM_KEYS.forEach((key) => {
        const value = params.get(key);
        if (value) {
          storageSet(sessionStorage, 'p360_' + key, value);
          // Preserve first-touch attribution for the visitor's browser.
          if (!storageGet(localStorage, 'p360_first_' + key)) {
            storageSet(localStorage, 'p360_first_' + key, value);
          }
        }
      });

      ['gclid', 'fbclid', 'li_fat_id'].forEach((key) => {
        const value = params.get(key);
        if (value) {
          storageSet(sessionStorage, 'p360_' + key, value);
          if (!storageGet(localStorage, 'p360_first_' + key)) {
            storageSet(localStorage, 'p360_first_' + key, value);
          }
        }
      });

      if (!storageGet(sessionStorage, 'p360_referrerUrl') && document.referrer) {
        storageSet(sessionStorage, 'p360_referrerUrl', document.referrer);
      }
      if (!storageGet(localStorage, STORAGE.firstReferrer) && document.referrer) {
        storageSet(localStorage, STORAGE.firstReferrer, document.referrer);
      }
      if (!storageGet(localStorage, STORAGE.firstLanding)) {
        storageSet(localStorage, STORAGE.firstLanding, window.location.href);
      }
    } catch (err) {
      debugLog('Attribution storage unavailable', err);
    }
  }

  function getStoredTracking(key) {
    return storageGet(sessionStorage, 'p360_' + key);
  }

  function getClickIds() {
    return {
      gclid: getStoredTracking('gclid'),
      fbclid: getStoredTracking('fbclid'),
      li_fat_id: getStoredTracking('li_fat_id')
    };
  }

  function getAttribution() {
    return {
      utm_source: getStoredTracking('utm_source'),
      utm_medium: getStoredTracking('utm_medium'),
      utm_campaign: getStoredTracking('utm_campaign'),
      utm_term: getStoredTracking('utm_term'),
      utm_content: getStoredTracking('utm_content'),
      referrerUrl: getStoredTracking('referrerUrl') ||
        storageGet(localStorage, STORAGE.firstReferrer) || document.referrer || ''
    };
  }

  /* ============================================================
     4. DEVICE / BROWSER CONTEXT — no fingerprinting
  ============================================================ */

  function getDeviceContext() {
    const ua = navigator.userAgent || '';
    let deviceType = 'desktop';
    if (/tablet|ipad/i.test(ua)) deviceType = 'tablet';
    else if (/mobi|android|iphone|ipod/i.test(ua)) deviceType = 'mobile';

    let browser = 'Other';
    if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/OPR\//.test(ua)) browser = 'Opera';
    else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) browser = 'Chrome';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) browser = 'Safari';

    let os = 'Other';
    if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
    else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
    else if (/Linux/i.test(ua)) os = 'Linux';

    return { deviceType, browser, os };
  }

  /* ============================================================
     5. ANALYTICS EVENT PIPELINE
  ============================================================ */

  function baseEvent(eventName, category, extra) {
    const attribution = getAttribution();
    const clickIds = getClickIds();
    const device = getDeviceContext();

    return Object.assign({
      eventName: eventName,
      eventCategory: category || 'engagement',
      visitorId: visitorId,
      sessionId: getSessionId(),
      pageUrl: window.location.href,
      pagePath: window.location.pathname,
      pageTitle: document.title || '',
      referrerUrl: attribution.referrerUrl,
      utm_source: attribution.utm_source,
      utm_medium: attribution.utm_medium,
      utm_campaign: attribution.utm_campaign,
      utm_term: attribution.utm_term,
      utm_content: attribution.utm_content,
      gclid: clickIds.gclid,
      fbclid: clickIds.fbclid,
      li_fat_id: clickIds.li_fat_id,
      deviceType: device.deviceType,
      browser: device.browser,
      os: device.os,
      timestamp: new Date().toISOString()
    }, extra || {});
  }

  function trackEvent(eventName, category, extra) {
    if (!P360_CONFIG.TRACKING_ENABLED) return;

    const event = baseEvent(eventName, category, extra);
    eventQueue.push(event);
    debugLog('Queued event', eventName);

    if (eventQueue.length >= P360_CONFIG.EVENT_BATCH_SIZE) {
      flushEvents();
    } else {
      scheduleFlush();
    }
  }

  function scheduleFlush() {
    if (flushTimer) return;
    flushTimer = window.setTimeout(() => {
      flushTimer = null;
      flushEvents();
    }, P360_CONFIG.FLUSH_INTERVAL_MS);
  }

  function flushEvents() {
    if (!eventQueue.length || !P360_CONFIG.SCRIPT_URL) return;

    const events = eventQueue.splice(0, P360_CONFIG.EVENT_BATCH_SIZE);
    const payload = JSON.stringify({ action: 'batch', events: events });

    // sendBeacon is useful during navigation/page hide. Apps Script receives
    // text/plain JSON in e.postData.contents.
    let acceptedByBrowser = false;
    try {
      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
        acceptedByBrowser = navigator.sendBeacon(P360_CONFIG.SCRIPT_URL, blob);
      }
    } catch (_) {}

    // Fallback / normal delivery. no-cors produces an opaque response:
    // browser delivery is not proof that Apps Script stored the event.
    if (!acceptedByBrowser) {
      fetch(P360_CONFIG.SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: payload,
        keepalive: true
      }).catch((err) => {
        debugLog('Analytics delivery failed', err);
        // Keep failed events in memory for the next attempt.
        eventQueue = events.concat(eventQueue);
      });
    }
  }

  function trackPageView() {
    trackEvent('page_view', 'navigation', {
      pageUrl: window.location.href,
      pagePath: window.location.pathname,
      pageTitle: document.title || ''
    });
  }

  /* ============================================================
     6. SCROLL + ACTIVE ENGAGEMENT
  ============================================================ */

  function getScrollPercent() {
    const doc = document.documentElement;
    const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 0);
    if (!scrollable) return 100;
    return Math.min(100, Math.round((window.scrollY / scrollable) * 100));
  }

  function initScrollTracking() {
    const milestones = [25, 50, 75, 90, 100];
    const fired = new Set();

    window.addEventListener('scroll', () => {
      const depth = getScrollPercent();
      maxScrollDepth = Math.max(maxScrollDepth, depth);

      milestones.forEach((milestone) => {
        if (depth >= milestone && !fired.has(milestone)) {
          fired.add(milestone);
          trackEvent('scroll_depth', 'engagement', {
            scrollDepth: milestone,
            value: milestone + '%'
          });
        }
      });
    }, { passive: true });
  }

  function initEngagementTracking() {
    lastEngagementAt = Date.now();

    const pause = () => {
      const now = Date.now();
      if (!document.hidden && !isIdle()) {
        engagementMs += Math.max(0, now - lastEngagementAt);
      }
      lastEngagementAt = now;
    };

    const activity = () => {
      lastEngagementAt = Date.now();
      lastInteractionAt = Date.now();
      storageSet(sessionStorage, STORAGE.lastActivity, Date.now());
    };

    ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach((name) => {
      window.addEventListener(name, activity, { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
      pause();
      if (document.hidden) flushEvents();
    });

    window.setInterval(() => {
      if (document.hidden) return;
      const now = Date.now();
      const elapsed = now - lastEngagementAt;
      if (elapsed > 0 && elapsed <= P360_CONFIG.ENGAGEMENT_INTERVAL_MS * 2) {
        engagementMs += elapsed;
        trackEvent('engagement_time', 'engagement', {
          engagementTime: elapsed,
          scrollDepth: maxScrollDepth
        });
      }
      lastEngagementAt = now;
    }, P360_CONFIG.ENGAGEMENT_INTERVAL_MS);

    window.addEventListener('pagehide', () => {
      const now = Date.now();
      if (!document.hidden) engagementMs += Math.max(0, now - lastEngagementAt);
      if (engagementMs > 0) {
        trackEvent('page_engagement', 'engagement', {
          engagementTime: engagementMs,
          scrollDepth: maxScrollDepth
        });
      }
      flushEvents();
    });
  }

  let lastInteractionAt = Date.now();
  function isIdle() {
    return Date.now() - lastInteractionAt > 60000;
  }

  /* ============================================================
     7. CLICK / CTA / OUTBOUND / DOWNLOAD TRACKING
  ============================================================ */

  function getElementLabel(el) {
    if (!el) return '';
    const explicit = el.getAttribute('data-track-label') ||
      el.getAttribute('aria-label') || el.getAttribute('title');
    const text = explicit || el.innerText || el.textContent || '';
    return String(text).replace(/\s+/g, ' ').trim().slice(0, 160);
  }

  function initClickTracking() {
    document.addEventListener('click', (event) => {
      const target = event.target && event.target.closest
        ? event.target.closest('a, button, [role="button"], [data-track]')
        : null;
      if (!target) return;

      const href = target.getAttribute('href') || '';
      const label = getElementLabel(target);
      const elementId = target.id || '';
      const explicitEvent = target.getAttribute('data-track-event');
      const isDownload = target.hasAttribute('download') ||
        /\.(pdf|docx?|xlsx?|pptx?|zip|csv)(\?|#|$)/i.test(href);
      const isWhatsApp = /wa\.me|whatsapp/i.test(href);
      const isPhone = /^tel:/i.test(href);
      const isEmail = /^mailto:/i.test(href);
      const isExternal = href && /^https?:\/\//i.test(href) &&
        new URL(href, window.location.href).hostname !== window.location.hostname;

      let eventName = explicitEvent || 'click';
      let category = target.getAttribute('data-track-category') || 'interaction';

      if (isDownload) { eventName = 'file_download'; category = 'download'; }
      else if (isWhatsApp) { eventName = 'whatsapp_click'; category = 'contact'; }
      else if (isPhone) { eventName = 'phone_click'; category = 'contact'; }
      else if (isEmail) { eventName = 'email_click'; category = 'contact'; }
      else if (isExternal) { eventName = 'outbound_click'; category = 'outbound'; }
      else if (target.matches('button, [role="button"]') ||
               target.hasAttribute('data-select-program')) {
        eventName = explicitEvent || 'cta_click';
        category = target.getAttribute('data-track-category') || 'cta';
      }

      trackEvent(eventName, category, {
        elementId: elementId,
        elementText: label,
        elementUrl: href,
        value: target.getAttribute('data-select-program') || ''
      });
    }, true);
  }

  /* ============================================================
     8. FORM INTERACTION — never capture typed field values
  ============================================================ */

  function initFormAnalytics() {
    document.addEventListener('focusin', (event) => {
      const field = event.target;
      if (!field || !field.form) return;
      const form = field.form;
      if (formStartTracked.has(form)) return;
      formStartTracked.add(form);
      trackEvent('form_start', 'form', {
        formId: form.id || '',
        formName: form.getAttribute('name') || form.id || 'form'
      });
    });

    document.addEventListener('submit', (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.id === 'leadForm') return; // handled by lead submission function
      trackEvent('form_submit_attempt', 'form', {
        formId: form.id || '',
        formName: form.getAttribute('name') || form.id || 'form'
      });
    }, true);
  }

  /* ============================================================
     9. EXISTING SITE UI FEATURES
  ============================================================ */

  function initNavbar() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });

    if (hamburger && navLinks) {
      hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        trackEvent(isOpen ? 'menu_open' : 'menu_close', 'navigation');
      });

      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
          hamburger.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el) => observer.observe(el));
  }

  function initCardHoverPhysics() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('.tilt-card').forEach((card) => {
      const isFlagship = card.classList.contains('card-flagship');
      const baseScale = isFlagship ? 1.02 : 1;

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -3.5;
        const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 3.5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px) scale(${baseScale})`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = isFlagship ? 'scale(1.02)' : '';
      });
    });
  }

  function initProgramAutoSelect() {
    const triggers = document.querySelectorAll('[data-select-program]');
    const programSelect = document.getElementById('programSelect') ||
      document.getElementById('program');

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenProgram = btn.getAttribute('data-select-program');
        if (chosenProgram && programSelect) {
          programSelect.value = chosenProgram;
          programSelect.dispatchEvent(new Event('change', { bubbles: true }));
          programSelect.classList.remove('select-highlighted');
          void programSelect.offsetWidth;
          programSelect.classList.add('select-highlighted');
          trackEvent('program_selected', 'conversion', { value: chosenProgram });
        }
      });
    });
  }

  /* ============================================================
     10. LEAD FORM SUBMISSION — V3 BACKEND COMPATIBLE
  ============================================================ */

  function getFormField(form, names) {
    for (const name of names) {
      const field = form.elements.namedItem(name);
      if (field && typeof field.value !== 'undefined') return field;
    }
    return null;
  }

  function initLeadFormSubmission() {
    const form = document.getElementById('leadForm');
    if (!form) return;

    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
    const formError = document.getElementById('formError');
    const formSuccess = document.getElementById('formSuccess');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formError) formError.hidden = true;
      if (formSuccess) formSuccess.hidden = true;
      clearInvalidStates(form);

      const nameField = getFormField(form, ['fullName', 'name']);
      const mobileField = getFormField(form, ['mobile', 'mobile_no', 'phone']);
      const emailField = getFormField(form, ['email']);
      const linkedinField = getFormField(form, ['linkedin', 'linkedinUrl', 'linkedinProfileUrl']);
      const programField = getFormField(form, ['program', 'selectedProgram']);
      const goalField = getFormField(form, ['goal', 'message', 'objective']);

      const fullName = nameField ? nameField.value.trim() : '';
      const mobile = mobileField ? mobileField.value.trim() : '';
      const email = emailField ? emailField.value.trim() : '';
      const linkedin = linkedinField ? linkedinField.value.trim() : '';
      const program = programField ? programField.value.trim() : '';
      const goal = goalField ? goalField.value.trim() : '';
      const cleanPhoneDigits = mobile.replace(/[^0-9]/g, '');

      const errors = [];
      if (!fullName) { markInvalid(nameField); errors.push('Full Name'); }
      if (!mobile || cleanPhoneDigits.length < 10) {
        markInvalid(mobileField); errors.push('valid Mobile No');
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        markInvalid(emailField); errors.push('valid Email Address');
      }

      const isLinkedInTrack = /linkedin/i.test(program);
      if (linkedin && !linkedin.toLowerCase().includes('linkedin.com')) {
        markInvalid(linkedinField); errors.push('valid LinkedIn Profile URL');
      } else if (isLinkedInTrack && !linkedin) {
        markInvalid(linkedinField); errors.push('LinkedIn Profile URL');
      }
      if (!program) { markInvalid(programField); errors.push('Program Selection'); }
      if (!goal) { markInvalid(goalField); errors.push('Current Goal / Message'); }

      if (errors.length) {
        showError(`Please provide your ${errors.join(', ')}.`);
        trackEvent('form_validation_error', 'form', {
          formId: form.id,
          value: errors.join(', ')
        });
        return;
      }

      if (!P360_CONFIG.SCRIPT_URL ||
          P360_CONFIG.SCRIPT_URL.indexOf('/exec') === -1) {
        showError('The enquiry system is not configured. Please contact us on WhatsApp.');
        return;
      }

      setLoading(true);
      trackEvent('lead_form_submit_attempt', 'conversion', {
        formId: form.id,
        formName: 'Prevoxa360 Lead Form',
        value: program
      });

      const attribution = getAttribution();
      const clickIds = getClickIds();

      const payload = {
        action: 'lead',
        fullName: fullName,
        email: email,
        mobile: mobile,
        linkedin: linkedin,
        program: program,
        goal: goal,
        currentUrl: window.location.href,
        pageTitle: document.title,
        referrerUrl: attribution.referrerUrl || 'Direct',
        utm_source: attribution.utm_source,
        utm_medium: attribution.utm_medium,
        utm_campaign: attribution.utm_campaign,
        utm_term: attribution.utm_term,
        utm_content: attribution.utm_content,
        click_id: clickIds.gclid || clickIds.fbclid || clickIds.li_fat_id || '',
        gclid: clickIds.gclid,
        fbclid: clickIds.fbclid,
        li_fat_id: clickIds.li_fat_id,
        visitorId: visitorId,
        sessionId: getSessionId(),
        userAgent: navigator.userAgent
      };

      try {
        // text/plain + no-cors is intentional for Apps Script Web App requests.
        // The response is opaque, so this confirms browser dispatch, not server storage.
        await fetch(P360_CONFIG.SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: JSON.stringify(payload)
        });

        trackEvent('lead_form_dispatched', 'conversion', {
          formId: form.id,
          value: program
        });
        flushEvents();

        form.reset();
        window.location.href = P360_CONFIG.THANK_YOU_URL;
      } catch (err) {
        console.error('Prevoxa360 lead submission error:', err);
        showError(`We could not send your request right now. Please contact us on WhatsApp: ${P360_CONFIG.WHATSAPP_NUMBER}.`);
        trackEvent('lead_form_dispatch_error', 'error', {
          formId: form.id,
          value: String(err && err.message ? err.message : err)
        });
      } finally {
        setLoading(false);
      }
    });

    function setLoading(isLoading) {
      if (!submitBtn) return;
      submitBtn.classList.toggle('is-loading', isLoading);
      submitBtn.disabled = isLoading;
      if (btnText) {
        btnText.textContent = isLoading ? 'Submitting Application...' : 'Submit Application';
      }
    }

    function showError(message) {
      if (!formError) {
        window.alert(message);
        return;
      }
      formError.textContent = message;
      formError.hidden = false;
    }

    function markInvalid(field) {
      if (field && field.classList) field.classList.add('input-invalid');
    }

    function clearInvalidStates(formEl) {
      formEl.querySelectorAll('.input-invalid').forEach((el) => {
        el.classList.remove('input-invalid');
      });
    }
  }

  /* ============================================================
     11. OPTIONAL PUBLIC TRACKING HELPER
     Use from page scripts: P360.track('pricing_cta_click', 'conversion')
  ============================================================ */

  function debugLog() {
    if (P360_CONFIG.DEBUG && window.console) console.log('[Prevoxa360]', ...arguments);
  }

  window.P360 = window.P360 || {};
  window.P360.track = trackEvent;
  window.P360.flush = flushEvents;
  window.P360.getVisitorId = () => visitorId;
  window.P360.getSessionId = () => getSessionId();
  window.P360.config = P360_CONFIG;

  /* ============================================================
     12. BOOTSTRAP
  ============================================================ */

  function initialize() {
    if (pageInitialized) return;
    pageInitialized = true;

    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    initNavbar();
    initScrollReveal();
    initCardHoverPhysics();
    initProgramAutoSelect();
    initLeadFormSubmission();

    if (P360_CONFIG.TRACKING_ENABLED) {
      trackPageView();
      initScrollTracking();
      initEngagementTracking();
      initClickTracking();
      initFormAnalytics();

      // Periodic flush as a safety net.
      window.setInterval(flushEvents, P360_CONFIG.FLUSH_INTERVAL_MS);
    }
  }

  captureUniversalTracking();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();
