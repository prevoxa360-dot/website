/* Prevoxa360 central fixes: Makeover-style header logo everywhere (Makeover untouched), one Razorpay gateway popup for every service, Profile Review submit that always advances, checkout prefill. */
(function(){
'use strict';if(window.__p360Central)return;window.__p360Central=true;
var BACKEND='https://script.google.com/macros/s/AKfycbzsC1xhC5lMAhKcTNyvD0AHe1l-CbRQMLtZogQrFJcvXBD1_5LYbS2WqtNfsCJTXKYG/exec';
window.__p360Backend=BACKEND;var LEAD='https://script.google.com/macros/s/AKfycbwYjFRXPYZ64jfLBR2D-pDuJYYMSC0d_YhKHvBSy13KC7Y102xoP9Go4_ib3ZXBU511/exec';
var SERVICES={'trial_99':{name:'LinkedIn Trial 99',price:99,gst:0},'profile-review':{name:'LinkedIn Profile Review',price:79,gst:0},'resume-starter':{name:'Starter Resume',price:999,gst:0},'resume-executive':{name:'Executive Resume',price:2499,gst:0},'linkedin-makeover':{name:'LinkedIn Makeover',price:8999,gst:18},'career-accelerator':{name:'Career Accelerator',price:24999,gst:0},'executive-authority':{name:'360 Executive Authority',price:15000,suffix:'/month',gst:0}};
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
   a.innerHTML='<img src="/logo-offwhite.png" alt="Prevoxa360" style="width:44px;height:44px;object-fit:contain;mix-blend-mode:screen;flex-shrink:0;"><span style="font-size:1.35rem;font-weight:800;letter-spacing:-.02em;color:#fff;white-space:nowrap;">Prevoxa<span style="color:#f5c542;">360</span></span>';
   return;}}}
var overlay,form,errBox,current='profile-review',discount=0;
function summaryHTML(key){var s=SERVICES[key],gst=Math.round((total(s)-s.price)*100)/100;
 var h='<div style="font-weight:800;margin-bottom:8px;">Order Summary</div><div style="display:flex;justify-content:space-between;gap:16px;"><span>'+s.name+'</span><strong>'+money(s.price)+(s.suffix||'')+'</strong></div>';
 if(s.gst)h+='<div style="display:flex;justify-content:space-between;gap:16px;"><span>GST ('+s.gst+'%)</span><strong>'+money(gst)+'</strong></div>';
 if(discount>0)h+='<div style="display:flex;justify-content:space-between;gap:16px;color:#4ade80;"><span>Coupon discount</span><strong>-'+money(discount)+'</strong></div>';
 h+='<div style="display:flex;justify-content:space-between;gap:16px;border-top:1px solid rgba(255,255,255,.18);margin-top:8px;padding-top:8px;"><span>Total payable</span><strong>'+money(Math.max(0,total(s)-discount))+(s.suffix||'')+'</strong></div>';return h;}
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
 overlay.classList.add('open');document.body.style.overflow='hidden';if(new URLSearchParams(location.search).get('offer')==='audit5999'&&current==='linkedin-makeover'){overlay.querySelector('#p360Coupon').value='AUDIT5999';errBox.style.color='#4ade80';errBox.textContent='Coupon AUDIT5999 auto-applied: Get it at ₹5,999 including GST.';applyCoupon();}var f=overlay.querySelector('#p360Name');if(f)f.focus();}
function closePopup(){if(overlay)overlay.classList.remove('open');document.body.style.overflow='';}
window.Prevoxa360OpenCheckout=openPopup;
function applyCoupon(){var code=overlay.querySelector('#p360Coupon').value.trim().toUpperCase();
 if(!code){errBox.textContent='Enter a coupon code first.';return;}errBox.textContent='Checking coupon...';
 fetch(BACKEND,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'validateCoupon',coupon:code,couponCode:code,service:current,productId:({'linkedin-makeover':'linkedin_makeover','profile-review':'profile_review','resume-starter':'resume_starter','resume-executive':'resume_executive','career-accelerator':'job_ready','executive-authority':'linkedin_management'}[current]||current),amount:total(SERVICES[current])})})
 .then(function(r){return r.json();}).then(function(d){var amt=Number(d&&((d.breakup&&d.breakup.discountAmount)||d.discount||d.discountAmount||d.amount))||0;
  if(d&&(d.status==='ok'||d.valid||d.ok||d.success)&&amt>0){discount=amt;errBox.style.color='#4ade80';errBox.textContent='Coupon applied.';}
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
 setTimeout(function(){window.__p360DirectPay(q);},350);}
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
 var m=own.match(/service=([a-z-]+)/i);if(m&&SERVICES[m[1]])return m[1];var ps=pageService();if(ps&&!/resume/.test(location.pathname))return ps;
 var k=fromText(own);if(k)return k;var node=el;
 for(var i=0;i<6&&node&&node!==document.body;i++){var txt=(node.textContent||'').replace(/\s+/g,' ');
  if(txt.length<1400){k=fromText(txt);if(k)return k;}node=node.parentElement;}
 return pageService();}
function isServiceCTA(el){if(!el||!el.getAttribute||el.closest('#p360ServicePopup'))return false;if(/\/checkout/.test(location.pathname)||el.id==='pv-pay')return false;
 var href=el.getAttribute('href')||'',oc=el.getAttribute('onclick')||'',txt=(el.textContent||'').replace(/\s+/g,' ').trim().toLowerCase();
 if(el.closest('header,nav,footer')&&!/book|get|enrol|start|claim/.test(txt))return false;
 if(el.hasAttribute('data-service')||el.hasAttribute('data-checkout')||el.hasAttribute('data-review-service'))return true;
 if(/checkout\/?\?service=/.test(href))return true;
 if(/openModal|openAuditModal|openOrderModal|openBooking|openEnroll|openCheckout|showModal|profile_review/i.test(oc))return true;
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
 if(pay){var fix=function(){if(/securely/i.test(pay.textContent))pay.textContent=pay.textContent.replace(/^Pay/i,'Pay Now').replace(/\s*Securely/i,'');};fix();new MutationObserver(fix).observe(pay,{childList:true,characterData:true,subtree:true});}
 if(q.get('coupon'))setTimeout(function(){var b=document.getElementById('pv-apply-coupon');if(b)b.click();},900);}
ready(function(){[['icon','/favicon.svg','image/svg+xml'],['icon','/logo-offwhite.png','image/png'],['apple-touch-icon','/logo-offwhite.png',''],['manifest','/site.webmanifest','']].forEach(function(x){if(!document.querySelector('link[rel="'+x[0]+'"][href="'+x[1]+'"]')){var l=document.createElement('link');l.rel=x[0];l.href=x[1];if(x[2])l.type=x[2];document.head.appendChild(l);}});fixHeader();enhanceReviewForm();enhanceCheckout();setTimeout(fixHeader,600);setTimeout(enhanceReviewForm,600);});
})();

/* Mobile header: logo + Prevoxa360 left, hamburger right; menu with Services submenu. */
(function(){
'use strict';
function init(){
 var header=document.querySelector('header,nav,.glass-nav,.site-header,.navbar,.topbar');
 if(!header||header.dataset.p360Mobile)return;header.dataset.p360Mobile='1';header.classList.add('p360-header');
 var brand=header.querySelector('a[data-p360-logo]');
 if(!brand){var links=header.querySelectorAll('a');for(var i=0;i<links.length;i++){if(/prevoxa\s*360/i.test(links[i].textContent||'')||links[i].querySelector('img')){brand=links[i];break;}}}
 if(brand)brand.classList.add('p360-brand');
 var burger=header.querySelector('button[aria-label*=menu i],[class*=hamburger],[class*=menu-toggle],[class*=nav-toggle],button[id*=menu i]');
 if(!burger){var btns=header.querySelectorAll('button');for(var j=0;j<btns.length;j++){if(/^[\u2630\u2261\s]*$/.test(btns[j].textContent||'')){burger=btns[j];break;}}}
 var created=false;
 if(!burger){burger=document.createElement('button');burger.type='button';burger.textContent='\u2630';created=true;}
 burger.classList.add('p360-burger');if(created)burger.classList.add('p360-burger-created');
 burger.setAttribute('aria-label','Open menu');burger.setAttribute('aria-expanded','false');
 header.appendChild(burger);var sib=header.nextElementSibling;if(sib&&sib.querySelector&&sib.querySelector('details'))sib.classList.add('p360-old-mobile-bar');
 var st=document.createElement('style');
 st.textContent='@media(min-width:821px){.p360-burger-created{display:none!important}#p360MobileMenu{display:none!important}}'
 +'@media(max-width:820px){.p360-old-mobile-bar{display:none!important}.p360-header>div{flex:1!important;min-width:0}.p360-header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important}.p360-header a:not(.p360-brand),.p360-header button:not(.p360-burger),.p360-header nav,.p360-header ul{display:none!important}.p360-brand{display:inline-flex!important;align-items:center!important;gap:10px!important;margin-right:auto!important}.p360-brand img{width:42px!important;height:42px!important}.p360-brand span{font-size:1.15rem!important}.p360-burger{display:inline-flex!important;align-items:center;justify-content:center;width:46px;height:46px;margin-left:auto;background:transparent;border:1px solid rgba(255,255,255,.35);border-radius:10px;color:#fff;font-size:26px;line-height:1;cursor:pointer;flex-shrink:0}}'
 +'#p360MobileMenu{position:fixed;top:76px;left:14px;right:14px;z-index:99998;display:none;background:#0b1f3a;color:#eaf1fb;border:1px solid #294a73;border-radius:16px;padding:10px;box-shadow:0 20px 50px rgba(0,0,0,.45);font-family:Arial,sans-serif}#p360MobileMenu.open{display:block}#p360MobileMenu a,#p360MobileMenu>button{display:flex;justify-content:space-between;align-items:center;width:100%;box-sizing:border-box;padding:14px 16px;color:#eaf1fb;text-decoration:none;font-size:17px;font-weight:700;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.1);cursor:pointer;text-align:left}#p360MobileMenu .p360-sub{display:none;padding-left:16px}#p360MobileMenu .p360-sub.open{display:block}#p360MobileMenu .p360-sub a{font-size:16px;font-weight:600;color:#cbd8ea}';
 document.head.appendChild(st);
 var menu=document.createElement('div');menu.id='p360MobileMenu';menu.setAttribute('aria-label','Mobile menu');
 menu.innerHTML='<a href="/about/">About Us</a><button type="button" id="p360ServicesBtn" aria-expanded="false">Services <span>\u25BE</span></button><div class="p360-sub" id="p360ServicesSub"><a href="/linkedin-profile-review/">Profile Review</a><a href="/linkedin-profile-makeover/">LinkedIn Makeover</a><a href="/resume-writing/">Resume Writing</a><a href="/job-ready/">Career Accelerator</a><a href="/linkedin-management/">360 Executive Authority</a></div><a href="/blog/">Blog</a><a href="/contact/">Contact</a><a href="/client-login/">Client Login</a>';
 document.body.appendChild(menu);
 burger.addEventListener('click',function(e){
  if(window.innerWidth>820)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  var open=menu.classList.toggle('open');burger.setAttribute('aria-expanded',open?'true':'false');
 },true);
 menu.querySelector('#p360ServicesBtn').addEventListener('click',function(){
  var sub=menu.querySelector('#p360ServicesSub');var open=sub.classList.toggle('open');
  this.setAttribute('aria-expanded',open?'true':'false');});
 document.addEventListener('click',function(e){if(menu.classList.contains('open')&&!menu.contains(e.target)&&e.target!==burger)menu.classList.remove('open');});
}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
setTimeout(init,700);
})();

/* Review gate modal: add Email, Coupon Code with Apply, Pay Now and order summary below it. */
(function(){function init(){document.querySelectorAll('form').forEach(function(f){
 if(f.dataset.p360Gate||f.id==='p360Form')return;
 var hasDesignation=false,hasEmail=false;
 f.querySelectorAll('input').forEach(function(i){var s=((i.id||'')+' '+(i.name||'')+' '+(i.placeholder||'')).toLowerCase();if(/designation/.test(s))hasDesignation=true;if(/email/.test(s)||i.type==='email')hasEmail=true;});
 if(!hasDesignation)return;f.dataset.p360Gate='1';
 var btn=f.querySelector('button[type=submit],button');if(!btn)return;
 var wrap=document.createElement('div');
 wrap.innerHTML=(hasEmail?'':'<label style="display:block;font-weight:700;margin:14px 0 6px;">Email</label><input name="email" type="email" placeholder="Your email address" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;">')+'<label style="display:block;font-weight:700;margin:14px 0 6px;">Coupon Code</label><div style="display:flex;gap:10px;"><input name="coupon" placeholder="Enter coupon code" style="flex:1;padding:12px;border-radius:10px;"><button type="button" class="p360-gate-apply" style="padding:0 18px;border-radius:10px;font-weight:800;cursor:pointer;">Apply</button></div><div class="p360-form-err" style="color:#fca5a5;min-height:20px;margin-top:8px;font-size:14px;"></div>';
 f.insertBefore(wrap,btn);
 wrap.querySelector('.p360-gate-apply').addEventListener('click',function(){var c=wrap.querySelector('[name=coupon]').value.trim();f.querySelector('.p360-form-err').textContent=c?'Coupon will be verified at checkout.':'Enter a coupon code first.';});
 btn.textContent='Pay Now';
 var sum=document.createElement('div');sum.style.cssText='margin-top:16px;text-align:left;line-height:1.7;';
 sum.innerHTML='<div style="font-weight:800;">Order Summary</div><div style="display:flex;justify-content:space-between;"><span>LinkedIn Profile Review</span><strong>\u20B979</strong></div><div style="display:flex;justify-content:space-between;border-top:1px solid rgba(255,255,255,.18);margin-top:6px;padding-top:6px;"><span>Total payable</span><strong>\u20B979</strong></div>';
 btn.parentNode.insertBefore(sum,btn.nextSibling);
});}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,700);})();

/* Brand always left; existing coupon enrol forms become Pay Now with summary below. */
(function(){function init(){
 var st=document.createElement('style');st.textContent='.p360-brand{order:-1!important;margin-right:auto!important}';document.head.appendChild(st);
 var info=/linkedin-management/.test(location.pathname)?['360 Executive Authority','\u20B915,000/month']:/job-ready/.test(location.pathname)?['Career Accelerator','\u20B924,999']:/linkedin-profile-makeover/.test(location.pathname)?['LinkedIn Makeover','\u20B910,618.82']:/resume/.test(location.pathname)?['Starter Resume','\u20B91,178.82']:null;
 if(!info)return;
 document.querySelectorAll('form').forEach(function(f){
  if(f.dataset.p360CouponForm||f.id==='p360Form')return;
  var hasCoupon=false;f.querySelectorAll('input').forEach(function(i){if(/coupon/i.test((i.id||'')+' '+(i.name||'')+' '+(i.placeholder||'')))hasCoupon=true;});
  if(!hasCoupon)return;f.dataset.p360CouponForm='1';
  var btns=f.querySelectorAll('button');var btn=null;
  btns.forEach(function(b){if(/whatsapp|enroll|enrol|book|order|get/i.test(b.textContent||''))btn=b;});
  if(!btn)btn=f.querySelector('button[type=submit]');if(!btn)return;
  if(!f.querySelector('.p360-form-err')){var err=document.createElement('div');err.className='p360-form-err';err.style.cssText='color:#fca5a5;min-height:20px;margin-top:8px;font-size:14px;';f.insertBefore(err,btn);}
  btn.textContent='Pay Now';
  var sum=document.createElement('div');sum.style.cssText='margin-top:16px;text-align:left;line-height:1.7;';
  sum.innerHTML='<div style="font-weight:800;">Order Summary</div><div style="display:flex;justify-content:space-between;"><span>'+info[0]+'</span><strong>'+info[1]+'</strong></div><div style="display:flex;justify-content:space-between;border-top:1px solid rgba(255,255,255,.18);margin-top:6px;padding-top:6px;"><span>Total payable</span><strong>'+info[1]+'</strong></div>';
  btn.parentNode.insertBefore(sum,btn.nextSibling);
 });
}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,700);})();

(function(){function init(){if(!/linkedin-management/.test(location.pathname))return;var header=document.querySelector('header,nav');var brand=header&&header.querySelector('a[data-p360-logo],a.p360-brand');if(!header||!brand)return;header.style.cssText+=';display:flex;align-items:center;gap:16px;padding-left:24px;padding-right:24px;';header.prepend(brand);brand.style.cssText+=';margin-right:auto;flex-shrink:0;';}if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,800);})();

/* Review gate modal is a div, not a form: enhance and advance it. */
(function(){function init(){
 if(/checkout/.test(location.pathname))return;document.querySelectorAll('input').forEach(function(inp){
  var s=((inp.id||'')+' '+(inp.name||'')+' '+(inp.placeholder||'')).toLowerCase();
  if(!/designation/.test(s))return;
  var box=inp;for(var i=0;i<6&&box;i++){if(box.querySelector&&box.querySelector('button'))break;box=box.parentElement;}
  if(!box||box.dataset.p360GateDiv)return;box.dataset.p360GateDiv='1';
  var btn=null;box.querySelectorAll('button').forEach(function(b){if(/submit|pay/i.test(b.textContent||''))btn=b;});
  if(!btn)return;
  var wrap=document.createElement('div');
  wrap.innerHTML='<label style="display:block;font-weight:700;margin:14px 0 6px;">Email</label><input name="email" type="email" placeholder="Your email address" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:10px;"><label style="display:block;font-weight:700;margin:14px 0 6px;">Coupon Code</label><div style="display:flex;gap:10px;"><input name="coupon" placeholder="Enter coupon code" style="flex:1;padding:12px;border:1px solid #cbd5e1;border-radius:10px;"><button type="button" class="p360-gate-apply" style="padding:0 18px;border-radius:10px;font-weight:800;cursor:pointer;">Apply</button></div><div class="p360-gate-err" style="color:#dc2626;min-height:20px;margin-top:8px;font-size:14px;"></div>';
  btn.parentNode.insertBefore(wrap,btn);
  wrap.querySelector('.p360-gate-apply').addEventListener('click',function(){var c=wrap.querySelector('[name=coupon]').value.trim();box.querySelector('.p360-gate-err').textContent=c?'Coupon will be verified at checkout.':'Enter a coupon code first.';});
  btn.textContent='Pay Now';btn.removeAttribute('onclick');
  var sum=document.createElement('div');sum.style.cssText='margin-top:16px;text-align:left;line-height:1.7;color:#0f172a;';
  sum.innerHTML='<div style="font-weight:800;">Order Summary</div><div style="display:flex;justify-content:space-between;"><span>LinkedIn Profile Review</span><strong>\u20B979</strong></div><div style="display:flex;justify-content:space-between;border-top:1px solid #e2e8f0;margin-top:6px;padding-top:6px;"><span>Total payable</span><strong>\u20B979</strong></div>';
  btn.parentNode.insertBefore(sum,btn.nextSibling);
  btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   function val(re){var v='';box.querySelectorAll('input').forEach(function(i){var t=((i.id||'')+' '+(i.name||'')+' '+(i.placeholder||'')+' '+i.type).toLowerCase();if(re.test(t))v=i.value;});return v.trim();}
   var name=val(/name/),contact=val(/contact|mobile|phone|number|tel/).replace(/\D/g,'').replace(/^91(?=\d{10}$)/,''),email=val(/email/),des=val(/designation/),coupon=val(/coupon/).toUpperCase();
   var err=box.querySelector('.p360-gate-err');
   if(name.length<2){err.textContent='Please enter your name.';return;}
   if(!/^[6-9]\d{9}$/.test(contact)){err.textContent='Please enter a valid 10-digit contact number.';return;}
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent='Please enter a valid email address.';return;}
   btn.disabled=true;btn.textContent='Please wait...';
   try{fetch('https://script.google.com/macros/s/AKfycbwYjFRXPYZ64jfLBR2D-pDuJYYMSC0d_YhKHvBSy13KC7Y102xoP9Go4_ib3ZXBU511/exec',{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'profile_review_lead',service:'LinkedIn Profile Review',name:name,contact:contact,number:contact,email:email,designation:des,coupon:coupon,source:location.href})}).catch(function(){});}catch(x){}
   var q=new URLSearchParams({service:'profile-review',name:name,mobile:contact,contact:contact,email:email,designation:des});if(coupon)q.set('coupon',coupon);
   setTimeout(function(){window.__p360DirectPay(q);},350);
  },true);
 });
}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,700);})();

/* Cleanup: gate enhancer must not duplicate checkout fields or hijack Razorpay Pay Now; Management brand visible left. */
(function(){function init(){
if(/\/checkout\//.test(location.pathname)){document.querySelectorAll('.p360-gate-err').forEach(function(e){var w=e.parentNode;if(w&&w.querySelector('[name=coupon]'))w.remove();});var pay=document.querySelector('#pv-pay');if(pay){var n=pay.nextElementSibling;if(n&&/Order Summary/.test(n.textContent||''))n.remove();}}
var brand=document.querySelector('a[data-p360-logo],a.p360-brand');var header=document.querySelector('header,nav');if(brand&&header&&!/linkedin-profile-makeover/.test(location.pathname)){brand.style.visibility='visible';brand.style.opacity='1';brand.style.transform='none';brand.style.position='relative';brand.style.zIndex='10';if(/linkedin-management/.test(location.pathname)){header.style.display='flex';header.style.alignItems='center';header.style.justifyContent='flex-start';header.insertBefore(brand,header.firstChild);brand.style.marginRight='auto';}}
}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,900);setTimeout(init,1800);})();

/* Job-Ready visible text -> Career Accelerator; recommended card + button link /job-ready/ */
(function(){function init(){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){if(/Job-Ready|Job Ready/.test(n.nodeValue)&&!/SCRIPT|STYLE/.test(n.parentNode.nodeName))n.nodeValue=n.nodeValue.replace(/Start Job-Ready Enquiry/g,'Start Career Accelerator Enquiry').replace(/Enquire Job-Ready/g,'Enquire Career Accelerator').replace(/Job-Ready Program/g,'Career Accelerator').replace(/Job Ready Program/g,'Career Accelerator').replace(/Job-Ready/g,'Career Accelerator').replace(/Job Ready/g,'Career Accelerator');}
document.querySelectorAll('a,button').forEach(function(el){var t=(el.textContent||'').trim();if(/Start Career Accelerator Enquiry|Enquire Career Accelerator/.test(t)&&!el.dataset.p360CaBtn){el.dataset.p360CaBtn='1';if(el.tagName==='A')el.setAttribute('href','/job-ready/');el.removeAttribute('onclick');el.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();location.href='/job-ready/';},true);var card=el;for(var i=0;i<6&&card;i++){card=card.parentElement;if(card&&/Recommended|Career Accelerator/.test(card.textContent||'')&&(card.textContent||'').length<1500){card.style.cursor='pointer';if(!card.dataset.p360Ca){card.dataset.p360Ca='1';card.addEventListener('click',function(e){if(e.target.closest('input,select,textarea'))return;location.href='/job-ready/';});}break;}}}});}
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,800);setTimeout(init,1800);new MutationObserver(function(){init();}).observe(document.body,{childList:true,subtree:true});})();

/* Start Career Accelerator Enquiry -> /job-ready/ (before gateway interceptor); Management brand visible */
window.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('a,button');if(el&&/Start Career Accelerator Enquiry|Start Job-Ready Enquiry/.test(el.textContent||'')){e.preventDefault();e.stopPropagation();location.href='/job-ready/';}},true);
(function(){function init(){if(!/linkedin-management/.test(location.pathname))return;var b=document.querySelector('a[data-p360-logo]');if(!b)return;b.style.cssText+=';display:inline-flex!important;visibility:visible!important;opacity:1!important;position:absolute!important;top:10px;left:16px;z-index:9999;';if(b.parentNode!==document.body)document.body.appendChild(b);}if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,900);setTimeout(init,1800);})();

/* Gate/enrol Pay Now advances to checkout with entered details (before popup interceptor) */
window.addEventListener('click',function(e){var btn=e.target.closest&&e.target.closest('button,input[type=submit]');if(!btn||!/^Pay Now/.test((btn.textContent||btn.value||'').trim()))return;if(btn.closest('#p360ServicePopup')||btn.id==='pv-pay')return;var box=btn.closest('form')||btn.parentElement;for(var i=0;i<5&&box&&!box.querySelector('input[name=coupon],.p360-gate-err');i++)box=box.parentElement;if(!box)return;function val(sel){var x=box.querySelector(sel);return x?x.value.trim():'';}var name=val('input[name=name],input[name=fullName],input[id*=name i],input[placeholder*=Name i]');var contact=val('input[name=contact],input[name=mobile],input[name=phone],input[type=tel],input[placeholder*=Contact i],input[placeholder*=Mobile i],input[placeholder*=Number i]');var email=val('input[name=email],input[type=email]');var coupon=val('input[name=coupon]');var desig=val('input[name=designation],input[placeholder*=Designation i]');if(!name||!/^[6-9]\d{9}$/.test(contact.replace(/\D/g,'').slice(-10))||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return;e.preventDefault();e.stopPropagation();var p=location.pathname;var svc=/linkedin-profile-review/.test(p)?'profile-review':/linkedin-management/.test(p)?'executive-authority':/job-ready/.test(p)?'career-accelerator':/linkedin-profile-makeover/.test(p)?'linkedin-makeover':/resume/.test(p)?'resume-starter':'profile-review';var q=new URLSearchParams({service:svc,name:name,mobile:contact,contact:contact,email:email});if(coupon)q.set('coupon',coupon);if(desig)q.set('designation',desig);window.__p360DirectPay(q);},true);

/* Direct Razorpay: popup Pay Now opens gateway, no intermediate checkout page (all services) */
window.__p360DirectPay=function(q){var svc=q.get('service')||'profile-review';var map={'trial_99':'trial_99','profile-review':'profile_review','resume-starter':'resume_starter','resume-executive':'resume_executive','linkedin-makeover':'linkedin_makeover','career-accelerator':'job_ready','executive-authority':'linkedin_management'};var names={'trial_99':'LinkedIn Trial 99','profile-review':'LinkedIn Profile Review','resume-starter':'Starter Resume','resume-executive':'Executive Resume','linkedin-makeover':'LinkedIn Makeover','career-accelerator':'Career Accelerator','executive-authority':'360 Executive Authority'};var BACKEND=window.__p360Backend;var cust={name:q.get('name')||'',email:q.get('email')||'',contact:q.get('contact')||q.get('mobile')||''};var payload={action:'createPaymentOrder',service:svc,productId:map[svc]||svc,couponCode:q.get('coupon')||'',customer:cust,name:cust.name,email:cust.email,contact:cust.contact,mobile:cust.contact,designation:q.get('designation')||((document.getElementById('p360Designation')||{}).value||''),source:location.href};var btns=[].slice.call(document.querySelectorAll('button')).filter(function(b){return /^Pay Now|Please wait/.test((b.textContent||'').trim());});btns.forEach(function(b){if(/Pay Now/.test(b.textContent))b.dataset.p360Txt=b.textContent;if(!b.dataset.p360Txt)b.dataset.p360Txt='Pay Now';b.disabled=true;b.textContent='Opening secure payment...';});function restore(){btns.forEach(function(b){b.disabled=false;if(b.dataset.p360Txt)b.textContent=b.dataset.p360Txt;});}function post(body){return fetch(BACKEND,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){return r.json();});}function openRzp(order){if(!window.Razorpay){var s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=function(){openRzp(order);};s.onerror=function(){restore();alert('Razorpay could not load. Please check your connection and try again.');};document.head.appendChild(s);return;}var rzp=new Razorpay({key:order.keyId,amount:order.amountPaise||order.amount,currency:order.currency||'INR',name:'Prevoxa360',description:names[svc]||'Prevoxa360 Service',order_id:order.orderId,prefill:cust,theme:{color:'#0b1220'},modal:{ondismiss:function(){restore();}},handler:function(resp){post({action:'verifyPayment',razorpay_order_id:resp.razorpay_order_id,razorpay_payment_id:resp.razorpay_payment_id,razorpay_signature:resp.razorpay_signature,service:svc,productId:map[svc]||svc,customer:cust,couponCode:payload.couponCode}).then(function(){location.href='/thank-you/?service='+encodeURIComponent(svc);}).catch(function(){location.href='/thank-you/?service='+encodeURIComponent(svc);});}});rzp.on('payment.failed',function(r){restore();alert((r&&r.error&&r.error.description)||'Payment failed. Please try again.');});rzp.open();}function create(){post(payload).then(function(d){if(!d||d.status!=='ok'||!d.orderId)throw new Error((d&&(d.message||d.error))||'Could not create payment order. Please try again.');openRzp(d);}).catch(function(e){restore();var eb=document.getElementById('p360Err');if(eb){eb.style.color='#f87171';eb.textContent=e.message||'Payment could not start. Please try again.';}else{alert(e.message||'Payment could not start. Please try again.');}});}create();};

/* Profile Review popup: Name, Number, Designation, Email, Coupon, Pay Now */
(function(){function tick(){var ov=document.getElementById('p360ServicePopup');if(!ov)return;var title=(ov.querySelector('#p360Title')||{}).textContent||'';var wrap=document.getElementById('p360DesignationWrap');if(/Profile Review/i.test(title)){if(!wrap){var contact=ov.querySelector('#p360Contact');if(!contact)return;wrap=document.createElement('div');wrap.id='p360DesignationWrap';wrap.innerHTML='<label for="p360Designation" style="display:block;font-weight:700;margin:14px 0 6px;">Designation</label><input id="p360Designation" name="designation" type="text" placeholder="Your designation" style="width:100%;box-sizing:border-box;padding:13px 15px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;">';var email=ov.querySelector('#p360Email');var anchor=email;while(anchor&&anchor.tagName!=='LABEL')anchor=anchor.previousElementSibling;anchor=anchor||email||contact;anchor.parentNode.insertBefore(wrap,anchor);}wrap.style.display='';}else if(wrap){wrap.style.display='none';}}setInterval(tick,300);})();

/* Profile Review landing form: add Designation between Number and Email */
(function(){function tick(){var n=document.getElementById('q-name');if(!n||document.getElementById('p360Designation'))return;var c=document.getElementById('q-contact')||document.getElementById('q-mobile');if(!c)return;var wrap=document.createElement('div');wrap.innerHTML='<label style="display:block;font-weight:700;margin:14px 0 6px;">Designation</label><input id="p360Designation" name="designation" type="text" placeholder="Your designation" style="width:100%;padding:13px 15px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:inherit;">';var anchor=c.closest('div')||c;anchor.parentNode.insertBefore(wrap,anchor.nextSibling);}setInterval(tick,400);})();

/* Audit Book Makeover opens payment popup directly; Profile Review inline form: hide duplicate Email/Coupon */
window.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('a,button');if(!b)return;if(/^Book Makeover$/.test((b.textContent||'').trim())){e.preventDefault();e.stopImmediatePropagation();var c=[].slice.call(document.querySelectorAll('a,button')).filter(function(x){return /Book Complete Makeover/.test(x.textContent||'');})[0];if(c)c.click();}},true);
(function(){function tick(){if(!/linkedin-profile-review/.test(location.pathname))return;var n=document.getElementById('q-name');if(!n)return;var f=n.closest('form');if(!f)return;if(!f.querySelector('[data-p360-desig]')&&!/designation/i.test(f.textContent||'')){var d=document.createElement('div');d.setAttribute('data-p360-desig','1');d.innerHTML='<label style="display:block;font-weight:600;margin:10px 0 4px">Designation</label><input id="p360Designation" placeholder="Your designation" style="width:100%;padding:12px;border:1px solid #d1d5db;border-radius:10px;box-sizing:border-box">';var c=f.querySelectorAll('input')[1];if(c)c.insertAdjacentElement('afterend',d);}var em=f.querySelectorAll('input[type=email]');var cp=[].slice.call(f.querySelectorAll('input')).filter(function(i){return /coupon/i.test(i.placeholder||'');});function hide(i){if(!i||i.dataset.p360Dup)return;i.dataset.p360Dup='1';var w=i.closest('label')||i.parentElement;if(w&&w!==f&&w.querySelectorAll('input').length===1)w.style.display='none';else{i.style.display='none';var p=i.previousElementSibling;if(p&&/EMAIL|COUPON/i.test(p.textContent||''))p.style.display='none';}}if(em.length>1)hide(em[em.length-1]);if(cp.length>1)hide(cp[cp.length-1]);}setInterval(tick,600);tick();})();


/* SEO phase 3: descriptive internal links in footer + www canonical if missing. Payment flow unchanged. */
(function(){function init(){var p=location.pathname;if(/\/(dashboard|admin|checkout|client-login|thank-you|homepage-preview|makeover-preview|resume-preview)\//.test(p))return;if(!document.querySelector('link[rel="canonical"]')){var c=document.createElement('link');c.rel='canonical';c.href='https://www.prevoxa360.com'+(p.endsWith('/')?p:p+'/');document.head.appendChild(c);}if(document.querySelector('a[href="/ats-resume-writing-india/"]')&&document.querySelector('.p360-seo-links'))return;var f=document.querySelector('footer');if(!f||f.querySelector('.p360-seo-links'))return;var d=document.createElement('nav');d.className='p360-seo-links';d.setAttribute('aria-label','Services and insights');d.style.cssText='max-width:1120px;margin:24px auto 0;padding:20px 22px 4px;border-top:1px solid rgba(255,255,255,.16);display:flex;flex-wrap:wrap;gap:10px 22px;font-size:14px;line-height:1.5';var links=[['/linkedin-profile-review/','LinkedIn profile review'],['/ats-resume-writing-india/','ATS resume writing in India'],['/resume-writing/','Resume writing service'],['/linkedin-profile-makeover/','LinkedIn profile makeover'],['/linkedin-makeover-for-executives/','LinkedIn makeover for executives'],['/naukri-profile-optimization/','Naukri profile optimisation'],['/job-ready/','Career Accelerator programme'],['/linkedin-management/','360 Executive Authority'],['/linkedin-management-for-founders/','LinkedIn management for founders'],['/insights/linkedin-headline-examples-india/','LinkedIn headline examples for India'],['/insights/ats-resume-format-india/','ATS resume format guide for India'],['/pricing/','Prevoxa360 pricing']];links.forEach(function(l){var a=document.createElement('a');a.href=l[0];a.textContent=l[1];a.style.cssText='color:inherit;text-decoration:none';d.appendChild(a);});f.appendChild(d);}if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,900);})();
