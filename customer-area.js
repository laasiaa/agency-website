(() => {
 'use strict';
 const API='https://api.laasiaabeauty.com/account/', $=id=>document.getElementById(id);
 const icons={
  'my-account':'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.6-8 8-8s8 3 8 8"/>',
  'my-orders':'<path d="M5 8h14l1 13H4L5 8z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  'beauty-points':'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
 };
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
 const links=[['my-account','My account'],['my-orders','My orders'],['beauty-points','Beauty Points']];
 const nav=$('customer-nav'),page=document.body.dataset.page;
 for(const [key,label] of links){const a=document.createElement('a');a.href='/'+key+'.html';a.innerHTML=svg(key);a.append(document.createTextNode(label));if(key===page)a.setAttribute('aria-current','page');nav.append(a);}
 const out=document.createElement('button');out.type='button';out.textContent='Sign out';nav.append(out);
 const status=s=>{$('status').textContent=s;};
 async function api(path,body){
  const r=await fetch(API+path,{method:body===undefined?'GET':'POST',credentials:'include',cache:'no-store',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
  const data=await r.json();if(!r.ok)throw Error(data.error||'Service unavailable');return data;
 }
 out.onclick=async()=>{out.disabled=true;try{await api('logout',{});location.replace('/');}catch(e){status(e.message);out.disabled=false;}};
 const euro=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(n/100);
 const token=new URLSearchParams(location.hash.slice(1)).get('email-token');
 if(token)history.replaceState(null,'',location.pathname);
 $('signin').href='/account.html?next='+encodeURIComponent('/'+page+'.html');
 function avatarCanvas(raw){
  const c=document.createElement('canvas');c.width=c.height=192;
  if(raw){const bytes=Uint8Array.from(atob(raw),s=>s.charCodeAt(0));c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(bytes),192,192),0,0);}
  return c;
 }
 async function profile(){
  const p=await api('profile');$('first').value=p.firstName;$('last').value=p.lastName;$('country').value=p.country;$('city').value=p.city;$('current-email').value=p.email;
  let avatar=p.avatar,bitmap=null,zoom=1;
  const preview=()=>{const el=$('avatar-preview');el.replaceChildren();if(avatar)el.append(avatarCanvas(avatar));else el.innerHTML=svg('my-account');};
  preview();
  function crop(){
   if(!bitmap)return;
   const c=document.createElement('canvas');c.width=c.height=192;const ctx=c.getContext('2d');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,192,192);
   const side=Math.min(bitmap.width,bitmap.height)/zoom;
   ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,192,192);
   const data=ctx.getImageData(0,0,192,192).data;let s='';for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));avatar=btoa(s);preview();
  }
  $('photo').onchange=async()=>{const f=$('photo').files[0];if(!f)return;
   if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024){status('Choose a JPG, PNG or WebP under 8 MB.');return;}
   try{const b=await createImageBitmap(f);bitmap?.close();bitmap=b;zoom=1;$('zoom').value='1';$('crop-controls').hidden=false;crop();status('Photo ready. Save your profile to keep it.');}catch{status('This image could not be opened.');}
  };
  $('zoom').oninput=()=>{zoom=Number($('zoom').value);crop();};
  $('remove-photo').onclick=()=>{bitmap?.close();bitmap=null;avatar=null;$('photo').value='';$('crop-controls').hidden=true;preview();status('Photo removed from preview. Save profile to confirm.');};
  $('profile-form').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{
   await api('profile',{firstName:$('first').value,lastName:$('last').value,country:$('country').value,city:$('city').value,avatar});status('Profile saved.');
  }catch(err){status(err.message);}finally{button.disabled=false;}};
  $('email-form').onsubmit=async e=>{e.preventDefault();e.submitter.disabled=true;try{await api('email-change',{email:$('new-email').value});status('Verification link sent to your new email.');$('email-form').reset();}catch(err){status(err.message);}finally{e.submitter.disabled=false;}};
  if(token){try{await api('email-confirm',{token});status('Email verified and updated.');$('current-email').value=(await api('profile')).email;}catch(e){status(e.message);}}
 }
 async function orders(){
  let cursor=null;async function load(){
   $('more').disabled=true;try{
    const data=await api('orders'+(cursor?'?cursor='+encodeURIComponent(cursor):''));
    const list=$('order-list');for(const o of data.orders){
     const row=document.createElement('div');row.className='order';const title=document.createElement('strong');title.textContent=o.state==='paid'?'Paid purchase':'Order request';
     const detail=document.createElement('p');detail.textContent='Reference '+o.id+' · '+new Date(o.created_at*1000).toLocaleDateString('en-GB');
     const state=document.createElement('small');state.textContent=o.state==='manual_review'?'Awaiting review':o.state==='paid'?euro(o.amount_cents)+' · Paid':o.state;
     row.append(title,detail,state);list.append(row);
    }
    if(!list.children.length)list.textContent='No orders linked to this account yet.';
    cursor=data.nextCursor;$('more').hidden=!cursor;
   }catch(e){status(e.message);}finally{$('more').disabled=false;}
  }$('more').onclick=load;await load();
 }
 async function points(a){
  const c=a.club;if(!c)throw Error('Points unavailable');
  $('level').textContent=c.level;$('level-text').textContent=c.nextLevel?euro(c.qualifyingSpendCents)+' of '+euro(c.nextLevelCents)+' toward '+c.nextLevel:'Diamond reached · '+euro(c.qualifyingSpendCents)+' spent';
  $('level-bar').value=c.nextLevel?Math.min(100,c.qualifyingSpendCents/c.nextLevelCents*100):100;
  const p=c.unexpiredEarnedPoints;$('points-total').textContent=p+' available points';
  $('points-bar').value=p%100;$('points-text').textContent=Math.floor(p/100)+' reward(s) of €5 · '+(100-p%100)+' points to the next reward';
  $('expiry').textContent=c.nextPointsExpiry?'Next expiry: '+new Date(c.nextPointsExpiry*1000).toLocaleDateString('en-GB'):'No points expiring yet.';
 }
 (async()=>{try{
  const a=await api('me');if(!a.signedIn){$('gate-text').textContent=token?'Sign in to the original account in this browser, then request a new email link.':'Sign in to open your customer space.';$('signin').hidden=false;return;}
  $('gate').hidden=true;$('area').hidden=false;
  if(page==='my-account')await profile();else if(page==='my-orders')await orders();else if(page==='beauty-points')await points(a);
 }catch(e){$('gate-text').textContent='Account service unavailable. Please try again later.';$('signin').hidden=false;status(e.message);}})();
})();
