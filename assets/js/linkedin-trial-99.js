/* Prevoxa360 LinkedIn Trial 99: save lead first, then open Razorpay Rs99.
   Uses the same Website Leads endpoint and Razorpay backend as profile-review-popup.js.
   No LinkedIn password is asked or sent. */
(function () {
  var BACKEND = 'https://script.google.com/macros/s/AKfycbzsC1xhC5lMAhKcTNyvD0AHe1l-CbRQMLtZogQrFJcvXBD1_5LYbS2WqtNfsCJTXKYG/exec';
  var LEAD_URL = 'https://script.google.com/macros/s/AKfycbwYjFRXPYZ64jfLBR2D-pDuJYYMSC0d_YhKHvBSy13KC7YiO2xoP9Go4_ib3ZXBU511/exec';
  var busy = false;
  function showStatus(msg, isError) {
    var el = document.getElementById('trial99Status');
    if (!el) {
      el = document.createElement('div');
      el.id = 'trial99Status';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:16px;right:16px;bottom:84px;z-index:99999;max-width:560px;margin:0 auto;padding:14px 16px;border-radius:12px;font:600 14px/1.45 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.25)';
      document.body.appendChild(el);
    }
    el.style.background = isError ? '#7f1d1d' : '#0b1220';
    el.style.color = '#fff';
    el.textContent = msg;
    el.style.display = 'block';
  }
  function postJson(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  }
  window.prevoxaTrialPay = function (state) {
    state = state || {};
    var name = String(state.name || '').trim();
    var phone = String(state.phone || '').replace(/\D/g, '').slice(-10);
    var email = String(state.email || '').trim();
    if (name.length < 2) { showStatus('Please enter your full name.', true); return false; }
    if (!/^[6-9][0-9]{9}$/.test(phone)) { showStatus('Please enter a valid 10 digit WhatsApp number starting with 6 to 9.', true); return false; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { showStatus('Please enter a valid email address.', true); return false; }
    if (busy) return false;
    busy = true;
    window.__trial99Error = '';
    showStatus('Saving your details and opening secure payment of Rs99...', false);
    var lead = {
      action: 'profile_review_lead',
      service: 'LinkedIn Profile Review',
      serviceKey: 'profile-review',
      productId: 'trial_99',
      name: name,
      contact: phone,
      number: phone,
      mobile: phone,
      email: email,
      linkedinUrl: state.linkedinUrl || '',
      goal: state.goal || '',
      ndaSignedBy: state.ndaSignedBy || '',
      source: location.href, sourceLabel: 'LinkedIn Trial 99 Step 4', coupon: '', submittedAt: new Date().toISOString(), step: 'Step 4', designation: 'LinkedIn Trial 99 Step 4 | LinkedIn: ' + (state.linkedinUrl || '') + ' | Goal: ' + (state.goal || '') + ' | NDA signed by: ' + (state.ndaSignedBy || ''), timestamp: new Date().toISOString(),
      page: location.href
    };
    fetch(LEAD_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead) })
      .catch(function () {})
      .then(function () {
        return new Promise(function (resolve) { setTimeout(resolve, 600); });
      })
      .then(function () {
        var payload = {
          action: 'createPaymentOrder',
          service: 'trial_99',
          productId: 'trial_99',
          svc: 'trial_99',

          couponCode: '',
          customer: { name: name, email: email, contact: phone, mobile: phone },
          source: location.href
        };
        return postJson(BACKEND, payload).then(function (r) { return r.json(); });
      })
      .then(function (order) {
        if (!order || order.status !== 'ok' || !order.orderId) {
          throw new Error((order && order.message) || 'Could not create payment order. Please try again.');
        }
        window.__trial99Order = order;
        function openRzp() {
          var rzp = new window.Razorpay({
            key: order.keyId,
            amount: order.amountPaise,
            currency: order.currency || 'INR',
            name: 'Prevoxa360',
            description: 'LinkedIn Trial 99',
            order_id: order.orderId,
            prefill: { name: name, email: email, contact: phone },
            theme: { color: '#0b1220' },
            modal: { ondismiss: function () { busy = false; showStatus('Payment window closed. Your details are saved. You can tap Pay Rs99 again when ready.', false); } },
            handler: function (resp) {
              postJson(BACKEND, { action: 'verifyPayment', razorpay_order_id: resp.razorpay_order_id, razorpay_payment_id: resp.razorpay_payment_id, razorpay_signature: resp.razorpay_signature, service: 'trial_99', productId: 'trial_99', svc: 'trial_99', customer: { name: name, email: email, contact: phone, mobile: phone }, couponCode: '' })
                .then(function () { location.href = '/thank-you/?service=trial_99'; })
                .catch(function () { location.href = '/thank-you/?service=trial_99'; });
            }
          });
          rzp.on('payment.failed', function (r) {
            busy = false;
            showStatus((r && r.error && r.error.description) || 'Payment failed. Please try again.', true);
          });
          showStatus('Opening Razorpay for Rs99...', false);
          rzp.open();
        }
        if (window.Razorpay) { openRzp(); return; }
        var s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.onload = openRzp;
        s.onerror = function () { busy = false; showStatus('Razorpay could not load. Please check your connection and try again.', true); };
        document.head.appendChild(s);
      })
      .catch(function (e) {
        busy = false;
        window.__trial99Error = e && e.message ? e.message : String(e);
        showStatus('Your details are saved, but payment could not start: ' + window.__trial99Error + ' Please WhatsApp us on 9211487714 and we will help you activate the Rs99 trial.', true);
      });
    return true;
  };
})(); /* Logo display: show full /logo.png uncropped in header. */ (function(){var s=document.createElement('style');s.textContent='header img[src="/logo.png"],a img[src="/logo.png"]{width:auto!important;height:44px!important;object-fit:contain!important;background:#fff;border-radius:8px;padding:2px}';document.head.appendChild(s);})(); /* Step 1 guard: block fake WhatsApp numbers and invalid email before advancing. */ (function () {   var LEAD_URL_STEP = 'https://script.google.com/macros/s/AKfycbwYjFRXPYZ64jfLBR2D-pDuJYYMSC0d_YhKHvBSy13KC7YiO2xoP9Go4_ib3ZXBU511/exec';   function fieldVal(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }   function saveTrialStep(step) {     var name = fieldVal('mFullName');     var phone = fieldVal('mPhone').replace(/\D/g, '').slice(-10);     var email = fieldVal('mEmail');     if (name.length < 2 || !/^[6-9][0-9]{9}$/.test(phone) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return;     var linkedinUrl = fieldVal('mLinkedinUrl');     var goal = (window.trialState && window.trialState.goal) || '';     var ndaCheck = document.getElementById('mNdaCheck');     var ndaSignedBy = fieldVal('mNdaSign');     var ndaStatus = (ndaCheck && ndaCheck.checked ? 'NDA accepted' : 'NDA not yet accepted') + (ndaSignedBy ? ' signed by ' + ndaSignedBy : '');     var label = 'LinkedIn Trial 99 Step ' + step;     var lead = { action: 'profile_review_lead', service: 'LinkedIn Profile Review', serviceKey: 'profile-review', productId: 'trial_99', name: name, contact: phone, number: phone, mobile: phone, email: email, linkedinUrl: linkedinUrl, goal: goal, ndaStatus: ndaStatus, ndaSignedBy: ndaSignedBy, step: 'Step ' + step, source: location.href, sourceLabel: label, coupon: '', submittedAt: new Date().toISOString(), designation: label + ' | LinkedIn: ' + linkedinUrl + ' | Goal: ' + goal + ' | ' + ndaStatus, page: location.href, timestamp: new Date().toISOString() };     window.__trial99StepSaves = window.__trial99StepSaves || [];     window.__trial99StepSaves.push(label + ' ' + lead.timestamp);     fetch(LEAD_URL_STEP, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead) }).catch(function () {});   }   document.addEventListener('click', function (e) {     var btn = e.target && e.target.closest ? e.target.closest('button') : null;     if (!btn) return;     var t = btn.textContent || '';     var step = 0;     if (/Continue to LinkedIn Profile/.test(t)) step = 1;     else if (/Review Mutual NDA/.test(t)) step = 2;     else if (/NDA|Sign|Agree/.test(t) && /Continue|Proceed|Next|Pay/.test(t)) step = 3;     if (step) setTimeout(function () { saveTrialStep(step); }, 350);   }, true);   document.addEventListener('click', function (e) {     var btn = e.target && e.target.closest ? e.target.closest('button') : null;     if (!btn || !/Continue to LinkedIn Profile/.test(btn.textContent || '')) return;     var nameEl = document.getElementById('mFullName');     var phoneEl = document.getElementById('mPhone');     var emailEl = document.getElementById('mEmail');     var name = nameEl ? nameEl.value.trim() : '';     var phone = phoneEl ? phoneEl.value.replace(/\D/g, '').slice(-10) : '';     var email = emailEl ? emailEl.value.trim() : '';     var msg = '';     if (name.length < 2) msg = 'Please enter your full name.';     else if (!/^[6-9][0-9]{9}$/.test(phone)) msg = 'Please enter a valid 10 digit WhatsApp number starting with 6 to 9.';     else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) msg = 'Please enter a valid email address.';     if (msg) {       e.preventDefault();       e.stopPropagation();       e.stopImmediatePropagation();       var el = document.getElementById('trial99Status');       if (!el) { el = document.createElement('div'); el.id = 'trial99Status'; document.body.appendChild(el); }       el.style.cssText = 'position:fixed;left:16px;right:16px;bottom:84px;z-index:99999;max-width:560px;margin:0 auto;padding:14px 16px;border-radius:12px;font:600 14px/1.45 system-ui,sans-serif;text-align:center;background:#7f1d1d;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.25)';       el.textContent = msg;       if (phoneEl && /WhatsApp/.test(msg)) phoneEl.focus();       else if (emailEl && /email/.test(msg)) emailEl.focus();       else if (nameEl) nameEl.focus();     }   }, true); })();
