(function () {
  "use strict";

  if(document.getElementById("laasiaa-aria")) return;

  const API="https://aria-laasiaa-beauty.laasiaabeautyshop.workers.dev";
  const BASE="https://laasiaa.github.io/agency-website/";
  const EMAIL="laasiaabeautyshop@gmail.com";
  const ORDER=BASE+"index.html#order";
  const CATALOG=BASE+"ready-to-order.html";
  const publicOrigin="https://laasiaa.github.io";
  const isLive=location.origin===publicOrigin;

  const DATA=[
    {name:"MINI",price:"€25",effects:1,revisions:2,details:"One existing Face Style. Predefined beauty options; no intensity or structural changes."},
    {name:"BASIC",price:"€35",effects:1,revisions:3,details:"One existing Face Style. Minor facial adjustments and selected intensity controls."},
    {name:"MULTI-STYLE",price:"€55",effects:2,revisions:5,details:"Two independent effects; up to two Face Styles per effect."},
    {name:"TRIPLE SET",price:"€75",effects:3,revisions:5,details:"Three independent effects; up to two Face Styles per effect."},
    {name:"PREMIUM",price:"€100+",effects:1,revisions:5,details:"One original Face Style. Final price subject to quotation."}
  ];

  const OPTIONS={
    face:["Natural Face","Doll Face","Bratz Face","Cute Face","Babe Face"],
    eye:["Original Eye Color","Blue","Green","Grey","Red","Light Purple","Dark Purple","Hazel","Black","Brown"],
    lashes:["None","Doll","Cat","Soft Cat","Angel Lashes","Volume Lashes","Extra Volume Lashes"],
    freckles:["None","Normal","Trendy","Soft"],
    blush:["None","Normal","Rosy","Red","Peach"],
    skin:["Natural Skin","Smooth Skin"],
    eyeliner:["No","Yes"]
  };

  const host=document.createElement("div");
  host.id="laasiaa-aria";

  document.body.append(host);

  const shadow=host.attachShadow({mode:"open"});

  /* ARIA — Pearlescent 3D sphere */

  const orb=(id)=>'<svg viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="pink'+id+'" cx="31%" cy="24%" r="80%"><stop offset="0%" stop-color="#fff5f9"/><stop offset="24%" stop-color="#f9d5e3"/><stop offset="55%" stop-color="#eaa0bd"/><stop offset="80%" stop-color="#ce7499"/><stop offset="100%" stop-color="#ac527c"/></radialGradient><radialGradient id="shadow'+id+'" cx="36%" cy="30%" r="74%"><stop offset="52%" stop-color="#66254d" stop-opacity="0"/><stop offset="91%" stop-color="#743552" stop-opacity=".16"/><stop offset="100%" stop-color="#6c294c" stop-opacity=".46"/></radialGradient><linearGradient id="veil'+id+'" x1="0" y1="0" x2=".95" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".08"/><stop offset="36%" stop-color="#fff" stop-opacity=".9"/><stop offset="65%" stop-color="#fff6fa" stop-opacity=".65"/><stop offset="100%" stop-color="#fff" stop-opacity=".12"/></linearGradient><radialGradient id="glow'+id+'"><stop offset="0%" stop-color="#fff" stop-opacity=".96"/><stop offset="40%" stop-color="#fff" stop-opacity=".42"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="clip'+id+'"><circle cx="110" cy="110" r="95"/></clipPath></defs><circle cx="110" cy="110" r="95" fill="url(#pink'+id+')"/><g clip-path="url(#clip'+id+')"><g class="veils"><path d="M-25 64 C52 139 130 10 245 75 C134 27 101 177 -25 105Z" fill="url(#veil'+id+')"/><path d="M-20 142 C74 218 151 52 242 110 C146 88 125 251 -20 174Z" fill="url(#veil'+id+')" opacity=".85"/><path d="M-12 30 C82 0 107 88 231 22 C104 125 70 40 -12 53Z" fill="url(#veil'+id+')" opacity=".65"/></g><circle cx="110" cy="110" r="95" fill="url(#shadow'+id+')"/><ellipse cx="70" cy="48" rx="51" ry="28" fill="url(#glow'+id+')" transform="rotate(-32 70 48)"/><ellipse cx="153" cy="170" rx="42" ry="15" fill="url(#glow'+id+')" opacity=".44" transform="rotate(-30 153 170)"/><circle cx="110" cy="110" r="94" fill="none" stroke="#fff3f9" stroke-opacity=".48" stroke-width="1.5"/></g></svg>';

  shadow.innerHTML = `
<style>

:host{
  all:initial;
  position:fixed;
  right:22px;
  bottom:22px;
  z-index:2147482000;
  font-family:"DM Sans",Arial,sans-serif;
  color:#211b1e;
  color-scheme:light
}

*,*::before,*::after{
  box-sizing:border-box
}

button,input,select{
  font:inherit
}

button{
  cursor:pointer
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible{
  outline:2px solid #ad6d8a;
  outline-offset:3px
}

[hidden]{
  display:none!important
}

.launcher{
  display:flex;
  align-items:center;
  gap:9px;
  background:#fffdfb;
  border:1px solid #e8dbd4;
  border-radius:60px;
  padding:7px 15px 7px 7px;
  box-shadow:0 10px 28px #39222a21;
  color:#251a1e;
  min-height:64px
}

.orb{
  position:relative;
  display:grid;
  place-items:center;
  flex:none;
  width:52px;
  height:52px
}

.orb svg{
  display:block;
  width:100%;
  height:100%;
  filter:drop-shadow(0 4px 5px #9a527733);
  animation:aria-float 8s ease-in-out infinite
}

.mini-orb svg{
  display:block;
  width:100%;
  height:100%;
  filter:drop-shadow(0 2px 2px #9a52772b)
}

@keyframes aria-float{
  0%,100%{
    transform:translateY(0)
  }
  50%{
    transform:translateY(-2px)
  }
}

.veils{
  transform-origin:110px 110px;
  animation:aria-drift 30s ease-in-out infinite alternate
}

@keyframes aria-drift{
  0%{
    transform:rotate(-13deg) translateX(-5px)
  }
  50%{
    transform:rotate(2deg) translateX(0)
  }
  100%{
    transform:rotate(16deg) translateX(5px)
  }
}

.badge-dot{
  width:11px;
  height:11px;
  border:2px solid white;
  border-radius:50%;
  background:#a99b97;
  position:absolute;
  bottom:5px;
  right:3px
}

.wordmark{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  line-height:1.2;
  gap:4px
}

.wordmark strong{
  font-family:"Playfair Display",Georgia,serif;
  font-size:17px;
  font-weight:600;
  letter-spacing:1px
}

.state{
  display:inline-flex;
  align-items:center;
  gap:5px;
  font-size:11px;
  color:#766765;
  font-weight:600
}

.state::before{
  content:"";
  height:7px;
  width:7px;
  border-radius:50%;
  background:#a99b97
}

:host([data-state="online"]) .state{
  color:#237a46
}

:host([data-state="online"]) .state::before,
:host([data-state="online"]) .badge-dot{
  background:#25b66d
}

:host([data-state="offline"]) .state{
  color:#a7353c
}

:host([data-state="offline"]) .state::before,
:host([data-state="offline"]) .badge-dot{
  background:#e34b50
}

:host([data-state="offline"]) .veils,
:host([data-state="offline"]) .orb svg{
  animation-play-state:paused
}

:host([data-busy]) .head .orb{
  animation:aria-pulse 3.8s ease-in-out infinite alternate
}

@keyframes aria-pulse{
  to{
    filter:drop-shadow(0 0 10px #f49dc1)
  }
}

.panel{
  position:absolute;
  bottom:80px;
  right:0;
  width:min(390px,calc(100vw - 32px));
  height:min(625px,calc(100dvh - 118px));
  min-height:300px;
  display:flex;
  flex-direction:column;
  border:1px solid #e3d8d0;
  border-radius:22px;
  background:#fffdfa;
  box-shadow:0 18px 65px #38263026;
  overflow:hidden
}

.head{
  display:flex;
  align-items:center;
  gap:10px;
  padding:16px 14px;
  border-bottom:1px solid #eadfd9;
  background:#fffdfb
}

.head .orb{
  width:50px;
  height:50px
}

.head .identity{
  min-width:0;
  flex:1
}

.head h2{
  margin:0;
  font:600 23px/1.1 "Playfair Display",Georgia,serif;
  letter-spacing:1.3px
}

.brand{
  font-size:10px;
  color:#827066;
  letter-spacing:1.25px;
  margin:4px 0 3px
}

.icon{
  display:grid;
  place-items:center;
  padding:0;
  width:34px;
  height:34px;
  border:1px solid #efe5e0;
  background:white;
  color:#7a625c;
  border-radius:50%;
  font-size:18px
}

.body{
  flex:1;
  min-height:0;
  overflow:auto;
  padding:17px 15px;
  display:flex;
  flex-direction:column;
  gap:13px;
  scrollbar-width:thin;
  scrollbar-color:#dbc4ce transparent
}

.msg{
  display:flex;
  gap:8px;
  align-items:flex-start
}

.msg .mini-orb{
  flex:none;
  width:27px;
  height:27px;
  margin-top:3px
}

.bubble{
  padding:10px 12px;
  border:1px solid #ede2df;
  border-radius:5px 15px 15px 15px;
  background:#fbf5f3;
  min-width:0;
  max-width:90%;
  font-size:13px;
  line-height:1.5;
  overflow-wrap:anywhere;
  white-space:pre-wrap
}

.msg.user{
  justify-content:flex-end
}

.user .bubble{
  background:#241c20;
  color:#fff;
  border-color:#241c20;
  border-radius:15px 5px 15px 15px;
  max-width:84%
}

.author{
  font-size:10px;
  font-weight:bold;
  letter-spacing:.8px;
  color:#966177;
  margin-bottom:4px
}

.message-text{
  white-space:pre-wrap
}

.quick{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:6px;
  padding-left:34px
}

.quick button,.outline{
  border:1px solid #e5d6d1;
  border-radius:10px;
  background:#fffdfa;
  color:#4b363b;
  text-align:left;
  padding:9px 10px;
  font-size:12px;
  line-height:1.3
}

.quick button:hover,.outline:hover{
  background:#f8edf1;
  border-color:#d6a5ba
}

.foot{
  border-top:1px solid #eadfd9;
  padding:12px;
  background:#fffdfb
}

.composer{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:45px;
  padding:6px 6px 6px 12px;
  border:1px solid #e6d9d3;
  border-radius:20px;
  background:white
}

.composer input{
  border:0;
  background:transparent;
  outline:0!important;
  width:100%;
  min-width:0;
  font-size:13px;
  color:#261c20
}

.send{
  width:36px;
  height:36px;
  flex:none;
  display:grid;
  place-items:center;
  border:0;
  border-radius:50%;
  background:#261c20;
  color:white;
  font-size:16px
}

.send:disabled{
  opacity:.42;
  cursor:default
}

.privacy{
  display:block;
  margin:7px 2px 0;
  font-size:10px;
  line-height:1.4;
  color:#776865;
  text-align:center
}

.privacy a,.bubble a{
  color:#795064;
  text-decoration:underline;
  text-underline-offset:2px
}

.reply-link{
  display:block;
  margin-top:8px;
  font-size:12px;
  font-weight:600
}

.card-info{
  border-top:1px solid #e2d1d6;
  padding-top:8px;
  margin-top:8px;
  white-space:normal
}

.card-info strong{
  display:block;
  font-size:12px;
  color:#301f27
}

.card-info small{
  font-size:11px;
  color:#79646c
}

.card-info p{
  margin:3px 0;
  font-size:12px
}

.wizard{
  border:1px solid #e8d9d3;
  border-radius:14px;
  padding:14px;
  background:#fffdfa;
  display:grid;
  gap:10px;
  white-space:normal;
  margin-left:10px
}

.wizard h3{
  margin:0;
  font:500 22px/1.2 "Playfair Display",Georgia,serif
}

.step{
  font-size:10px;
  color:#96745f;
  text-transform:uppercase;
  letter-spacing:1px
}

.field{
  display:grid;
  gap:4px;
  font-size:12px;
  line-height:1.4
}

.field select{
  width:100%;
  border:1px solid #e5d9d3;
  background:white;
  color:#291d23;
  border-radius:8px;
  padding:9px;
  min-height:36px
}

.check{
  display:flex;
  align-items:center;
  gap:7px;
  font-size:12px
}

.action-row{
  display:flex;
  gap:7px;
  align-items:center
}

.primary{
  border:0;
  border-radius:8px;
  background:#2c2025;
  color:white;
  font-size:12px;
  padding:10px 12px
}

.action-row .primary{
  flex:1
}

.preview-note{
  color:#795064;
  font-size:11px
}

.reply-source{
  display:block;
  color:#79646c;
  font-size:10px;
  margin-top:8px
}

/* Natural reply animation */

.thinking{
  display:flex;
  align-items:center;
  gap:6px;
  color:#8d6577;
  padding:12px 15px;
  border:1px solid #ede2df;
  border-radius:16px;
  background:#fbf5f3;
  align-self:flex-start;
  margin-left:35px
}

.thinking i{
  width:5px;
  height:5px;
  border-radius:50%;
  background:#c78ba5;
  animation:aria-dot 1.6s ease-in-out infinite
}

.thinking i:nth-child(2){
  animation-delay:.22s
}

.thinking i:nth-child(3){
  animation-delay:.44s
}

@keyframes aria-dot{
  0%,65%,100%{
    opacity:.42;
    transform:translateY(0)
  }

  30%{
    opacity:1;
    transform:translateY(-3px)
  }
}

.msg.aria{
  animation:aria-appear .24s ease-out
}

@keyframes aria-appear{
  from{
    opacity:0;
    transform:translateY(4px)
  }

  to{
    opacity:1;
    transform:translateY(0)
  }
}

@media(max-width:540px){

  :host{
    right:12px;
    bottom:max(12px,env(safe-area-inset-bottom))
  }

  .launcher{
    min-height:56px;
    padding-right:12px
  }

  .launcher .orb{
    width:44px;
    height:44px
  }

  .panel{
    position:fixed;
    right:10px;
    bottom:79px;
    width:calc(100vw - 20px);
    height:min(615px,calc(100dvh - 96px));
    border-radius:18px
  }

  .head{
    padding:12px
  }

  .body{
    padding:14px 12px
  }

  .foot{
    padding:9px
  }
}

@media(prefers-reduced-motion:reduce){
  .veils,
  .orb svg,
  .thinking i,
  .msg.aria,
  :host([data-busy]) .head .orb{
    animation:none!important
  }
}

</style>

<button class="launcher" type="button" aria-label="Open ARIA" aria-expanded="false">

  <span class="orb">
    ${orb("launch")}
    <i class="badge-dot"></i>
  </span>

  <span class="wordmark">
    <strong>ARIA</strong>
    <span class="state" data-status>Checking</span>
  </span>

</button>

<section class="panel" role="dialog" aria-label="ARIA AI Beauty Assistant" hidden>

  <header class="head">

    <span class="orb">
      ${orb("header")}
      <i class="badge-dot"></i>
    </span>

    <div class="identity">
      <h2>ARIA</h2>
      <div class="brand">LAASIAA BEAUTY · AI ASSISTANT</div>
      <span class="state" data-status>Checking</span>
    </div>

    <button class="icon reset" type="button" aria-label="New conversation" title="New conversation">↻</button>

    <button class="icon close" type="button" aria-label="Close chat" title="Close">×</button>

  </header>

  <div class="body" role="log" aria-live="polite"></div>

  <div class="foot">

    <form class="composer">

      <input aria-label="Message to ARIA" autocomplete="off" maxlength="600" placeholder="Ask Aria..." required>

      <button class="send" type="submit" aria-label="Send message">➤</button>

    </form>

    <span class="privacy">
      AI assistant · Conversation context lasts only on this page.
      Do not share personal or sensitive information.
      <a href="mailto:${EMAIL}">Contact support</a>
    </span>

  </div>

</section>`;

  const q=(s)=>shadow.querySelector(s);

  const panel=q(".panel");
  const launcher=q(".launcher");
  const body=q(".body");
  const input=q("input");
  const submit=q(".send");

  let state="checking";
  let history=[];
  let sequence=0;
  let busy=false;
  let statusTimer=0;
  let retryAt=0;
  let lastOnline=0;
  let lang="en";
  let welcomeQuick=null;
  let currentWizard=null;
  let pendingController=null;

  const el=(tag,cls,text)=>{
    const a=document.createElement(tag);

    if(cls)a.className=cls;
    if(text!==undefined)a.textContent=text;

    return a;
  };

  const it=s=>/\b(ciao|vorrei|voglio|quanto|quale|come|cosa|posso|sono|occhi|ciglia|lentiggini|prezzo|pacchett[oi]|ordine|filtr[io]|effett[oi]|aiuto|fondatrice|chi|mi|consigli|pagamento|problema|grazie|non)\b/i.test(s);

  const t=(en,italian)=>lang==="it"?italian:en;

  const personal=s=>/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]*){7,}|https?:\/\/|\b(?:password|passcode|codice fiscale|IBAN|credit card|carta di credito|indirizzo di casa|home address|my name is|mi chiamo|me llamo|je m'appelle|social security|passport|passaporto|diagnos[ie]|medical record|cartella clinica|order code|codice ordine|order id|codice d'ordine)\b/i.test(s);

  const safeURL=u=>{
    if(u==="mailto:"+EMAIL)return u;

    try{
      const url=new URL(u);

      return url.href.startsWith(BASE)?url.href:null;

    }catch{
      return null;
    }
  };

  function scroll(){
    body.scrollTop=body.scrollHeight;
  }

  function setState(next,retry=0){

    state=["online","offline","checking"].includes(next)?
      next:"checking";

    if(state==="online")lastOnline=Date.now();

    if(state==="offline"&&retry>0){
      retryAt=Date.now()+retry*1000;
    }

    if(state==="online")retryAt=0;

    host.dataset.state=state;

    shadow.querySelectorAll("[data-status]").forEach(n=>{
      n.textContent=state==="online"?
        "Online":
        state==="offline"?
          "Offline":"Checking";
    });
  }

  async function request(path,data,signal){
    if(!isLive)throw Error("preview");

    const options={
      credentials:"omit",
      referrerPolicy:"no-referrer",
      cache:"no-store",
      signal:signal||AbortSignal.timeout(22000)
    };

    if(data){
      options.method="POST";
      options.headers={
        "Content-Type":"application/json"
      };

      options.body=JSON.stringify(data);
    }

    const res=await fetch(API+path,options);

    if(!res.ok)throw Error("Server unavailable");

    return await res.json();
  }

  async function refresh(){

    if(!isLive){
      setState("offline");
      return;
    }

    if(busy||Date.now()<retryAt)return;

    try{
      const answer=await request("/status");

      if(busy)return;

      if(
        answer.state==="checking"&&
        state==="online"&&
        Date.now()-lastOnline<180000
      )return;

      setState(answer.state,answer.retryAfter);

    }catch{
      if(!busy)setState("offline");
    }
  }

  function richText(target,value){

    String(value||"").slice(0,2500)
      .split(/(\*\*[^*]+\*\*)/g)
      .forEach(part=>{

        if(part.startsWith("**")&&part.endsWith("**")){
          target.append(
            el("strong","",part.slice(2,-2))
          );
        }else{
          target.append(
            document.createTextNode(part)
          );
        }
      });
  }

  function message(value,sender="aria"){

    const row=el(
      "div",
      "msg "+(sender==="user"?"user":"aria")
    );

    if(sender!=="user"){

      const a=el("div","mini-orb");

      a.innerHTML=orb("message"+(++sequence));

      row.append(a);
    }

    const b=el("div","bubble");

    if(sender!=="user"){
      b.append(el("div","author","ARIA"));
    }

    const txt=el("div","message-text");

    richText(txt,value);

    b.append(txt);
    row.append(b);
    body.append(row);

    scroll();

    return b;
  }

  function link(parent,url,label){

    const href=safeURL(url);

    if(!href)return;

    const a=el("a","reply-link",label);

    a.href=href;

    if(!href.startsWith("mailto:")){
      a.target="_self";
      a.addEventListener("click",()=>close());
    }

    parent.append(a);
  }

  function cards(b,items){

    items.forEach(item=>{

      const c=el("div","card-info");

      c.append(
        el("strong","",item.name+" · "+item.price),

        el(
          "small",
          "",
          item.effects+" "+t("effect(s)","effetto/i")+
          " · "+item.revisions+" "+t("revisions","revisioni")
        ),

        el("p","",item.details)
      );

      b.append(c);
    });
  }

  function display(answer){

    const b=message(
      answer.reply||
      t("Please contact support.","Contatta l'assistenza.")
    );

    if(Array.isArray(answer.packages)){
      cards(b,answer.packages);
    }

    if(answer.catalog&&answer.catalog.verified){

      answer.catalog.products.forEach(p=>{

        const c=el("div","card-info");

        c.append(
          el("strong","",p.name+(p.price?" · "+p.price:"")),

          el(
            "small",
            "",
            p.status==="listed"?
              t("Listed in the collection","Presente nella collezione"):
              p.status==="coming soon"?
                "Coming soon":
                t("Availability unconfirmed","Disponibilità da verificare")
          )
        );

        if(p.description){
          c.append(el("p","",p.description));
        }

        if(p.customize){
          c.append(el("p","","Customize This Effect (+€10)"));
        }

        if(p.url){
          link(c,p.url,t("View effect","Vedi effetto"));
        }

        b.append(c);
      });
    }

    if(answer.mode==="verified"||answer.mode==="offline"){

      b.append(
        el(
          "small",
          "reply-source",
          answer.mode==="offline"?
            t("Offline assistance","Assistenza offline"):
            t("Verified information","Informazioni verificate")
        )
      );
    }

    if(answer.match){
      showMatch(b,answer.match);
    }

    if(answer.link&&!answer.match){

      link(
        b,
        answer.link,
        answer.link.startsWith("mailto:")?
          EMAIL:
          answer.link.includes("ready-to-order")?
            t("Explore collection","Esplora la collezione"):
            t("Visit page","Apri pagina")
      );
    }

    scroll();
  }

  /* Offline assistance */

  function fallback(s){

    const support={
      reply:t(
        "For assistance, please contact ",
        "Per assistenza, contatta "
      )+EMAIL,

      link:"mailto:"+EMAIL
    };

    if(/\b(ordine|order|support|assistenza|problem|pagamento|payment|refund|rimborso|contatt|contact)\w*/i.test(s)){
      return support;
    }

    if(/catalog|collection|collezion|ready.to.order|disponibil|porcelain muse|apple baby|novit[àa]/i.test(s)){
      return {
        reply:t(
          "I cannot verify the live catalog right now. Please check the collection.",
          "Non posso verificare il catalogo in tempo reale. Consulta la collezione."
        ),
        link:CATALOG
      };
    }

    if(/prezz|costa|package|pacchett|price|cost|mini|basic|premium|multi.style|triple set|revision/i.test(s)){
      return {
        reply:t(
          "Verified package information from the site. Check the pricing section for any changes.",
          "Informazioni pubblicate sui pacchetti. Consulta i prezzi del sito per eventuali aggiornamenti."
        ),
        packages:DATA,
        link:ORDER
      };
    }

    if(/fondatrice|founder|doll freackles|chi ha creato|più virale/i.test(s)){
      return {
        reply:t(
          "LAASIAA BEAUTY was founded by Asia, a digital beauty creator. Her most viral effect is Doll Freackles, with over 34 million TikTok video publications.",
          "LAASIAA BEAUTY è stata fondata da Asia, creatrice di effetti beauty digitali. Il suo filtro più virale è Doll Freackles, con oltre 34 milioni di pubblicazioni video su TikTok."
        )
      };
    }

    if(/freckles|lentiggin/i.test(s)){
      return {
        reply:"Freckles: None, Normal, Trendy, Soft. MINI: None or Normal.",
        link:BASE+"index.html#customization-gallery"
      };
    }

    if(/eyelash|lashes|ciglia/i.test(s)){
      return {
        reply:"Eyelashes: None, Doll, Cat, Soft Cat, Angel Lashes. Volume and Extra Volume Lashes are available from BASIC.",
        link:BASE+"index.html#customization-gallery"
      };
    }

    if(/blush|fard/i.test(s)){
      return {
        reply:"Blush: "+OPTIONS.blush.join(", ")+".",
        link:BASE+"index.html#customization-gallery"
      };
    }

    if(/occhi|eye color|eterocrom|heterochrom/i.test(s)){
      return {
        reply:"Eye Colors: "+OPTIONS.eye.join(", ")+". Same Color or Heterochromia.",
        link:BASE+"index.html#customization-gallery"
      };
    }

    if(/face styles?|doll face|bratz face|cute face|babe face|natural face/i.test(s)){
      return {
        reply:"Face Styles: "+OPTIONS.face.join(", ")+".",
        link:BASE+"index.html#face-styles"
      };
    }

    return {
      reply:t(
        "Live AI is offline. I can only provide verified basic information. Please try Beauty Match or contact support.",
        "L'AI è offline. Posso fornire soltanto informazioni di base verificate. Prova Beauty Match o contatta l'assistenza."
      ),
      link:"mailto:"+EMAIL
    };
  }

  function quickActions(){

    welcomeQuick=el("div","quick");

    [
      ["Beauty Match",()=>wizard()],
      ["Compare packages",()=>send("Compare packages")],
      ["Ready-to-Order",()=>send("Explore the Ready-to-Order collection")],
      ["Track my order",()=>send("Track my order")],
      ["Customer support",()=>send("Customer support")]
    ].forEach(([label,action])=>{

      const b=el("button","",label);

      b.type="button";
      b.onclick=action;

      welcomeQuick.append(b);
    });

    body.append(welcomeQuick);
  }

  function reset(){

    if(pendingController)pendingController.abort();

    pendingController=null;
    busy=false;

    host.removeAttribute("data-busy");

    submit.disabled=false;

    history=[];

    body.replaceChildren();

    input.value="";
    lang="en";

    currentWizard=null;

    message(
      "Welcome to LAASIAA BEAUTY. 🤍\nI'm Aria, your AI beauty assistant. Let me help you discover your signature digital look."
    );

    quickActions();

    if(!isLive){

      message(
        "Preview: live AI is available only on the published LAASIAA BEAUTY website. Basic assistance and Beauty Match still work."
      );
    }
  }

  /* Temporary memory. No persistent chat storage. */

  function remember(s,a){

    if(!a||a.mode==="offline")return;

    let reply=String(a.reply||"").trim();

    if(Array.isArray(a.packages)){

      reply+=" "+a.packages.map(
        x=>x.name+": "+x.price+"; "+x.details
      ).join(" ");
    }

    if(a.catalog?.verified){

      reply+=" "+a.catalog.products.map(
        x=>x.name+" ("+x.status+")"
      ).join(", ");
    }

    reply=reply.slice(0,1200);

    if(!reply||personal(s)||personal(reply))return;

    history.push(
      {
        role:"user",
        content:s
      },
      {
        role:"assistant",
        content:reply
      }
    );

    history=history.slice(-6);
  }

  async function naturalPause(start,controller){

    const delay=Math.max(
      0,
      1600-(Date.now()-start)
    );

    if(delay){
      await new Promise(
        resolve=>setTimeout(resolve,delay)
      );
    }

    return pendingController===controller&&
      !controller.signal.aborted;
  }

  /* Conversation */

  async function send(text){

    const s=String(text||"").trim().slice(0,600);

    if(!s||busy)return;

    input.value="";

    if(it(s)){
      lang="it";
    }else if(/\b(I|hello|please|what|how|want|price|package|order|support)\b/i.test(s)){
      lang="en";
    }

    if(personal(s)){

      message(
        t(
          "Please rephrase without personal or sensitive details. Nothing has been sent to the AI.",
          "Riformula senza dati personali o sensibili. Non ho inviato il messaggio all'AI."
        )
      );

      return;
    }

    if(welcomeQuick){
      welcomeQuick.remove();
      welcomeQuick=null;
    }

    message(s,"user");

    if(/beauty match/i.test(s)){
      wizard();
      return;
    }

    const currentHistory=history.slice(-6);

    if(!isLive||Date.now()<retryAt){

      setState("offline");

      display({
        ...fallback(s),
        mode:"offline"
      });

      return;
    }

    busy=true;

    submit.disabled=true;
    host.dataset.busy="true";

    const start=Date.now();

    const thinking=el("div","thinking");

    thinking.setAttribute("role","status");

    thinking.setAttribute(
      "aria-label",
      t(
        "ARIA is preparing a reply",
        "ARIA sta preparando una risposta"
      )
    );

    for(let i=0;i<3;i++){

      const dot=el("i");

      dot.setAttribute("aria-hidden","true");

      thinking.append(dot);
    }

    body.append(thinking);

    scroll();

    const controller=new AbortController();

    pendingController=controller;

    const timer=setTimeout(
      ()=>controller.abort(),
      35000
    );

    try{

      const a=await request(
        "/chat",
        {
          message:s,
          history:currentHistory
        },
        controller.signal
      );

      if(!await naturalPause(start,controller)){

        if(
          pendingController===controller&&
          controller.signal.aborted
        ){
          throw Error("Timeout");
        }

        return;
      }

      thinking.remove();

      setState(a.state,a.retryAfter);

      display(a);

      remember(s,a);

    }catch(e){

      if(pendingController===controller){

        setState("offline");

        display({
          ...fallback(s),
          mode:"offline"
        });
      }

    }finally{

      clearTimeout(timer);

      thinking.remove();

      if(pendingController===controller){

        pendingController=null;
        busy=false;
        submit.disabled=false;

        host.removeAttribute("data-busy");
      }

      scroll();
    }
  }

  function open(){

    panel.hidden=false;

    launcher.setAttribute("aria-expanded","true");

    input.focus({preventScroll:true});

    refresh();

    clearInterval(statusTimer);

    statusTimer=setInterval(refresh,60000);
  }

  function close(){

    panel.hidden=true;

    launcher.setAttribute("aria-expanded","false");

    clearInterval(statusTimer);

    statusTimer=0;

    launcher.focus({preventScroll:true});
  }

  launcher.onclick=()=>panel.hidden?open():close();

  q(".close").onclick=close;

  q(".reset").onclick=reset;

  shadow.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!panel.hidden)close();
  });

  q(".composer").addEventListener("submit",e=>{
    e.preventDefault();
    send(input.value);
  });

  /* Beauty Match */

  function wizard(){

    if(currentWizard&&currentWizard.isConnected){

      currentWizard.scrollIntoView({
        block:"nearest"
      });

      return;
    }

    if(welcomeQuick){

      welcomeQuick.remove();

      welcomeQuick=null;
    }

    const box=el("div","wizard");

    currentWizard=box;

    body.append(box);

    const choice={
      face:"Natural Face",
      eye:"Original Eye Color",
      rightEye:"Original Eye Color",
      lashes:"Soft Cat",
      freckles:"None",
      blush:"None",
      skin:"Natural Skin",
      eyeliner:"No",
      effects:1,
      advanced:false,
      original:false
    };

    let step=0;

    function select(label,key,values){

      const labelEl=el("label","field",label);

      const s=el("select");

      values.forEach(v=>{

        const o=el("option","",v);

        o.value=v;

        s.append(o);
      });

      s.value=choice[key];

      s.onchange=()=>{
        choice[key]=s.value;
      };

      labelEl.append(s);

      box.append(labelEl);
    }

    function check(label,key,onChange){

      const wrap=el("label","check");

      const c=el("input");

      c.type="checkbox";

      c.checked=choice[key];

      c.onchange=()=>{
        choice[key]=c.checked;

        if(onChange)onChange();
      };

      wrap.append(
        c,
        document.createTextNode(label)
      );

      box.append(wrap);
    }

    function render(){

      box.replaceChildren(
        el(
          "span",
          "step",
          t("Step ","Passaggio ")+(step+1)+" / 4"
        ),

        el("h3","","Beauty Match")
      );

      if(step===0){

        select(
          t("Choose a Face Style","Scegli un Face Style"),
          "face",
          OPTIONS.face
        );

        check(
          t(
            "I want an entirely original Face Style (PREMIUM)",
            "Desidero un Face Style originale (PREMIUM)"
          ),

          "original",

          ()=>{
            if(choice.original)choice.effects=1;
          }
        );
      }

      if(step===1){

        select(
          t("Left eye color","Colore occhio sinistro"),
          "eye",
          OPTIONS.eye
        );

        select(
          t("Right eye color","Colore occhio destro"),
          "rightEye",
          OPTIONS.eye
        );

        box.append(
          el(
            "div",
            "preview-note",
            t(
              "Choose the same color for both eyes, or different colors for heterochromia.",
              "Scegli lo stesso colore per entrambi o colori diversi per l'eterocromia."
            )
          )
        );
      }

      if(step===2){

        select(
          t("Eyelashes","Ciglia"),
          "lashes",
          OPTIONS.lashes
        );

        select(
          t("Freckles","Lentiggini"),
          "freckles",
          OPTIONS.freckles
        );

        select(
          "Blush",
          "blush",
          OPTIONS.blush
        );

        select(
          t("Skin","Pelle"),
          "skin",
          OPTIONS.skin
        );

        select(
          "Eyeliner",
          "eyeliner",
          OPTIONS.eyeliner
        );
      }

      if(step===3){

        if(!choice.original){

          const n=el(
            "label",
            "field",
            t(
              "How many custom effects?",
              "Quanti effetti personalizzati?"
            )
          );

          const s=el("select");

          [1,2,3].forEach(v=>{

            const o=el("option","",String(v));

            o.value=v;

            s.append(o);
          });

          s.value=choice.effects;

          s.onchange=()=>{
            choice.effects=Number(s.value);
          };

          n.append(s);

          box.append(n);

          check(
            t(
              "I want adjustable intensity or minor facial adjustments",
              "Desidero regolare le intensità o piccoli dettagli del volto"
            ),

            "advanced"
          );

        }else{

          box.append(
            el(
              "p",
              "preview-note",
              t(
                "PREMIUM covers one original Face Style. The final price is confirmed by the studio.",
                "PREMIUM include un Face Style originale. Il prezzo finale viene concordato con lo studio."
              )
            )
          );
        }
      }

      const actions=el("div","action-row");

      if(step>0){

        const prev=el(
          "button",
          "outline",
          t("Back","Indietro")
        );

        prev.type="button";

        prev.onclick=()=>{
          step--;
          render();
        };

        actions.append(prev);
      }

      const next=el(
        "button",
        "primary",
        step===3?
          t("See my recommendation","Vedi il consiglio"):
          t("Continue","Continua")
      );

      next.type="button";

      next.onclick=async()=>{

        if(step<3){

          step++;

          if(step===1){
            choice.rightEye=choice.eye;
          }

          render();

          return;
        }

        next.disabled=true;

        let answer;

        try{

          answer=await request(
            "/match",
            choice
          );

          setState(answer.state,answer.retryAfter);

        }catch{

          const needs=
            choice.advanced||
            ["Volume Lashes","Extra Volume Lashes"].includes(choice.lashes)||
            ["Trendy","Soft"].includes(choice.freckles);

          const pkg=DATA[
            choice.original?4:
            choice.effects===3?3:
            choice.effects===2?2:
            needs?1:0
          ];

          answer={
            reply:t(
              "Your proposed concept, based on the published package options.",
              "La tua proposta estetica, basata sui pacchetti pubblicati."
            ),

            match:{
              ...choice,
              face:choice.original?
                "Original concept":choice.face,

              package:pkg
            },

            link:ORDER
          };
        }

        box.remove();

        currentWizard=null;

        display(answer);
      };

      actions.append(next);

      box.append(actions);

      scroll();
    }

    render();
  }

  function showMatch(b,match){

    const c=el("div","card-info");

    const pkg=match.package;

    c.append(
      el(
        "strong",
        "",
        pkg.name+" · "+pkg.price
      ),

      el(
        "small",
        "",
        pkg.details
      )
    );

    const details=[
      ["Face Style",match.face],

      [
        "Eye colors",
        match.eye+
        (
          match.rightEye!==match.eye?
            " / "+match.rightEye:""
        )
      ],

      ["Eyelashes",match.lashes],
      ["Freckles",match.freckles],
      ["Blush",match.blush],
      ["Skin",match.skin],
      ["Eyeliner",match.eyeliner]
    ];

    details.forEach(([k,v])=>{

      c.append(
        el("p","",k+": "+v)
      );
    });

    if(match.effects>1){

      c.append(
        el(
          "small",
          "",
          t(
            "This concept is for the first effect. Configure the others independently.",
            "Questa proposta riguarda il primo effetto. Configura gli altri separatamente."
          )
        )
      );
    }

    const apply=el(
      "button",
      "primary",
      t("Use my choices","Usa le mie scelte")
    );

    apply.type="button";

    apply.style.marginTop="10px";

    apply.onclick=()=>applyMatch(match);

    c.append(apply);

    b.append(c);
  }

  function applyMatch(m){

    const select=document.querySelector("#package");

    const order=document.querySelector("#customOrderForm");

    if(!select||!order){

      location.href=ORDER;

      return;
    }

    const chosen=Array.from(select.options).find(
      o=>o.value.startsWith(m.package.name+" -")
    );

    if(!chosen){

      location.href=ORDER;

      return;
    }

    if(
      select.value&&
      !confirm(
        t(
          "Apply these aesthetic selections? This may replace your current package and first effect selections.",
          "Applicare le scelte estetiche? Potrebbero sostituire il pacchetto e le opzioni del primo effetto già selezionati."
        )
      )
    )return;

    select.value=chosen.value;

    select.dispatchEvent(
      new Event("change",{bubbles:true})
    );

    const card=order.querySelector(".active [data-effect-card]");

    if(card){

      const event=node=>{

        node.dispatchEvent(
          new Event("change",{bubbles:true})
        );
      };

      const radio=(selector,value)=>{

        const r=Array.from(
          card.querySelectorAll(selector)
        ).find(
          e=>e.value===value&&!e.disabled
        );

        if(r){

          r.checked=true;

          event(r);
        }
      };

      const set=(selector,value)=>{

        const s=card.querySelector(selector);

        if(
          s&&
          Array.from(s.options||[]).some(
            o=>o.value===value&&!o.disabled
          )
        ){

          s.value=value;

          event(s);
        }
      };

      radio(
        'input[name="'+card.dataset.prefix+' Face Style 1"]',
        m.face
      );

      const mode=
        m.eye==="Original Eye Color"&&
        m.rightEye==="Original Eye Color"?
          "Original Eye Color":
          m.eye===m.rightEye?
            "Same Color":"Heterochromia";

      radio(
        '[data-role="eye-mode"]',
        mode
      );

      if(mode!=="Original Eye Color"){

        set(
          '[data-role="left-eye"]',
          m.eye
        );

        if(mode==="Heterochromia"){

          set(
            '[data-role="right-eye"]',
            m.rightEye
          );
        }
      }

      radio(
        '[data-role="lash-group"] input[type="radio"]',
        m.lashes
      );

      [
        "freckles",
        "blush",
        "skin",
        "eyeliner"
      ].forEach(k=>{

        set(
          '[data-role="'+k+'"]',
          m[k]
        );
      });
    }

    close();

    order.scrollIntoView({

      behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?
        "auto":"smooth",

      block:"start"
    });

    select.focus({
      preventScroll:true
    });
  }

  reset();

  setState(isLive?"checking":"offline");

  if(isLive)refresh();

})();
