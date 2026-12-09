
    // ========================================================================
    // CONFIGURATION: Replace with your deployed Google Apps Script Web App URL
    // ========================================================================
    const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzNP_HwHRXLOEEtE_6j6rKELEez6iKfWNd4wbAYiiw4DTYvT95LTOneCjjLU0ZIJhBp/exec';
    const WHATSAPP_NUMBER = '9411433295';

    captureUniversalTracking();

    document.addEventListener('DOMContentLoaded', () => {
      const yearEl = document.getElementById('currentYear');
      if (yearEl) yearEl.textContent = new Date().getFullYear();

      initNavbar();
      initScrollReveal();
      initCardHoverPhysics();
      initProgramAutoSelect();
      initLeadFormSubmission();
    });

    function captureUniversalTracking() {
      try {
        const params = new URLSearchParams(window.location.search);
        const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

        utmKeys.forEach((key) => {
          const val = params.get(key);
          if (val) {
            sessionStorage.setItem('p360_' + key, val);
          }
        });

        const clickId = params.get('gclid') || params.get('fbclid') || params.get('li_fat_id') || '';
        if (clickId) {
          sessionStorage.setItem('p360_click_id', clickId);
        }

        if (!sessionStorage.getItem('p360_referrerUrl') && document.referrer) {
          sessionStorage.setItem('p360_referrerUrl', document.referrer);
        }
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    function getStoredTracking(key) {
      try {
        return sessionStorage.getItem('p360_' + key) || '';
      } catch (err) {
        return '';
      }
    }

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

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      revealElements.forEach((el) => observer.observe(el));
    }

    function initCardHoverPhysics() {
      const cards = document.querySelectorAll('.tilt-card');
      if (window.matchMedia('(pointer: coarse)').matches) return;

      cards.forEach((card) => {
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
      const programSelect = document.getElementById('programSelect') || document.getElementById('program');

      triggers.forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosenProgram = btn.getAttribute('data-select-program');
          if (chosenProgram && programSelect) {
            programSelect.value = chosenProgram;
            programSelect.classList.remove('select-highlighted');
            void programSelect.offsetWidth;
            programSelect.classList.add('select-highlighted');
          }
        });
      });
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

        const mobileField = form.mobile || form.mobile_no;
        const linkedinField = form.linkedin || form.linkedinUrl;
        const goalField = form.goal || form.message;

        const fullName = form.fullName ? form.fullName.value.trim() : '';
        const mobile = mobileField ? mobileField.value.trim() : '';
        const email = form.email ? form.email.value.trim() : '';
        const linkedin = linkedinField ? linkedinField.value.trim() : '';
        const program = form.program ? form.program.value.trim() : '';
        const goal = goalField ? goalField.value.trim() : '';

        const cleanPhoneDigits = mobile.replace(/[^0-9]/g, '');

        const errors = [];
        if (!fullName) { markInvalid(form.fullName); errors.push('Full Name'); }
        if (!mobile || cleanPhoneDigits.length < 10) { markInvalid(mobileField); errors.push('valid Mobile No'); }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { markInvalid(form.email); errors.push('valid Email Address'); }
        const isLinkedInTrack = /linkedin/i.test(program);
        if (linkedin && !linkedin.toLowerCase().includes('linkedin.com')) {
          markInvalid(linkedinField); errors.push('valid LinkedIn Profile URL');
        } else if (isLinkedInTrack && !linkedin) {
          markInvalid(linkedinField); errors.push('LinkedIn Profile URL');
        }
        if (!program) { markInvalid(form.program); errors.push('Program Selection'); }
        if (!goal) { markInvalid(goalField); errors.push('Current Goal / Message'); }

        if (errors.length > 0) {
          showError(`Please provide your ${errors.join(', ')}.`);
          return;
        }

        if (SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL' || !SCRIPT_URL) {
          showError('Backend endpoint not configured yet. Please paste your Google Apps Script Web App URL into SCRIPT_URL inside this HTML file.');
          return;
        }

        setLoading(true);

        const payload = {
          fullName: fullName,
          email: email,
          mobile: mobile,
          linkedin: linkedin,
          program: program,
          goal: goal,
          currentUrl: window.location.href,
          pageTitle: document.title,
          referrerUrl: getStoredTracking('referrerUrl') || document.referrer || 'Direct',
          utm_source: getStoredTracking('utm_source'),
          utm_medium: getStoredTracking('utm_medium'),
          utm_campaign: getStoredTracking('utm_campaign'),
          utm_term: getStoredTracking('utm_term'),
          utm_content: getStoredTracking('utm_content'),
          click_id: getStoredTracking('click_id'),
          userAgent: navigator.userAgent
        };

        try {
          await fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            // text/plain is a CORS-safelisted content type and works with
            // Apps Script doPost(e) when the server parses e.postData.contents as JSON.
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: JSON.stringify(payload)
          });

          form.reset();
          window.location.href = '/thank-you/';
          return;
          if (formSuccess) {
            formSuccess.hidden = false;
            formSuccess.innerHTML =
              '<div class="success-checkmark">' +
              '<svg viewBox="0 0 52 52" aria-hidden="true">' +
              '<circle class="checkmark-circle" cx="26" cy="26" r="25" fill="none" />' +
              '<path class="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />' +
              '</svg>' +
              '</div>' +
              '<div>' +
              '<strong>Request sent to Prevoxa360</strong>' +
              `<p>Your browser has sent the request. For time-sensitive enquiries, you can also reach us on WhatsApp: <a href="https://wa.me/91${WHATSAPP_NUMBER}" target="_blank" rel="noopener">${WHATSAPP_NUMBER}</a>.</p>` +
              '</div>';
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } catch (err) {
          console.error('Lead submission error:', err);
          showError(`We could not submit your request right now. Thank you and you can directly contact us on whatsapp ${WHATSAPP_NUMBER}.`);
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

      function showError(msg) {
        if (!formError) return;
        formError.textContent = msg;
        formError.hidden = false;
      }

      function markInvalid(field) {
        if (field && field.classList) field.classList.add('input-invalid');
      }

      function clearInvalidStates(formEl) {
        formEl.querySelectorAll('.input-invalid').forEach((el) => el.classList.remove('input-invalid'));
      }
    }
