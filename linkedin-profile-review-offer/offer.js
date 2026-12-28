(function(){
var LEAD='https://script.google.com/macros/s/AKfycbxC1pZM_ITJs_5eSPaulYTcr_U_qa_4hDno5vWWnJ-E3juDm3LZysKtw_pfN7LHe20e/exec';
var PAY='https://script.google.com/macros/s/AKfycbzsC1xhC5lMAhKcTNyvD0AHe1l-CbRQMLtZogQrFJcvXBD1_5LYbS2WqtNfsCJTXKYG/exec';
var pn=document.querySelector('.preview-note');if(pn){pn.style.display='none';}var rf=document.getElementById('review-form');if(rf){rf.setAttribute('novalidate','novalidate');}
function el(id){return document.getElementById(id);}
function showErr(id,msg){var e=el('err-'+id);var f=el(id);if(e){e.textContent=msg;e.classList.add('show');e.style.display='block';}if(f){f.classList.add('invalid');}}
function clearErr(id){var e=el('err-'+id);var f=el(id);if(e){e.textContent='';e.classList.remove('show');e.style.display='none';}if(f){f.classList.remove('invalid');}}
function fakeMobile(m){if(!/^[6-9][0-9]{9}$/.test(m)){return true;}if(/^([0-9])\1{9}$/.test(m)){return true;}if(/^([0-9]{2})\1{4}$/.test(m)){return true;}if(/^([0-9]{5})\1$/.test(m)){return true;}var asc=true,desc=true;for(var i=1;i<10;i++){var d=+m[i]-(+m[i-1]);if(d!==1&&!(m[i-1]==='9'&&m[i]==='0')){asc=false;}if(d!==-1&&!(m[i-1]==='0'&&m[i]==='9')){desc=false;}}if(asc||desc){return true;}var counts={};for(var j=0;j<10;j++){counts[m[j]]=(counts[m[j]]||0)+1;if(counts[m[j]]>=8){return true;}}return false;}
var mob=el('mobile');if(mob){mob.addEventListener('input',function(){mob.value=mob.value.replace(/[^0-9]/g,'').slice(0,10);clearErr('mobile');});}
function loadRazorpay(){return new Promise(function(resolve,reject){if(window.Razorpay){resolve();return;}var s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=function(){window.Razorpay?resolve():reject(new Error('Razorpay unavailable'));};s.onerror=function(){reject(new Error('Razorpay script failed to load'));};document.head.appendChild(s);});}
function postPay(data){return fetch(PAY,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(data)}).then(function(r){return r.text();}).then(function(t){try{return JSON.parse(t);}catch(e){throw new Error('Unexpected payment response');}});}
document.addEventListener('submit',function(ev){var form=ev.target;if(!form||form.id!=='review-form'){return;}ev.preventDefault();ev.stopPropagation();ev.stopImmediatePropagation();
var mobile=(el('mobile').value||'').replace(/[^0-9]/g,'');if(mobile.length===12&&mobile.indexOf('91')===0){mobile=mobile.slice(2);}
var name=(el('name').value||'').trim();var email=(el('email').value||'').trim();var linkedin=(el('linkedin').value||'').trim();
clearErr('mobile');clearErr('name');clearErr('email');clearErr('linkedin');var ok=true;
if(fakeMobile(mobile)){showErr('mobile','Please enter a valid 10 digit WhatsApp number starting with 6, 7, 8 or 9. Repeated or sequential numbers are not accepted.');ok=false;}
if(name.length<2){showErr('name','Please enter your full name.');ok=false;}
if(email.indexOf('@')<1||email.indexOf('.')<0){showErr('email','Please enter a valid email address.');ok=false;}
if(linkedin.toLowerCase().indexOf('linkedin.com/in/')<0){showErr('linkedin','Please enter your LinkedIn profile link, for example linkedin.com/in/your-profile.');ok=false;}
if(!ok){return;}
if(linkedin.indexOf('http')!==0){linkedin='https://'+linkedin;}
var btn=form.querySelector('button');var oldBtn=btn?btn.innerHTML:'';if(btn){btn.disabled=true;btn.innerHTML='Saving your details...';}
function resetBtn(){if(btn){btn.disabled=false;btn.innerHTML=oldBtn;}}
var now=new Date().toISOString();
var payload={name:name,mobile:mobile,contact:mobile,phone:mobile,whatsapp:mobile,email:email,linkedin:linkedin,linkedinUrl:linkedin,linkedin_url:linkedin,url:linkedin,designation:linkedin,source:'linkedin-profile-review-offer',page:location.href,pageUrl:location.href,page_url:location.href,timestamp:now,time:now,service:'LinkedIn Profile Review',amount:79};
function openPay(){
loadRazorpay().then(function(){
return postPay({action:'createPaymentOrder',productId:'profile_review',couponCode:'',name:name,mobile:mobile,email:email,designation:'',linkedin:linkedin,source:'linkedin-profile-review-offer'});
}).then(function(order){
if(!order||order.ok===false||!order.keyId||!order.orderId){throw new Error((order&&order.error)||'Payment order could not be created');}
var rzp=new window.Razorpay({key:order.keyId,amount:order.amount,currency:order.currency||'INR',name:'Prevoxa360',description:'LinkedIn Profile Review',order_id:order.orderId,prefill:{name:name,email:email,contact:mobile},theme:{color:'#0b2a4a'},modal:{ondismiss:function(){resetBtn();}},handler:function(resp){postPay({action:'verifyPayment',razorpay_order_id:resp.razorpay_order_id,razorpay_payment_id:resp.razorpay_payment_id,razorpay_signature:resp.razorpay_signature}).then(function(v){if(v&&v.ok){window.location.href='/thank-you/';}else{resetBtn();alert('Payment verification failed. Please contact us.');}}).catch(function(){resetBtn();alert('Payment verification failed. Please contact us.');});}});
rzp.on('payment.failed',function(){resetBtn();alert('Payment failed. Please try again.');});
rzp.open();
}).catch(function(err){resetBtn();alert('Payment could not be started. Your details are saved. Please try again.');});
}
fetch(LEAD,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)}).then(function(){if(btn){btn.innerHTML='Opening secure payment...';}openPay();}).catch(function(){resetBtn();alert('Could not save your details. Please try again.');});
},true);
})();
