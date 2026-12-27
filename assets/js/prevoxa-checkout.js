/*
  Prevoxa360 Razorpay checkout helper.
  Load Razorpay checkout.js before this file:
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <script src="/assets/js/prevoxa-checkout.js"></script>

  Required form elements by id:
  pv-name, pv-mobile, pv-email, pv-designation, pv-coupon, pv-apply-coupon,
  pv-pay, pv-message, pv-base, pv-gst, pv-discount, pv-total

  Customer flow:
  Service page Get button -> /checkout/?service=linkedin-makeover
  The checkout page is preselected and locked to that service.
  There is no service selector in the customer flow.

  Usage on the single /checkout/ page:
  PrevoxaCheckout.init({
    backendUrl: 'APPS_SCRIPT_EXEC_URL',
    thankYouUrl: '/thank-you/'
  });

  Service resolution order:
  1. options.service / options.productId passed to init()
  2. URL query ?service=linkedin-makeover
  3. data-service attribute on body, form, checkout container or script tag
  Supported service keys: profile-review, resume-makeover,
  linkedin-makeover, job-ready, linkedin-management.
  Underscore product IDs are also accepted for internal use.
*/
(function (window, document) {
  'use strict';

  var PRODUCTS = {
    profile_review: { name: 'LinkedIn Profile Review', baseAmount: 79, gstRate: 0 },
    resume_makeover: { name: 'Resume Makeover', baseAmount: 1999, gstRate: 0 },    resume_starter: { name: 'Starter Resume', baseAmount: 999, gstRate: 0.18 },    resume_executive: { name: 'Executive Resume', baseAmount: 2499, gstRate: 0 },
    linkedin_makeover: { name: 'LinkedIn Makeover', baseAmount: 8999, gstRate: 0.18 },
    job_ready: { name: 'Career Accelerator', baseAmount: 24999, gstRate: 0 },
    linkedin_management: { name: '360 Executive Authority', baseAmount: 49999, gstRate: 0 }
  };

  var SERVICE_KEYS = {
    'profile-review': 'profile_review',
    'resume-makeover': 'resume_makeover', 'resume-starter': 'resume_starter', 'resume-executive': 'resume_executive', 'career-accelerator': 'job_ready', 'executive-authority': 'linkedin_management', resume_starter: 'resume_starter', resume_executive: 'resume_executive',
    'linkedin-makeover': 'linkedin_makeover',
    'job-ready': 'job_ready',
    'linkedin-management': 'linkedin_management',
    profile_review: 'profile_review',
    resume_makeover: 'resume_makeover',
    linkedin_makeover: 'linkedin_makeover',
    job_ready: 'job_ready',
    linkedin_management: 'linkedin_management'
  };

  var config = {};
  var appliedCoupon = '';
  var currentBreakup = null;

  function normalizeService(value) {
    return SERVICE_KEYS[String(value || '').trim().toLowerCase()] || '';
  }
  function serviceFromUrl() {
    try {
      return new URLSearchParams(window.location.search).get('service') || '';
    } catch (e) {
      var match = window.location.search.match(/[?&]service=([^&]+)/);
      return match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : '';
    }
  }
  function serviceFromDataAttribute() {
    var nodes = [
      document.body,
      document.querySelector('[data-service]'),
      document.querySelector('form[data-service]'),
      document.currentScript
    ];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i] && nodes[i].getAttribute && nodes[i].getAttribute('data-service')) {
        return nodes[i].getAttribute('data-service');
      }
    }
    return '';
  }
  function resolveProductId(options) {
    return normalizeService(
      (options && (options.service || options.productId)) ||
      serviceFromUrl() ||
      serviceFromDataAttribute()
    );
  }
  function renderService() {
    var product = PRODUCTS[config.productId];
    if (!product) return;
    if (el('pv-service-name')) el('pv-service-name').textContent = product.name;
    if (el('pv-product-name')) el('pv-product-name').textContent = product.name;
    document.title = product.name + ' Checkout | Prevoxa360';
  }

  function el(id) { return document.getElementById(id); }
  function money(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: Number(n) % 1 ? 2 : 0,
      maximumFractionDigits: 2
    });
  }
  function roundMoney(n) { return Math.round(Number(n) * 100) / 100; }
  function message(text, isError) {
    var box = el('pv-message');
    if (!box) return;
    box.textContent = text || '';
    box.style.color = isError ? '#b42318' : '#067647';
  }
  function localBreakup() {
    var product = PRODUCTS[config.productId];
    var base = roundMoney(product.baseAmount);
    var gst = roundMoney(base * product.gstRate);
    return {
      baseAmount: base,
      gstAmount: gst,
      subtotal: roundMoney(base + gst),
      discountAmount: 0,
      finalAmount: roundMoney(base + gst)
    };
  }
  function renderBreakup(breakup) {
    currentBreakup = breakup;
    if (el('pv-base')) el('pv-base').textContent = money(breakup.baseAmount);
    if (el('pv-gst')) el('pv-gst').textContent = money(breakup.gstAmount);
    if (el('pv-discount')) el('pv-discount').textContent = breakup.discountAmount ? '-' + money(breakup.discountAmount) : money(0);
    if (el('pv-total')) el('pv-total').textContent = money(breakup.finalAmount);
    if (el('pv-pay')) el('pv-pay').textContent = 'Pay ' + money(breakup.finalAmount) + ' Securely';
  }
  function postBackend(payload) {
    return fetch(config.backendUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (response) { return response.json(); });
  }
  function customer() {
    return {
      name: el('pv-name') ? el('pv-name').value.trim() : '',
      mobile: el('pv-mobile') ? el('pv-mobile').value.replace(/\D/g, '') : '',
      email: el('pv-email') ? el('pv-email').value.trim() : '',
      designation: el('pv-designation') ? el('pv-designation').value.trim() : ''
    };
  }
  function validateCustomer(data) {
    if (!data.name) return 'Please enter your name.';
    if (!/^[6-9]\d{9}$/.test(data.mobile)) return 'Please enter a valid 10 digit mobile number.';
    if (data.email && data.email.indexOf('@') === -1) return 'Please enter a valid email address.';
    return '';
  }

  function applyCoupon() {
    var code = el('pv-coupon') ? el('pv-coupon').value.trim().toUpperCase() : '';
    if (!code) {
      appliedCoupon = '';
      renderBreakup(localBreakup());
      message('Enter a coupon code to apply a discount.', true);
      return;
    }
    message('Checking coupon...');
    postBackend({
      action: 'validateCoupon',
      productId: config.productId,
      couponCode: code
    }).then(function (result) {
      if (result.status !== 'ok') {
        appliedCoupon = '';
        renderBreakup(result.breakup || localBreakup());
        message(result.message || 'Invalid coupon code.', true);
        return;
      }
      appliedCoupon = result.couponCode;
      renderBreakup(result.breakup);
      message(result.message || 'Coupon applied.');
    }).catch(function () {
      message('Could not check the coupon. Please try again.', true);
    });
  }

  function pay() {
    var data = customer();
    var error = validateCustomer(data);
    if (error) { message(error, true); return; }
    if (!window.Razorpay) {
      message('Payment checkout could not load. Please refresh and try again.', true);
      return;
    }

    var payButton = el('pv-pay');
    if (payButton) payButton.disabled = true;
    message('Creating secure payment order...');

    postBackend({
      action: 'createPaymentOrder',
      productId: config.productId,
      couponCode: appliedCoupon,
      name: data.name,
      mobile: data.mobile,
      email: data.email,
      designation: data.designation
    }).then(function (order) {
      if (order.status !== 'ok') {
        if (payButton) payButton.disabled = false;
        message(order.message || 'Could not create payment order.', true);
        return;
      }

      var checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amountPaise,
        currency: order.currency || 'INR',
        name: 'Prevoxa360',
        description: order.productName,
        order_id: order.orderId,
        prefill: {
          name: data.name,
          contact: data.mobile,
          email: data.email
        },
        theme: { color: '#102a4c' },
        handler: function (response) {
          message('Verifying payment...');
          postBackend({
            action: 'verifyPayment',
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          }).then(function (result) {
            if (result.status !== 'ok') {
              if (payButton) payButton.disabled = false;
              message(result.message || 'Payment verification failed. Please contact Prevoxa360 with your payment reference.', true);
              return;
            }
            message('Payment successful. Redirecting...');
            window.location.href = config.thankYouUrl || '/thank-you/';
          }).catch(function () {
            if (payButton) payButton.disabled = false;
            message('Payment was received but verification could not be completed. Please contact Prevoxa360 with your payment reference.', true);
          });
        },
        modal: {
          ondismiss: function () {
            if (payButton) payButton.disabled = false;
            message('Payment was cancelled. You can try again when ready.', true);
          }
        }
      });

      checkout.on('payment.failed', function (response) {
        if (payButton) payButton.disabled = false;
        var reason = response && response.error && response.error.description
          ? response.error.description
          : 'Payment failed. Please try again.';
        message(reason, true);
      });

      checkout.open();
    }).catch(function () {
      if (payButton) payButton.disabled = false;
      message('Could not start payment. Please try again.', true);
    });
  }

  function init(options) {
    config = options || {};
    config.productId = resolveProductId(config);
    if (!PRODUCTS[config.productId]) {
      if (el('pv-pay')) el('pv-pay').disabled = true;
      message('This checkout link is invalid. Please open checkout from the service page.', true);
      throw new Error('Invalid or missing Prevoxa360 service. Use /checkout/?service=linkedin-makeover');
    }
    if (!config.backendUrl) throw new Error('backendUrl is required.');
    renderService();
    renderBreakup(localBreakup());
    if (el('pv-apply-coupon')) el('pv-apply-coupon').addEventListener('click', applyCoupon);
    if (el('pv-pay')) el('pv-pay').addEventListener('click', pay);
    if (el('pv-coupon')) {
      el('pv-coupon').addEventListener('input', function () {
        if (appliedCoupon && el('pv-coupon').value.trim().toUpperCase() !== appliedCoupon) {
          appliedCoupon = '';
          renderBreakup(localBreakup());
          message('');
        }
      });
    }
  }

  window.PrevoxaCheckout = { init: init, applyCoupon: applyCoupon, pay: pay, resolveProductId: resolveProductId };
})(window, document);
