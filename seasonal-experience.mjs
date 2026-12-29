import {activeSeason} from './season-calendar.mjs?v=15';
// The account entry is present year-round, independently of seasonal dates.
const accountNav=document.querySelector('header nav');
if(accountNav&&!accountNav.querySelector('a[href="/account.html"]')){
 const entry=document.createElement('a');entry.href='/account.html';entry.textContent='Beauty Club · Login';accountNav.append(entry);
}
const ID='lb-seasonal-experience';
const STYLE='lb-seasonal-style';
let current='';
function refresh(){
 const season=activeSeason(),lang=document.documentElement.lang.toLowerCase(),it=lang.startsWith('it');
 const state=(season?.id||'')+':'+lang;
 if(current===state)return;
 current=state;
 document.getElementById(ID)?.remove();
 document.getElementById(STYLE)?.remove();
 document.documentElement.removeAttribute('data-lb-season');
 if(!season)return;
 // No price reductions are announced until an authorized server-side campaign exists.
 document.documentElement.dataset.lbSeason=season.id;
 const style=document.createElement('style');style.id=STYLE;
 style.textContent=`
 #${ID}{--lb-season-accent:${season.accent};position:relative;isolation:isolate;overflow:hidden;
 box-sizing:border-box;width:100%;padding:12px 20px;text-align:center;background:linear-gradient(100deg,#181616 0%,#28221f 50%,#181616 100%);
 color:#f9f2e7;border-bottom:1px solid var(--lb-season-accent);font-family:inherit;line-height:1.4;z-index:0}
 #${ID} strong{font-family:Georgia,serif;font-size:clamp(15px,2.4vw,20px);font-weight:400;letter-spacing:.065em;color:var(--lb-season-accent)}
 #${ID} span{font-size:10px;display:block;margin-top:3px;letter-spacing:.17em;text-transform:uppercase}
 #${ID}::before,#${ID}::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;
 background:radial-gradient(circle at 8% 25%,var(--lb-season-accent) 0 1px,transparent 2px),radial-gradient(circle at 18% 70%,var(--lb-season-accent) 0 1px,transparent 2px),radial-gradient(circle at 89% 30%,var(--lb-season-accent) 0 1px,transparent 2px),radial-gradient(ellipse at 2% 55%,#a28a5638,transparent 35%),radial-gradient(ellipse at 98% 30%,#e0cba72a,transparent 32%)}
 #${ID}::after{transform:rotate(180deg);opacity:.5}
 @media(max-width:480px){#${ID}{padding:10px 12px}}
 @media(prefers-reduced-motion:no-preference){#${ID}::after{animation:lb-season-fade 6s ease-in-out infinite alternate}}
 @keyframes lb-season-fade{from{opacity:.15}to{opacity:.75}}
 `;
 document.head.append(style);
 const banner=document.createElement('aside');banner.id=ID;banner.setAttribute('aria-label',it?'Ricorrenza stagionale':'Seasonal occasion');
 const title=document.createElement('strong');title.textContent=it?season.it:season.title;
 const brand=document.createElement('span');brand.textContent='LAASIAA BEAUTY';
 banner.append(title,brand);
 // Place under navigation but outside any order form.
 const header=document.querySelector('body > header');if(header)header.after(banner);else document.body.prepend(banner);
}
refresh();
setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
