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
 // Revalidate private views restored from the browser's back/forward cache.
 // A session can have been ended in another tab while this page was hidden.
 let sessionReady=false,checkingSession=false;
 async function revalidateSession(){
  if(!sessionReady||checkingSession||document.hidden)return;
  checkingSession=true;
  try{
   const r=await fetch(API+'status',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!r.ok)return;
   const data=await r.json();
   if(!data.signedIn){
    $('area').hidden=true;
    location.replace('/account.html?next='+encodeURIComponent('/'+page+'.html'));
   }
  }catch{/* Preserve the current view during a temporary network outage. */}
  finally{checkingSession=false;}
 }
 addEventListener('pageshow',e=>{if(e.persisted){$('area').hidden=true;location.reload();}});
 document.addEventListener('visibilitychange',revalidateSession);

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
  const p=await api('profile');
  $('profile-name').textContent=[p.firstName,p.lastName].filter(Boolean).join(' ')||'Your profile';
  $('profile-mail').textContent=p.email;
  const membership=await api('me');$('profile-level').textContent=(membership.club?.level||'Pearl')+' member';
  $('detail-first').textContent=p.firstName||'—';
  $('detail-last').textContent=p.lastName||'—';
  $('detail-email').textContent=p.email;
  $('detail-birth').textContent=p.birthDate?new Date(p.birthDate+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC'}):p.birthday?p.birthday.split('-').reverse().join('/')+' · year not set':'—';
  $('identity-setup').hidden=p.identityComplete;
  if(!p.identityComplete){
   $('identity-name').value=p.firstName||'';$('identity-last').value=p.lastName||'';
   $('identity-form').onsubmit=async e=>{e.preventDefault();e.submitter.disabled=true;try{
    await api('identity',{firstName:$('identity-name').value,lastName:$('identity-last').value,birthDate:$('identity-birth').value});
    $('identity-setup').hidden=true;await profile();status('Registration details saved.');
   }catch(err){status(err.message);}finally{e.submitter.disabled=false;}};
  }
  let avatar=p.avatar,bitmap=null,zoom=1;
  $('choose-photo').onclick=()=>$('photo').click();
  const preview=()=>{const el=$('avatar-preview');el.replaceChildren();if(avatar)el.append(avatarCanvas(avatar));else el.innerHTML=svg('my-account');};
  preview();
  function crop(){
   if(!bitmap)return;
   const c=document.createElement('canvas');c.width=c.height=192;const ctx=c.getContext('2d');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,192,192);
   const side=Math.min(bitmap.width,bitmap.height)/zoom;
   ctx.drawImage(bitmap,(bitmap.width-side)*Number($('crop-x').value)/100,(bitmap.height-side)*Number($('crop-y').value)/100,side,side,0,0,192,192);
   const data=ctx.getImageData(0,0,192,192).data;let s='';for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));avatar=btoa(s);preview();
  }
  $('photo').onchange=async()=>{const f=$('photo').files[0];if(!f)return;
   if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>8*1024*1024){status('Choose a JPG, PNG or WebP under 8 MB.');return;}
   try{const b=await createImageBitmap(f);bitmap?.close();bitmap=b;zoom=1;$('zoom').value='1';$('crop-x').value=$('crop-y').value='50';$('crop-controls').hidden=false;crop();status('Photo ready. Save your profile to keep it.');}catch{status('This image could not be opened.');}
  };
  $('zoom').oninput=()=>{zoom=Number($('zoom').value);crop();};
  $('crop-x').oninput=$('crop-y').oninput=crop;
  $('remove-photo').onclick=()=>{bitmap?.close();bitmap=null;avatar=null;$('photo').value='';$('crop-controls').hidden=true;preview();status('Photo removed from preview. Save profile to confirm.');};
  $('profile-form').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;try{
   await api('profile',{avatar});$('profile-name').textContent=[p.firstName,p.lastName].filter(Boolean).join(' ')||'Your profile';status('Profile saved.');
  }catch(err){status(err.message);}finally{button.disabled=false;}};

  $('delete-start').onclick=()=>{$('delete-form').hidden=false;$('delete-start').hidden=true;$('delete-password').focus();};
  $('delete-cancel').onclick=()=>{$('delete-form').reset();$('delete-form').hidden=true;$('delete-start').hidden=false;};
  $('delete-form').onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;
   const password=$('delete-password').value;$('delete-password').value='';
   try{await api('delete',{password});location.replace('/');}catch(err){status(err.message);}finally{button.disabled=false;}
  };
  if(token)status('Email changes require support.');
 }
 async function orders(){
  let cursor=null;async function load(){
   $('more').disabled=true;try{
    const data=await api('orders'+(cursor?'?cursor='+encodeURIComponent(cursor):''));
    const list=$('order-list');
    const catalog={
     'frosted-lilac':['Frosted Lilac','FROSTED-LILAC-CUTE-AFTER.webp'],
     'porcelain-muse':['Porcelain Muse','PORCELAIN MUSE.jpg'],
     'apple-baby':['Apple Baby','APPLE BABY.jpg'],
     'pearl-angel':['Pearl Angel','pearl-angel-after.webp'],
     'velvet-cherry':['Velvet Cherry','velvet-cherry-after.webp'],
     'coconut-pink-bratz-t-plus':['Coconut Pink Bratz T+','coconut-pink-bratz-t-plus-after.webp']
    };
    for(const o of data.orders){
     const card=document.createElement('details');card.className='order-card';
     const head=document.createElement('summary');head.className='order-head';
     const first=o.items?.[0],product=first?.type==='ready'?catalog[first.id]:null;
     const visual=document.createElement('span');visual.className='order-visual';
     if(product){const img=document.createElement('img');img.src='/assets/images/'+encodeURIComponent(product[1]);img.alt='';img.loading='lazy';visual.append(img);}
     else visual.textContent='LB';
     const text=document.createElement('span');text.className='order-heading';
     const title=document.createElement('strong');title.textContent=product?product[0]+(o.items.length>1?' + '+(o.items.length-1):''):first?.type==='custom'?first.package:'Order';
     const date=document.createElement('small');date.textContent=new Date(o.created_at*1000).toLocaleDateString('en-GB');
     const state=document.createElement('span');state.className='pill';state.textContent=o.state==='manual_review'?'Awaiting review':o.state==='paid'?'Paid':o.state;
     text.append(title,date);head.append(visual,text,state);card.append(head);
     const body=document.createElement('div');body.className='order-body';
     const ref=document.createElement('p');ref.textContent='Reference '+o.id;body.append(ref);
     for(const item of o.items||[]){
      const line=document.createElement('div');line.className='row order-line';
      const label=document.createElement('span');label.textContent=item.type==='ready'?(catalog[item.id]?.[0]||'Ready-to-Order')+(item.modified?' · Customized':''):item.package;
      const price=document.createElement('span');price.textContent=item.estimateCents===null?'Quote required':euro(item.estimateCents);
      line.append(label,price);body.append(line);
     }
     if(!o.items?.length){const note=document.createElement('p');note.textContent='Item details are unavailable for this older order.';body.append(note);}
     const total=document.createElement('p');total.textContent=o.state==='paid'?'Verified amount: '+euro(o.amount_cents):'Request under review. Final price confirmed by the studio.';body.append(total);
     card.append(body);list.append(card);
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
  $('points-bar').value=p>=100?100:p;
  $('points-text').textContent=p>=100?Math.floor(p/100)+' reward(s) of €5 available · '+(p%100?'Next reward in '+(100-p%100)+' points':'Reward ready'):(100-p)+' points to your first €5 reward';
  const tiers=[['Pearl',0],['Gold',10000],['Diamond',30000]],wrap=$('tier-milestones');wrap.replaceChildren();
  for(const [name,threshold] of tiers){const tag=document.createElement('span');tag.className='tier'+(c.qualifyingSpendCents>=threshold?' reached':'');tag.textContent=name+(threshold?' · '+euro(threshold):'');wrap.append(tag);}
  $('expiry').textContent=c.nextPointsExpiry?'Next expiry: '+new Date(c.nextPointsExpiry*1000).toLocaleDateString('en-GB'):'No points expiring yet.';
 }
 (async()=>{try{
  const a=await api('me');if(!a.signedIn){$('gate-text').textContent=token?'Sign in to the original account in this browser, then request a new email link.':'Sign in to open your customer space.';$('signin').hidden=false;return;}
  sessionReady=true;
  $('gate').hidden=true;$('area').hidden=false;
  if(page==='my-account')await profile();else if(page==='my-orders')await orders();else if(page==='beauty-points')await points(a);
 }catch(e){$('gate-text').textContent='Account service unavailable. Please try again later.';$('signin').hidden=false;status(e.message);}})();
})();

;(() => {
  const path=location.pathname.replace(/\.html$/,'').split('/').pop();
  const collectionPages=['ready-to-order','eye-colors','eyelashes','eyeliner','blush','freckles'];
  if(collectionPages.includes(path)) document.body.dataset.studioSection='collection';
  if (document.querySelector('link[data-studio-polish]')) return;
  const link=document.createElement('link');link.rel='stylesheet';link.href='/studio-polish.css?v=26';link.dataset.studioPolish='';document.head.append(link);
})();
