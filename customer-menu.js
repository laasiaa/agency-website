// Home navigation and private customer identity. Nothing is sent to ARIA.
(() => {
 'use strict';
 if(location.origin!=='https://laasiaabeauty.com'||!['/','/index.html'].includes(location.pathname))return;
 const original=document.getElementById('mainNav'),toggle=document.getElementById('menuToggle');
 if(!original||!toggle)return;
 const icons={
  person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.6-8 8-8s8 3 8 8"/>',
  bag:'<path d="M5 8h14l1 13H4L5 8z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  heart:'<path d="M20.8 8.6c0 4.1-5.3 8-8.8 10.7C8.5 16.6 3.2 12.7 3.2 8.6a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7z"/>',
  star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
 };
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
 const panel=document.createElement('nav');panel.id='customer-home-menu';panel.className='lb-menu-panel';panel.hidden=true;panel.setAttribute('aria-label','Site navigation');
 document.body.append(panel);document.body.classList.add('lb-menu-ready');
 toggle.setAttribute('aria-controls',panel.id);toggle.setAttribute('aria-expanded','false');
 const group=()=>{const d=document.createElement('div');d.className='lb-menu-group';panel.append(d);return d;};
 function heading(parent,label){const h=document.createElement('span');h.className='lb-menu-heading';h.textContent=label;parent.append(h);}
 function link(parent,label,href,symbol,extra=''){
  const a=document.createElement('a');a.className='lb-menu-link '+extra;a.href=href;
  if(symbol)a.innerHTML=icon(symbol);a.append(document.createTextNode(label));parent.append(a);return a;
 }
 const home=group();link(home,'Home','/');const personal=group();const explore=group();
 heading(explore,'Explore');
 for(const a of original.querySelectorAll('a')){
  if(a.textContent.trim().toLowerCase()==='home'||a.classList.contains('nav-cta')||['/cart.html','/favorites.html'].includes(a.getAttribute('href')))continue;
  const href=a.getAttribute('href');link(explore,a.textContent.trim(),href.startsWith('#')?'/'+href:href);
 }
 const cta=group();link(cta,'Custom Effect','/#order',null,'lb-menu-cta');
 function guest(){personal.replaceChildren();heading(personal,'Your space');link(personal,'Sign in / Create account','/account.html','person');link(personal,'My favorites','/favorites.html','heart');link(personal,'Shopping Bag','/cart.html','bag');}
 function member(a,p){
  personal.replaceChildren();heading(personal,'Your space');
  const identity=document.createElement('div');identity.className='lb-menu-identity';
  const avatar=document.createElement('span');avatar.className='lb-menu-avatar';
  if(p?.avatar){try{
   const raw=Uint8Array.from(atob(p.avatar),c=>c.charCodeAt(0)),c=document.createElement('canvas');c.width=c.height=192;
   c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(raw),192,192),0,0);avatar.append(c);
  }catch{avatar.innerHTML=icon('person');}}else avatar.innerHTML=icon('person');
  const info=document.createElement('span');info.className='lb-menu-personal';const name=document.createElement('strong');name.textContent=p?.firstName||'My account';
  const sub=document.createElement('small');sub.textContent=(a.club?.level||'Beauty Club')+' · '+a.email;info.append(name,sub);identity.append(avatar,info);personal.append(identity);
  link(personal,'My account','/my-account.html','person');link(personal,'My orders','/my-orders.html','bag');
  link(personal,'My favorites','/favorites.html','heart');link(personal,'Beauty Points','/beauty-points.html','star');link(personal,'Shopping Bag','/cart.html','bag');
  const out=document.createElement('button');out.type='button';out.className='lb-menu-button';out.textContent='Sign out';personal.append(out);
  out.onclick=async()=>{out.disabled=true;try{
   const r=await fetch('https://api.laasiaabeauty.com/account/logout',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error();guest();close();location.reload();
  }catch{out.disabled=false;out.textContent='Sign out failed · Try again';}};
 }
 let generation=0;
 async function sync(){
  const g=++generation;
  try{
   const r=await fetch('https://api.laasiaabeauty.com/account/me',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!r.ok)throw Error();const a=await r.json();if(g!==generation)return;
   if(!a.signedIn){guest();return;}
   member(a,null);
   const pr=await fetch('https://api.laasiaabeauty.com/account/profile',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(pr.ok){const p=await pr.json();if(g===generation)member(a,p);}
  }catch{if(g===generation&&!personal.childElementCount)guest();}
 }
 function close(focus=false){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.textContent='☰';if(focus)toggle.focus();}
 toggle.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();
  if(!panel.hidden){close();return;}panel.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.textContent='×';home.querySelector('a').focus({preventScroll:true});sync();
 },true);
 panel.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close(true);});
 addEventListener('pageshow',()=>{guest();sync();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
 guest();sync();
})();
