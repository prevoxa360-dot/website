/* Prevoxa360 central fixes: Makeover-style header logo everywhere (Makeover untouched), one Razorpay gateway popup for every service, Profile Review submit that always advances, checkout prefill. */
(function(){
'use strict';if(window.__p360Central)return;window.__p360Central=true;
var BACKEND='https://script.google.com/macros/s/AKfycbzsC1xhC51MAhKcTNyyD0AHeil-CbRQMLtZog0rFJcvXBD1_5LYbS2WqtNfsCJTXKYG/exec';
var LEAD='https://script.google.com/macros/s/AKfycbwYjFRXPYZ64jfLBR2D-pDuJYYMSC0d_YhKHvBSy13KC7Y102xoP9Go4_ib3ZXBU511/exec';
var SERVICES={'profile-review':{name:'LinkedIn Profile Review',price:79,gst:0},'resume-starter':{name:'Starter Resume',price:999,gst:18},'resume-executive':{name:'Executive Resume',price:2499,gst:0},'linkedin-makeover':{name:'LinkedIn Makeover',price:8999,gst:18},'career-accelerator':{name:'Career Accelerator',price:24999,gst:0},'executive-authority':{name:'360 Executive Authority',price:49999,gst:0}};
function money(n){return '\u20B9'+Number(n).toLocaleString('en-IN',{minimumFractionDigits:(n%1?2:0),maximumFractionDigits:2});}
function total(s){return Math.round(s.price*(1+s.gst/100)*100)/100;}
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn);}
function fixHeader(){
 if(/linkedin-profile-makeover/.test(location.pathname))return;
 var heads=document.querySelectorAll('header,nav,.glass-nav,.site-header,.navbar,.topbar');
 for(var i=0;i<heads.length;i++){var links=heads[i].querySelectorAll('a');
  for(var j=0;j<links.length;j++){var a=links[j],t=(a.textContent||'').replace(/\s+/g,' '),img=a.querySelector('img');
   if(!(/prevoxa\s*360/i.test(t)||(img&&/logo/i.test((img.getAttribute('src')||'')+(img.alt||'')))))continue;
   if(a.dataset.p360Logo)return;a.dataset.p360Logo='1';
   a.setAttribute('href','/');a.setAttribute('aria-label','Prevoxa360 home');a.removeAttribute('onclick');
   a.style.cssText+=';display:inline-flex;align-items:center;gap:12px;text-decoration:none;flex-shrink:0;margin-right:auto;';
   a.innerHTML='<img src="/logo-offwhite.png" alt="Prevoxa360" style="width:52px;height:52px;object-fit:contain;mix-blend-mode:screen;flex-shrink:0;"><span style="font-size:1.35rem;font-weight:800;letter-spacing:-.02em;color:#fff;white-space:nowrap;">Prevoxa<span style="color:#f5c542;">360</span></span>';
   return;}}}
var overlay,form,errBox,current='profile-review',discount=0;
function summaryHTML(key){var s=SERVICES[key],gst=Math.round((total(s)-s.price)*100)/100;
 var h='<div style="font-weight:800;margin-bottom:8px;">Order Summary</div><div style="display:flex;justify-content:space-between;gap:16px;"><span>'+s.name+'</span><strong>'+money(s.price)+'</strong></div>';
 if(s.gst)h+='<div style="display:flex;justify-content:space-between;gap:16px;"><span>GST ('+s.gst+'%)</span><strong>'+money(gst)+'</strong></div>';
 if(discount>0)h+='<div style="display:flex;justify-content:space-between;gap:16px;color:#4ade80;"><span>Coupon discount</span><strong>-'+money(discount)+'</strong></div>';
 h+='<div style="display:flex;justify-content:space-between;gap:16px;border-top:1px solid rgba(255,255,255,.18);margin-top:8px;padding-top:8px;"><span>Total payable</span><strong>'+money(Math.max(0,total(s)-discount))+'</strong></div>';return h;}
function buildPopup(){if(overlay)return;
 var st=document.createElement('style');
 st.textContent='.p360-ov{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(4,18,36,.74);overflow-y:auto}.p360-ov.open{display:flex}.p360-card{position:relative;width:min(480px,100%);background:#0b1f3a;color:#eaf1fb;border:1px solid #294a73;border-radius:20px;padding:28px;font-family:Arial,sans-serif}.p360-card h2{margin:0 34px 6px 0;font-size:24px}.p360-card label{display:block;font-weight:700;margin:14px 0 6px}.p360-card input{width:100%;box-sizing:border-box;padding:13px 14px;border:1px solid #294a73;border-radius:12px;background:#102a4c;color:#fff;font-size:16px}.p360-x{position:absolute;top:12px;right:14px;background:none;border:0;color:#fff;font-size:28px;cursor:pointer}.p360-coupon{display:flex;gap:10px}.p360-coupon button{padding:0 20px;border-radius:12px;background:#102a4c;color:#f5c542;font-weight:800;cursor:pointer;border:1px solid #f5c542}.p360-pay{width:100%;margin-top:20px;padding:16px;border:0;border-radius:999px;background:#16a34a;color:#fff;font-size:18px;font-weight:800;cursor:pointer}.p360-sum{margin-top:18px;background:#102a4c;border:1px solid #294a73;border-radius:14px;padding:16px;font-size:15px;line-height:1.7}.p360-err{color:#fca5a5;min-height:20px;margin-top:10px;font-size:14px}.p360-note{color:#b8c7dd;font-size:13px}';
 document.head.appendChild(st);
 overlay=document.createElement('div');overlay.className='p360-ov';overlay.id='p360ServicePopup';
 overlay.innerHTML='<div class="p360-card" role="dialog" aria-modal="true"><button type="button" class="p360-x" aria-label="Close">&times;</button><h2 id="p360Title">Book</h2><p class="p360-note">Secure payment through Razorpay (UPI, cards and netbanking).</p><form id="p360Form" novalidate><label for="p360Name">Name</label><input id="p360Name" name="name" autocomplete="name" placeholder="Your full name"><label for="p360Contact">Contact Number</label><input id="p360Contact" name="contact" type="tel" autocomplete="tel" placeholder="10-digit contact number"><label for="p360Email">Email</label><input id="p360Email" name="email" type="email" autocomplete="email" placeholder="Your email address"><label for="p360Coupon">Coupon Code</label><div class="p360-coupon"><input id="p360Coupon" name="coupon" placeholder="Enter coupon code"><button type="button" id="p360Apply">Apply</button></div><div class="p360-err" id="p360Err"></div><button type="submit" class="p360-pay" id="p360Pay">Pay Now</button><div class="p360-sum" id="p360Summary"></div></form></div>';
 document.body.appendChild(overlay);
 form=overlay.querySelector('#p360Form');errBox=overlay.querySelector('#p360Err');
 overlay.querySelector('.p360-x').addEventListener('click',closePopup);
 overlay.addEventListener('click',function(e){if(e.target===overlay)closePopup();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')closePopup();});
 overlay.querySelector('#p360Apply').addEventListener('click',applyCoupon);
 form.addEventListener('submit',function(e){e.preventDefault();submitDetails(current,{name:overlay.querySelector('#p360Name').value,contact:overlay.querySelector('#p360Contact').value,email:overlay.querySelector('#p360Email').value,coupon:overlay.querySelector('#p360Coupon').value},errBox,overlay.querySelector('#p360Pay'));});}
function openPopup(key){buildPopup();current=SERVICES[key]?key:'profile-review';discount=0;errBox.textContent='';errBox.style.color='';
 overlay.querySelector('#p360Title').textContent='Book '+SERVICES[current].name;
 overlay.querySelector('#p360Summary').innerHTML=summaryHTML(current);
 overlay.classList.add('open');document.body.style.overflow='hidden';var f=overlay.querySelector('#p360Name');if(f)f.focus();}
function closePopup(){if(overlay)overlay.classList.remove('open');document.body.style.overflow='';}
window.Prevoxa360OpenCheckout=openPopup;
function applyCoupon(){var code=overlay.querySelector('#p360Coupon').value.trim().toUpperCase();
 if(!code){errBox.textContent='Enter a coupon code first.';return;}errBox.textContent='Checking coupon...';
 fetch(BACKEND,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'validate_coupon',coupon:code,service:current,productId:current,amount:total(SERVICES[current])})})
 .then(function(r){return r.json();}).then(function(d){var amt=Number(d&&(d.discount||d.discountAmount||d.amount))||0;
  if(d&&(d.valid||d.ok||d.success)&&amt>0){discount=amt;errBox.style.color='#4ade80';errBox.textContent='Coupon applied.';}
  else{discount=0;errBox.style.color='';errBox.textContent=(d&&(d.message||d.error))||'Coupon will be verified again at checkout.';}
  overlay.querySelector('#p360Summary').innerHTML=summaryHTML(current);})
 .catch(function(){errBox.textContent='Coupon will be verified at checkout.';});}
function saveLead(key,d){try{fetch(LEAD,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:key==='profile-review'?'profile_review_lead':'service_lead',service:SERVICES[key].name,serviceKey:key,name:d.name,contact:d.contact,number:d.contact,email:d.email,designation:d.designation||'',coupon:d.coupon||'',source:location.href,submittedAt:new Date().toISOString()})}).catch(function(){});}catch(e){}}
function submitDetails(key,d,err,btn){
 d={name:(d.name||'').trim(),contact:(d.contact||'').replace(/\D/g,'').replace(/^91(?=\d{10}$)/,''),email:(d.email||'').trim(),coupon:(d.coupon||'').trim().toUpperCase(),designation:d.designation||''};
 function fail(m){if(err){err.style.color='';err.textContent=m;}else alert(m);}
 if(d.name.length<2)return fail('Please enter your name.');
 if(!/^[6-9]\d{9}$/.test(d.contact))return fail('Please enter a valid 10-digit contact number.');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return fail('Please enter a valid email address.');
 if(err)err.textContent='';if(btn){btn.disabled=true;btn.textContent='Please wait...';}
 saveLead(key,d);try{localStorage.setItem('p360Lead',JSON.stringify(d));}catch(e){}
 var q=new URLSearchParams({service:key,name:d.name,mobile:d.contact,contact:d.contact,email:d.email});
 if(d.coupon)q.set('coupon',d.coupon);if(d.designation)q.set('designation',d.designation);
 setTimeout(function(){location.href='/checkout/?'+q.toString();},350);}
function fromText(s){s=(s||'').toLowerCase();
 if(/49,?999|executive authority|360 executive/.test(s))return 'executive-authority';
 if(/24,?999|career accelerator|job[- ]ready/.test(s))return 'career-accelerator';
 if(/8,?999|10,?618|linkedin makeover|profile makeover/.test(s))return 'linkedin-makeover';
 if(/2,?499|executive resume/.test(s))return 'resume-executive';
 if(/(^|[^0-9])999([^0-9]|$)|starter resume/.test(s))return 'resume-starter';
 if(/profile review|review[^a-z]*79|79[^a-z]*review/.test(s))return 'profile-review';return null;}
function pageService(){var p=location.pathname;
 if(/linkedin-profile-review/.test(p))return 'profile-review';
 if(/resume/.test(p))return 'resume-starter';
 if(/linkedin-profile-makeover/.test(p))return 'linkedin-makeover';
 if(/job-ready/.test(p))return 'career-accelerator';
 if(/linkedin-management/.test(p))return 'executive-authority';return null;}
function detect(el){var own=[el.getAttribute('data-service'),el.getAttribute('data-checkout'),el.getAttribute('data-review-service'),el.getAttribute('onclick'),el.getAttribute('href')].join(' ');
 var m=own.match(/service=([a-z-]+)/i);if(m&&SERVICES[m[1]])return m[1];
 var k=fromText(own);if(k)return k;var node=el;
 for(var i=0;i<6&&node&&node!==document.body;i++){var txt=(node.textContent||'').replace(/\s+/g,' ');
  if(txt.length<1400){k=fromText(txt);if(k)return k;}node=node.parentElement;}
 return pageService();}
function isServiceCTA(el){if(!el||!el.getAttribute||el.closest('#p360ServicePopup'))return false;
 var href=el.getAttribute('href')||'',oc=el.getAttribute('onclick')||'',txt=(el.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
 if(el.closest('header,nav,footer')&&!/book|get|enrol|start|claim/.test(txt))return false;
 if(el.hasAttribute('data-service')||el.hasAttribute('data-checkout')||el.hasAttribute('data-review-service'))return true;
 if(/checkout\/?\?service=/.test(href))return true;
 if(/openModal|openOrderModal|openBooking|openEnroll|openCheckout|showModal|profile_review/i.test(oc))return true;
 if(/linkedin-profile-review/.test(href)&&!/linkedin-profile-review/.test(location.pathname))return true;
 if(/wa\.me|api\.whatsapp/.test(href)){try{if(fromText(decodeURIComponent(href)+' '+txt))return true;}catch(e){}}
 if(/^(book|get|start|enrol|enroll|apply|claim|order|join|secure|buy|pay|yes)\b/.test(txt)||/book now|get started|get my|start now|enrol now|apply now|order now|i want|secure my|claim my|get the|book my|book a|book your/.test(txt)){
  if(/audit|free call|consultation|callback|whatsapp|chat/.test(txt)&&!fromText(txt))return false;
  return !!detect(el);}return false;}
document.addEventListener('click',function(e){var el=e.target;
 while(el&&el!==document.body){
  if((el.tagName==='A'||el.tagName==='BUTTON')&&isServiceCTA(el)){var key=detect(el);if(!key)return;
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();openPopup(key);return;}
  el=el.parentElement;}},true);
function fieldVal(f,re){var els=f.querySelectorAll('input,textarea,select');
 for(var i=0;i<els.length;i++){var s=((els[i].id||'')+' '+(els[i].name||'')+' '+(els[i].placeholder||'')+' '+els[i].type).toLowerCase();if(re.test(s))return els[i].value;}return '';}
document.addEventListener('submit',function(e){var f=e.target;if(!f||f.id==='p360Form')return;
 var sig=((f.id||'')+' '+(f.className||'')+' '+(f.getAttribute('onsubmit')||'')).toLowerCase();
 var looksLike=/quick|checkout|order|book|enrol|enroll|review|lead/.test(sig)||!!f.querySelector('#q-name,[id*=q-name]');
 if(!looksLike&&!(pageService()&&fieldVal(f,/name/)!==''&&fieldVal(f,/email/)!==''))return;
 if(/contact|newsletter|subscribe|audit/.test(sig))return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 var key=detect(f)||pageService()||'profile-review';
 var couponEl=f.querySelector('#p360FormCoupon,[name=coupon],[id*=coupon]');
 submitDetails(key,{name:fieldVal(f,/name/),contact:fieldVal(f,/contact|mobile|phone|number|tel/),email:fieldVal(f,/email/),designation:fieldVal(f,/designation|role|title/),coupon:couponEl?couponEl.value:''},f.querySelector('.p360-form-err'),f.querySelector('button[type=submit],button'));},true);
function enhanceReviewForm(){var name=document.getElementById('q-name');if(!name)return;
 var f=name.closest('form');if(!f||f.dataset.p360)return;f.dataset.p360='1';
 var btn=f.querySelector('button[type=submit],button');var wrap=document.createElement('div');
 wrap.innerHTML='<label style="display:block;font-weight:700;margin:14px 0 6px;">Coupon Code</label><div style="display:flex;gap:10px;"><input id="p360FormCoupon" placeholder="Enter coupon code" style="flex:1;padding:12px;border-radius:10px;"><button type="button" id="p360FormApply" style="padding:0 18px;border-radius:10px;font-weight:800;cursor:pointer;">Apply</button></div><div class="p360-form-err" style="color:#fca5a5;min-height:20px;margin-top:8px;font-size:14px;"></div>';
 if(btn)f.insertBefore(wrap,btn);else f.appendChild(wrap);
 wrap.querySelector('#p360FormApply').addEventListener('click',function(){var c=wrap.querySelector('#p360FormCoupon').value.trim();f.querySelector('.p360-form-err').textContent=c?'Coupon will be verified at checkout.':'Enter a coupon code first.';});
 if(btn){btn.textContent='Pay Now';var sum=document.createElement('div');sum.style.cssText='margin-top:16px;text-align:left;line-height:1.7;';sum.innerHTML=summaryHTML('profile-review');btn.parentNode.insertBefore(sum,btn.nextSibling);}}
function enhanceCheckout(){if(!/\/checkout/.test(location.pathname))return;
 var q=new URLSearchParams(location.search);
 var map={'pv-name':q.get('name'),'pv-mobile':q.get('mobile')||q.get('contact'),'pv-email':q.get('email'),'pv-designation':q.get('designation'),'pv-coupon':q.get('coupon')};
 Object.keys(map).forEach(function(id){var el=document.getElementById(id);if(el&&map[id]){el.value=map[id];el.dispatchEvent(new Event('input',{bubbles:true}));}});
 document.querySelectorAll('label').forEach(function(l){if(/full name/i.test(l.textContent))l.textContent='Name';if(/mobile number/i.test(l.textContent))l.textContent='Contact Number';if(/coupon code/i.test(l.textContent))l.textContent='Coupon Code';});
 var pay=document.getElementById('pv-pay');
 if(pay){var fix=function(){if(/pay securely/i.test(pay.textContent))pay.textContent=pay.textContent.replace(/pay securely/i,'Pay Now');};fix();new MutationObserver(fix).observe(pay,{childList:true,characterData:true,subtree:true});}
 if(q.get('coupon'))setTimeout(function(){var b=document.getElementById('pv-apply-coupon');if(b)b.click();},900);}
ready(function(){fixHeader();enhanceReviewForm();enhanceCheckout();setTimeout(fixHeader,600);setTimeout(enhanceReviewForm,600);});
})();
