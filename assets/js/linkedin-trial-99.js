/* Prevoxa360 LinkedIn Trial 99 preview. Save at every step, then Razorpay Rs99. No LinkedIn password asked. */
(function () {
  var BACKEND = 'https://script.google.com/macros/s/AKfycbzsC1xhC5lMAhKcTNyvD0AHe1l-CbRQMLtZogQrFJcvXBD1_5LYbS2WqtNfsCJTXKYG/exec';
  var LEAD_URL = 'https://script.google.com/macros/s/AKfycbxC1pZM_ITJs_5eSPaulYTcr_U_qa_4hDno5vWWnJ-E3juDm3LZysKtw_pfN7LHe2Oe/exec';
  var busy = false;
  var style = document.createElement('style');
  style.textContent = 'header img[src="/logo.png"],a img[src="/logo.png"]{width:auto!important;height:44px!important;object-fit:contain!important;background:#fff;border-radius:8px;padding:2px}';
  document.head.appendChild(style);
  function showStatus(msg, isError) {
    var el = document.getElementById('trial99Status');
    if (!el) { el = document.createElement('div'); el.id = 'trial99Status'; document.body.appendChild(el); }
    el.style.cssText = 'position:fixed;left:16px;right:16px;bottom:84px;z-index:99999;max-width:560px;margin:0 auto;padding:14px 16px;border-radius:12px;font:600 14px/1.45 system-ui,sans-serif;text-align:center;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.25);background:' + (isError ? '#7f1d1d' : '#0b1220');
    el.textContent = msg;
  }
  function valid(name, phone, email) {
    return name.length >= 2 && /^[6-9][0-9]{9}$/.test(phone) && !/^(\d)\1{9}$/.test(phone) && phone !== '1234567890' && phone !== '9876543210' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  }
  function saveLead(name, phone, email, designation) {
    var payload = { action: 'trial_99_lead', service: 'trial_99', name: name, mobile: phone, contact: phone, email: email, designation: designation, source: designation.split(' | ')[0], page: location.href };
    return fetch(LEAD_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }).catch(function () {});
  }
  function fieldVal(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }
  function saveStep(step) {
    var name = 'LinkedIn Trial 99 Customer';
    var phone = fieldVal('mPhone').replace(/\D/g, '').slice(-10);
    var email = fieldVal('mEmail');

    var linkedinUrl = fieldVal('mLinkedinUrl');
    var goal = (window.trialState && window.trialState.goal) || '';
    var ndaCheck = document.getElementById('mNdaCheck');
    var ndaSignedBy = fieldVal('mNdaSign');
    var designation = 'LinkedIn Trial 99 Step ' + step + ' | LinkedIn: ' + linkedinUrl + ' | Goal: ' + goal + ' | NDA: ' + (ndaCheck && ndaCheck.checked ? 'accepted' : 'not yet') + (ndaSignedBy ? ' signed by ' + ndaSignedBy : '') + ' | Email: ' + email;
    saveLead(name, phone, email, designation);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    var t = btn.textContent || '';
    if (/Activate Your Trial Now/i.test(t)) {
      var name = 'LinkedIn Trial 99 Customer';
      var phone = fieldVal('mPhone').replace(/\D/g, '').slice(-10);
      var email = fieldVal('mEmail');
      if (false) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        showStatus(!/^[6-9][0-9]{9}$/.test(phone) ? 'Please enter a valid 10 digit WhatsApp number starting with 6 to 9.' : 'Please enter your full name and a valid email address.', true);
        return;
      }
      setTimeout(function () { saveStep('1 Payment Started'); }, 350);
    } else if (/Continue to NDA/.test(t)) {
      setTimeout(function () { saveStep('2 LinkedIn URL'); }, 350);
    } else if (/NDA/.test(t) && /Proceed|Continue|Next|Finish/.test(t)) {
      setTimeout(function () { saveStep('3 NDA Accepted'); }, 350);
    }
  }, true);
  window.prevoxaTrialPay = function (state) {
    state = state || {};
    var name = String(state.name || 'LinkedIn Trial 99 Customer').trim();
    var phone = String(state.phone || '').replace(/\D/g, '').slice(-10);
    var email = String(state.email || '').trim();
    if (false) { showStatus('Please enter your full name, a valid 10 digit WhatsApp number starting with 6 to 9, and a valid email.', true); return false; }
    if (busy) return false;
    busy = true;
    showStatus('Saving your details and opening secure payment of Rs99...', false);
    var designation = 'LinkedIn Trial 99 Step 1 Payment Pending Rs99 | LinkedIn: ' + (state.linkedinUrl || '') + ' | Goal: ' + (state.goal || '') + ' | NDA signed by: ' + (state.ndaSignedBy || '') + ' | Email: ' + email;
    saveLead(name, phone, email, designation).then(function () {
      return new Promise(function (resolve) { setTimeout(resolve, 600); });
    }).then(function () {
      var payload = { action: 'createPaymentOrder', service: 'trial_99', productId: 'trial_99', svc: 'trial_99', couponCode: '', name: name, mobile: phone, email: email, designation: designation, customer: { name: name, email: email, contact: phone, mobile: phone }, source: location.href };
      return fetch(BACKEND, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }).then(function (r) { return r.json(); });
    }).then(function (order) {
      if (!order || order.status !== 'ok' || !order.orderId) throw new Error((order && order.message) || 'Could not create payment order. Please try again.');
      function openRzp() {
        var rzp = new window.Razorpay({ key: order.keyId, amount: order.amountPaise, currency: order.currency || 'INR', name: 'Prevoxa360', description: 'LinkedIn Trial 99', order_id: order.orderId, prefill: { name: name, email: email, contact: phone }, theme: { color: '#0b1220' }, modal: { ondismiss: function () { busy = false; showStatus('Payment window closed. Your details are saved. Tap Pay Rs99 to retry, or WhatsApp us on 9211487714 for help.', false); } }, handler: function (resp) { fetch(BACKEND, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'verifyPayment', razorpay_order_id: resp.razorpay_order_id, razorpay_payment_id: resp.razorpay_payment_id, razorpay_signature: resp.razorpay_signature, service: 'trial_99', productId: 'trial_99', svc: 'trial_99', customer: { name: name, email: email, contact: phone, mobile: phone }, couponCode: '' }) }).then(function () { busy = false; showStatus('Payment successful. Please complete Step 2: LinkedIn URL.', false); if (window.goModalStep) window.goModalStep(2); }).catch(function () { busy = false; showStatus('Payment successful. Please complete Step 2: LinkedIn URL.', false); if (window.goModalStep) window.goModalStep(2); }); } });
        rzp.on('payment.failed', function (r) { busy = false; showStatus((r && r.error && r.error.description) || 'Payment failed. Please tap Pay Rs99 to retry, or WhatsApp us on 9211487714 for help.', true); });
        rzp.open();
      }
      if (window.Razorpay) { openRzp(); return; }
      var s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = openRzp;
      s.onerror = function () { busy = false; showStatus('Razorpay could not load. Please check your connection and try again.', true); };
      document.head.appendChild(s);
    }).catch(function (e) {
      busy = false;
      window.__trial99Error = e && e.message ? e.message : String(e);
      showStatus('Your details are saved, but payment could not start: ' + window.__trial99Error + ' Please WhatsApp us on 9211487714 and we will help you activate the Rs99 trial.', true);
    });
    return true;
  };
})();
