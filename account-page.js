/* Disabled in all builds until the backend, privacy notice and Turnstile are verified. No ARIA or analytics here. */
(() => {
 "use strict";
 const $=id=>document.getElementById(id);
 const SITE='https://laasiaabeauty.com',API='https://api.laasiaabeauty.com';
 // Return only to known boutique pages. Never redirect to an external URL.
 const pages=new Set(['/','/my-account.html','/my-orders.html','/beauty-points.html','/index.html','/ready-to-order.html','/cart.html','/checkout.html','/eye-colors.html','/eyelashes.html','/eyeliner.html','/blush.html','/freckles.html']);
 function boutiqueReturn(value){
  try{
   const url=new URL(value,SITE);
   if(url.origin!==SITE||url.username||url.password||!pages.has(url.pathname))return null;
   const query=new URLSearchParams();
   for(const key of ['rev','lang','currency']){
    const v=url.searchParams.get(key);
    if(v&&/^[a-zA-Z0-9_-]{1,40}$/.test(v))query.set(key,v);
   }
   const hash=/^#[a-zA-Z0-9_-]{1,100}$/.test(url.hash)?url.hash:'';
   return url.pathname+(query.size?'?'+query.toString():'')+hash;
  }catch{return null;}
 }
 const params=new URLSearchParams(location.search);
 const requested=params.get('next');
 const returnPath=(requested&&['/my-account.html','/my-orders.html','/beauty-points.html'].includes(requested)?requested:null)||boutiqueReturn(document.referrer)||'/index.html';
 const backLink=document.getElementById('back-boutique');
 if(backLink)backLink.href=returnPath;
 function returnToBoutique(){location.replace(returnPath);}
 const sitekey=document.querySelector('meta[name=lb-turnstile-sitekey]').content;
 if(location.origin!==SITE||document.querySelector('meta[name=lb-accounts]').content!=='enabled'||!sitekey)return;
 const hashParams=new URLSearchParams(location.hash.slice(1));
 let token=hashParams.get('verify'),setup=hashParams.get('setup')==='1';

 const goodToken=typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);
 if(!goodToken)token=null;
 let busy=false,widget=null,captchaToken=null,turnstileReady=false,registration=false;
 const setStatus=msg=>$('status').textContent=msg;
 const api=async(path,body)=>{
  const response=await fetch(API+'/account/'+path,{method:body===undefined?'GET':'POST',credentials:'include',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(20000)});
  const data=await response.json();if(!response.ok)throw Error(typeof data.error==='string'?data.error:'Account service unavailable');return data;
 };
 function resetCaptcha(target){
  if(widget!==null){window.turnstile.remove(widget);widget=null;}
  captchaToken=null;
  if(turnstileReady&&target)widget=window.turnstile.render('#captcha-'+target,{sitekey,action:'account_login',callback:v=>captchaToken=v,'expired-callback':()=>captchaToken=null,'error-callback':()=>{captchaToken=null;setStatus('Security check unavailable. Please try again later.');}});
 }
 function show(mode){
  $('auth').hidden=false;$('profile').hidden=true;
  $('login').hidden=mode!=='login';$('request').hidden=mode!=='request';$('verify').hidden=mode!=='verify';
  $('registration-details').hidden=!setup;
  $('auth-title').textContent=mode==='login'?'Sign in':mode==='request'?'Confirm your email':'Set your password';
  resetCaptcha(mode==='verify'?null:mode);
 }
 async function refresh(){
  const data=await api('me');if(!data.signedIn)return false;
  $('auth').hidden=true;$('profile').hidden=false;$('profile-email').textContent=data.email;resetCaptcha(null);
  const club=data.club;
  $('club-level').textContent=club?.level||'—';
  $('club-points').textContent=Number.isSafeInteger(club?.unexpiredEarnedPoints)?String(club.unexpiredEarnedPoints):'—';
  $('club-expiry').textContent=club?.nextPointsExpiry?'Next points expiry: '+new Date(club.nextPointsExpiry*1000).toLocaleDateString('en-GB',{timeZone:'UTC'}):'';
  const points=Number.isSafeInteger(club?.unexpiredEarnedPoints)?club.unexpiredEarnedPoints:0;
  const spent=Number.isSafeInteger(club?.qualifyingSpendCents)?club.qualifyingSpendCents:0;
  const euro=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(n/100);
  const target=club?.nextLevelCents;
  $('level-progress').value=target?Math.min(100,spent/target*100):100;
  $('level-progress-text').textContent=target?euro(spent)+' of '+euro(target)+' toward '+club.nextLevel:'Diamond level reached · '+euro(spent)+' in qualifying purchases';
  $('points-progress').value=points>=100?100:points;
  $('points-progress-text').textContent=points+' available points · '+Math.floor(points/100)+' reward(s) of €5';
  $('use-points').hidden=!(club?.redemptionActive&&points>=100);
  $('points-note').textContent=points>=100?'Select the points reward when reviewing an eligible shopping bag.':'Earn '+(100-points)+' more points for your first €5 reward.';

  const rows=$('orders');rows.replaceChildren();
  for(const order of data.orders||[]){
   const row=document.createElement('p');row.className='line';const a=document.createElement('span'),b=document.createElement('span');
   if(typeof order.id==='string'&&order.id.startsWith('lb16_req_')){
    a.textContent='Order request · '+order.id;
    b.textContent=(order.state==='paid'?'Paid':'Sent for review')+' · '+new Date(order.created_at*1000).toLocaleDateString('en-GB');
   }else{
    a.textContent=order.id+' · '+order.state;b.textContent=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(order.amount_cents/100);
   }
   row.append(a,b);rows.append(row);
  }
  if(!rows.childElementCount)rows.textContent='No orders or requests yet.';
  if(['#profile','#orders','#club-details','#access-details'].includes(location.hash)){
   const target=$(location.hash.slice(1));if(target)requestAnimationFrame(()=>target.scrollIntoView());
  }
  setStatus('Your account is signed in.');return true;
 }
 function guarded(fn){
  return async e=>{e.preventDefault();if(busy)return;busy=true;const form=e.currentTarget,buttons=[...form.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
   try{await fn();}catch(err){setStatus(err.message||'Account service unavailable.');}finally{busy=false;buttons.forEach(b=>b.disabled=false);if(widget!==null){captchaToken=null;window.turnstile.reset(widget);}}};
 }
 $('login').addEventListener('submit',guarded(async()=>{if(!captchaToken)throw Error('Complete the security check.');const password=$('password').value;$('password').value='';await api('login',{email:$('email').value,password,captcha:captchaToken});if(await refresh())returnToBoutique();}));
 $('request').addEventListener('submit',guarded(async()=>{if(!captchaToken)throw Error('Complete the security check.');await api('start',{email:$('request-email').value,consent:$('consent').checked,captcha:captchaToken,registration});setStatus('If the request is eligible, check your email for a secure link.');}));
 $('verify').addEventListener('submit',guarded(async()=>{if(!token)throw Error('Request a new verification link.');const password=$('new-password').value;if(password!==$('confirm-password').value)throw Error('Passwords do not match.');const firstName=$('register-name').value.trim(),lastName=$('register-last').value.trim(),birthDate=$('register-birth').value;
 if(setup&&(!firstName||!lastName||!birthDate))throw Error('Enter your first name, surname and date of birth.');
 await api('verify',{token,password,firstName,lastName,birthDate});$('new-password').value=$('confirm-password').value='';token=null;if(await refresh())returnToBoutique();}));
 $('show-register').onclick=()=>{registration=true;if(busy)return;$('request-email').value=$('email').value;show('request');};
 $('show-recovery').onclick=()=>{registration=false;if(busy)return;$('request-email').value=$('email').value;show('request');};
 document.querySelectorAll('.back').forEach(button=>button.onclick=()=>{if(busy)return;token=null;show('login');});
 $('reset-access').onclick=()=>{
  $('request-email').value=$('profile-email').textContent;
  show('request');setStatus('Request a secure email link to reset your password.');
 };
 $('logout').onclick=async()=>{if(busy)return;busy=true;try{await api('logout',{});show('login');setStatus('Signed out.');}catch(e){setStatus(e.message);}finally{busy=false;}};
 // Load only after explicit release. Account fields remain disabled until configuration and health checks succeed.
 (async()=>{try{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
  await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.head.append(script);});
  if(!window.turnstile)throw Error('Security check unavailable.');
  turnstileReady=true;
  if(token){$('login-fields').disabled=false;show('verify');setStatus(setup?'Complete your registration.':'Confirm your email by choosing your password.');return;}
  if(await refresh()){
   if(params.get('reset')==='1'){$('reset-access').click();return;}
   location.replace('/my-account.html');return;
  }
  $('login-fields').disabled=false;show('login');setStatus('Sign in or create your account.');
 }catch{setStatus('Account service unavailable. Guest ordering remains available.');}})();
})();

;(() => {
  const path=location.pathname.replace(/\.html$/,'').split('/').pop();
  const collectionPages=['ready-to-order','eye-colors','eyelashes','eyeliner','blush','freckles'];
  if(collectionPages.includes(path)) document.body.dataset.studioSection='collection';
  if (document.querySelector('link[data-studio-polish]')) return;
  const link=document.createElement('link');link.rel='stylesheet';link.href='/studio-polish.css?v=26';link.dataset.studioPolish='';document.head.append(link);
})();
